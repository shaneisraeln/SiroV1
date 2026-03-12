import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AuthedUser } from '../common/authed-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

const RangeSchema = z.object({
  start: z.string().datetime().optional(),
  end: z.string().datetime().optional(),
});

@Controller('calendar')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CalendarController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async getRange(
    @AuthedUser() user: { companyId: string },
    @Query() query: { start?: string; end?: string },
  ) {
    const { start, end } = RangeSchema.parse(query);
    const startDate = start
      ? new Date(start)
      : new Date(Date.now() - 7 * 24 * 3600 * 1000);
    const endDate = end
      ? new Date(end)
      : new Date(Date.now() + 30 * 24 * 3600 * 1000);

    const tasks = await this.prisma.task.findMany({
      where: {
        project: { companyId: user.companyId },
        deadline: { gte: startDate, lte: endDate },
      },
      orderBy: { deadline: 'asc' },
    });

    return {
      start: startDate.toISOString(),
      end: endDate.toISOString(),
      tasks,
    };
  }
}
