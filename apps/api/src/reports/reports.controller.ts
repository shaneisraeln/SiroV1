import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AuthedUser } from '../common/authed-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('daily')
  async daily(
    @AuthedUser() user: { id: string },
    @Query('date') date?: string,
  ) {
    const start = date ? new Date(date) : new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const entries = await this.prisma.timeLog.findMany({
      where: { userId: user.id, startTime: { gte: start, lt: end } },
      orderBy: { startTime: 'desc' },
      include: { project: true, task: true },
    });

    const totalSeconds = entries.reduce(
      (sum, e) => sum + (e.durationSeconds ?? 0),
      0,
    );
    return { date: start.toISOString().slice(0, 10), totalSeconds, entries };
  }

  @Get('weekly')
  async weekly(
    @AuthedUser() user: { id: string },
    @Query('weekStart') weekStart?: string,
  ) {
    const start = weekStart ? new Date(weekStart) : new Date();
    start.setHours(0, 0, 0, 0);
    // normalize to Monday if no weekStart provided
    if (!weekStart) {
      const day = start.getDay(); // 0 Sun .. 6 Sat
      const diff = day === 0 ? -6 : 1 - day;
      start.setDate(start.getDate() + diff);
    }
    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    const logs = await this.prisma.timeLog.findMany({
      where: {
        userId: user.id,
        startTime: { gte: start, lt: end },
        endTime: { not: null },
      },
      include: { project: true },
    });

    const byProject = new Map<
      string,
      { projectId: string; projectName: string; seconds: number }
    >();
    for (const l of logs) {
      const key = l.projectId;
      const prev = byProject.get(key) ?? {
        projectId: key,
        projectName: l.project.name,
        seconds: 0,
      };
      prev.seconds += l.durationSeconds ?? 0;
      byProject.set(key, prev);
    }

    return {
      weekStart: start.toISOString().slice(0, 10),
      weekEnd: end.toISOString().slice(0, 10),
      projects: Array.from(byProject.values()).sort(
        (a, b) => b.seconds - a.seconds,
      ),
    };
  }

  @Get('projects')
  async projectSummary(@AuthedUser() user: { id: string }) {
    const logs = await this.prisma.timeLog.findMany({
      where: { userId: user.id, endTime: { not: null } },
      include: { project: true },
    });

    const byProject = new Map<
      string,
      { projectId: string; projectName: string; seconds: number }
    >();
    for (const l of logs) {
      const key = l.projectId;
      const prev = byProject.get(key) ?? {
        projectId: key,
        projectName: l.project.name,
        seconds: 0,
      };
      prev.seconds += l.durationSeconds ?? 0;
      byProject.set(key, prev);
    }

    return {
      projects: Array.from(byProject.values()).sort(
        (a, b) => b.seconds - a.seconds,
      ),
    };
  }
}
