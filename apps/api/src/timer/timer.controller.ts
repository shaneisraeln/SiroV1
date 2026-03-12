import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AuthedUser } from '../common/authed-user.decorator';

const StartSchema = z.object({
  projectId: z.string().uuid(),
  taskId: z.string().uuid(),
  description: z.string().max(500).optional().nullable(),
  startTime: z.string().datetime().optional(), // optional client-provided start
});

const StopSchema = z.object({
  timeLogId: z.string().uuid(),
  endTime: z.string().datetime().optional(),
});

const ManualSchema = z.object({
  projectId: z.string().uuid(),
  taskId: z.string().uuid(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  description: z.string().max(500).optional().nullable(),
});

@Controller('timer')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TimerController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('start')
  async start(
    @AuthedUser() user: { id: string; companyId: string },
    @Body() body: unknown,
  ) {
    const input = StartSchema.parse(body);

    const open = await this.prisma.timeLog.findFirst({
      where: { userId: user.id, endTime: null },
      select: { id: true },
    });
    if (open) throw new BadRequestException('Timer already running');

    // validate project/task belong to company
    const task = await this.prisma.task.findFirst({
      where: {
        id: input.taskId,
        projectId: input.projectId,
        project: { companyId: user.companyId },
      },
      select: { id: true },
    });
    if (!task) throw new BadRequestException('Invalid project/task');

    const startTime = input.startTime ? new Date(input.startTime) : new Date();
    return this.prisma.timeLog.create({
      data: {
        userId: user.id,
        projectId: input.projectId,
        taskId: input.taskId,
        startTime,
        endTime: null,
        durationSeconds: 0,
        description: input.description ?? null,
        offlineFlag: false,
        synced: true,
      },
    });
  }

  @Post('stop')
  async stop(@AuthedUser() user: { id: string }, @Body() body: unknown) {
    const input = StopSchema.parse(body);
    const existing = await this.prisma.timeLog.findFirst({
      where: { id: input.timeLogId, userId: user.id },
    });
    if (!existing) throw new BadRequestException('Time log not found');
    if (existing.endTime)
      throw new BadRequestException('Timer already stopped');

    const endTime = input.endTime ? new Date(input.endTime) : new Date();
    const durationSeconds = Math.max(
      0,
      Math.floor((endTime.getTime() - existing.startTime.getTime()) / 1000),
    );
    return this.prisma.timeLog.update({
      where: { id: existing.id },
      data: { endTime, durationSeconds },
    });
  }

  @Post('manual')
  async manual(
    @AuthedUser() user: { id: string; companyId: string },
    @Body() body: unknown,
  ) {
    const input = ManualSchema.parse(body);
    const startTime = new Date(input.startTime);
    const endTime = new Date(input.endTime);
    if (endTime <= startTime)
      throw new BadRequestException('endTime must be after startTime');

    const task = await this.prisma.task.findFirst({
      where: {
        id: input.taskId,
        projectId: input.projectId,
        project: { companyId: user.companyId },
      },
      select: { id: true },
    });
    if (!task) throw new BadRequestException('Invalid project/task');

    const durationSeconds = Math.floor(
      (endTime.getTime() - startTime.getTime()) / 1000,
    );
    return this.prisma.timeLog.create({
      data: {
        userId: user.id,
        projectId: input.projectId,
        taskId: input.taskId,
        startTime,
        endTime,
        durationSeconds,
        description: input.description ?? null,
        offlineFlag: false,
        synced: true,
      },
    });
  }
}
