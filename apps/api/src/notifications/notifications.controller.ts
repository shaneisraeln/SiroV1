import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AuthedUser } from '../common/authed-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType } from '@prisma/client';

const TestSchema = z.object({
  title: z.string().min(1).max(100).default('Test notification'),
  body: z.string().max(500).optional().nullable(),
});

@Controller('notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@AuthedUser() user: { id: string; companyId: string }) {
    return this.prisma.notification.findMany({
      where: { userId: user.id, companyId: user.companyId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  @Post('test')
  async test(
    @AuthedUser() user: { id: string; companyId: string },
    @Body() body: unknown,
  ) {
    const input = TestSchema.parse(body);
    return this.prisma.notification.create({
      data: {
        companyId: user.companyId,
        userId: user.id,
        type: NotificationType.TEST,
        title: input.title,
        body: input.body ?? null,
      },
    });
  }

  @Post('scan')
  async scan(@AuthedUser() user: { id: string; companyId: string }) {
    const now = new Date();

    // Task deadline reminders within next 24h
    const soon = new Date(now);
    soon.setHours(soon.getHours() + 24);
    const tasks = await this.prisma.task.findMany({
      where: {
        project: { companyId: user.companyId },
        deadline: { gte: now, lte: soon },
      },
      select: { id: true, title: true, deadline: true },
      take: 20,
    });

    const created = [];
    for (const t of tasks) {
      created.push(
        await this.prisma.notification.create({
          data: {
            companyId: user.companyId,
            userId: user.id,
            type: NotificationType.TASK_DEADLINE,
            title: 'Task deadline soon',
            body: `${t.title} is due at ${t.deadline?.toISOString()}`,
          },
        }),
      );
    }

    // Long running timer: open time log > 8h
    const open = await this.prisma.timeLog.findFirst({
      where: { userId: user.id, endTime: null },
      select: { id: true, startTime: true },
    });
    if (open) {
      const elapsedHours =
        (now.getTime() - open.startTime.getTime()) / 3600_000;
      if (elapsedHours >= 8) {
        created.push(
          await this.prisma.notification.create({
            data: {
              companyId: user.companyId,
              userId: user.id,
              type: NotificationType.LONG_RUNNING_TIMER,
              title: 'Long running timer',
              body: `Timer has been running for ${elapsedHours.toFixed(1)} hours.`,
            },
          }),
        );
      }
    }

    return { createdCount: created.length, created };
  }
}
