import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AuthedUser } from '../common/authed-user.decorator';

const UpdateSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid().optional(),
  taskId: z.string().uuid().optional(),
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional().nullable(),
  description: z.string().max(500).optional().nullable(),
});

const DeleteSchema = z.object({ id: z.string().uuid() });

@Controller('time-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TimeLogsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@AuthedUser() user: { id: string }, @Query('date') date?: string) {
    const start = date ? new Date(date) : new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    return this.prisma.timeLog.findMany({
      where: { userId: user.id, startTime: { gte: start, lt: end } },
      orderBy: { startTime: 'desc' },
      include: { project: true, task: true },
    });
  }

  @Patch()
  async update(@AuthedUser() user: { id: string }, @Body() body: unknown) {
    const input = UpdateSchema.parse(body);
    const existing = await this.prisma.timeLog.findFirst({
      where: { id: input.id, userId: user.id },
    });
    if (!existing) throw new BadRequestException('Time log not found');
    if (existing.endTime === null && input.endTime === null) {
      // ok
    }

    const startTime = input.startTime
      ? new Date(input.startTime)
      : existing.startTime;
    const endTime =
      input.endTime !== undefined
        ? input.endTime
          ? new Date(input.endTime)
          : null
        : existing.endTime;
    if (endTime && endTime <= startTime)
      throw new BadRequestException('endTime must be after startTime');

    const durationSeconds =
      endTime && startTime
        ? Math.floor((endTime.getTime() - startTime.getTime()) / 1000)
        : existing.durationSeconds;

    return this.prisma.timeLog.update({
      where: { id: existing.id },
      data: {
        ...(input.projectId ? { projectId: input.projectId } : {}),
        ...(input.taskId ? { taskId: input.taskId } : {}),
        ...(input.startTime ? { startTime } : {}),
        ...(input.endTime !== undefined ? { endTime } : {}),
        ...(input.description !== undefined
          ? { description: input.description ?? null }
          : {}),
        ...(endTime ? { durationSeconds } : {}),
      },
    });
  }

  @Delete()
  async remove(@AuthedUser() user: { id: string }, @Body() body: unknown) {
    const input = DeleteSchema.parse(body);
    const existing = await this.prisma.timeLog.findFirst({
      where: { id: input.id, userId: user.id },
    });
    if (!existing) throw new BadRequestException('Time log not found');
    await this.prisma.timeLog.delete({ where: { id: existing.id } });
    return { ok: true };
  }
}
