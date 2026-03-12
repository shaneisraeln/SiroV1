import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AuthedUser } from '../common/authed-user.decorator';
import { TaskPriority, TaskStatus } from '@prisma/client';

const IncomingTimeLogSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  taskId: z.string().uuid(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime().nullable().optional(),
  durationSeconds: z.number().int().nonnegative(),
  description: z.string().max(500).nullable().optional(),
  offlineFlag: z.boolean().optional().default(true),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

const IncomingTaskSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  assignedTo: z.string().uuid().nullable().optional(),
  title: z.string().min(1),
  description: z.string().nullable().optional(),
  priority: z.nativeEnum(TaskPriority).optional(),
  deadline: z.string().datetime().nullable().optional(),
  status: z.nativeEnum(TaskStatus).optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

const PushSchema = z.object({
  timeLogs: z.array(IncomingTimeLogSchema).default([]),
  tasks: z.array(IncomingTaskSchema).default([]),
});

@Controller('sync')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SyncController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('push')
  async push(
    @AuthedUser() user: { id: string; companyId: string },
    @Body() body: unknown,
  ) {
    const input = PushSchema.parse(body);

    // Tasks: only allow tasks within user's company projects
    const taskAccepted: string[] = [];
    for (const t of input.tasks) {
      const projectOk = await this.prisma.project.findFirst({
        where: { id: t.projectId, companyId: user.companyId },
        select: { id: true },
      });
      if (!projectOk) continue;

      await this.prisma.task.upsert({
        where: { id: t.id },
        create: {
          id: t.id,
          projectId: t.projectId,
          assignedTo: t.assignedTo ?? null,
          title: t.title,
          description: t.description ?? null,
          priority: t.priority ?? undefined,
          deadline: t.deadline ? new Date(t.deadline) : null,
          status: t.status ?? undefined,
        },
        update: {}, // server precedence: ignore client updates to existing rows
      });
      taskAccepted.push(t.id);
    }

    const timeLogAccepted: string[] = [];
    for (const l of input.timeLogs) {
      // validate project/task belong to company
      const taskOk = await this.prisma.task.findFirst({
        where: {
          id: l.taskId,
          projectId: l.projectId,
          project: { companyId: user.companyId },
        },
        select: { id: true },
      });
      if (!taskOk) continue;

      await this.prisma.timeLog.upsert({
        where: { id: l.id },
        create: {
          id: l.id,
          userId: user.id,
          projectId: l.projectId,
          taskId: l.taskId,
          startTime: new Date(l.startTime),
          endTime: l.endTime ? new Date(l.endTime) : null,
          durationSeconds: l.durationSeconds,
          description: l.description ?? null,
          offlineFlag: true,
          synced: true,
        },
        update: {}, // server precedence
      });
      timeLogAccepted.push(l.id);
    }

    return {
      tasks: { accepted: taskAccepted },
      timeLogs: { accepted: timeLogAccepted },
    };
  }

  @Get('pull')
  async pull(
    @AuthedUser() user: { id: string; companyId: string },
    @Query('since') since?: string,
  ) {
    const sinceDate = since ? new Date(since) : new Date(0);

    const projects = await this.prisma.project.findMany({
      where: { companyId: user.companyId, updatedAt: { gt: sinceDate } },
      orderBy: { updatedAt: 'asc' },
    });

    const tasks = await this.prisma.task.findMany({
      where: {
        project: { companyId: user.companyId },
        updatedAt: { gt: sinceDate },
      },
      orderBy: { updatedAt: 'asc' },
    });

    const timeLogs = await this.prisma.timeLog.findMany({
      where: { userId: user.id, updatedAt: { gt: sinceDate } },
      orderBy: { updatedAt: 'asc' },
    });

    return {
      serverTime: new Date().toISOString(),
      projects,
      tasks,
      timeLogs,
    };
  }
}
