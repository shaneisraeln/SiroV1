import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuthedUser } from '../common/authed-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { PayoutStatus, UserRole } from '@prisma/client';

const CreatePayoutSchema = z.object({
  userId: z.string().uuid(),
  periodStart: z.string().datetime(),
  periodEnd: z.string().datetime(),
});

@Controller('payouts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PayoutsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Roles(UserRole.FINANCE, UserRole.ADMIN, UserRole.HR)
  async list(@AuthedUser() user: { companyId: string }) {
    return this.prisma.payout.findMany({
      where: { companyId: user.companyId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, name: true, email: true, hourlyRate: true },
        },
      },
      take: 100,
    });
  }

  @Post()
  @Roles(UserRole.FINANCE, UserRole.ADMIN)
  async create(
    @AuthedUser() authed: { companyId: string },
    @Body() body: unknown,
  ) {
    const input = CreatePayoutSchema.parse(body);
    const start = new Date(input.periodStart);
    const end = new Date(input.periodEnd);
    if (end <= start)
      throw new BadRequestException('periodEnd must be after periodStart');

    const user = await this.prisma.user.findFirst({
      where: { id: input.userId, companyId: authed.companyId },
      select: { id: true, hourlyRate: true },
    });
    if (!user) throw new BadRequestException('User not found');
    const hourlyRate = user.hourlyRate ?? 0;

    const logs = await this.prisma.timeLog.findMany({
      where: {
        userId: user.id,
        startTime: { gte: start, lt: end },
        endTime: { not: null },
      },
      select: { durationSeconds: true },
    });
    const totalSeconds = logs.reduce((s, l) => s + (l.durationSeconds ?? 0), 0);

    // amountCents = hours * hourlyRate * 100
    const amountCents = Math.round((totalSeconds / 3600) * hourlyRate * 100);

    return this.prisma.payout.create({
      data: {
        companyId: authed.companyId,
        userId: user.id,
        periodStart: start,
        periodEnd: end,
        totalSeconds,
        amountCents,
        status: PayoutStatus.PENDING,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, hourlyRate: true },
        },
      },
    });
  }

  @Post(':id/approve')
  @Roles(UserRole.FINANCE, UserRole.ADMIN)
  async approve(
    @AuthedUser() authed: { companyId: string },
    @Param('id') id: string,
  ) {
    const payout = await this.prisma.payout.findFirst({
      where: { id, companyId: authed.companyId },
    });
    if (!payout) throw new BadRequestException('Payout not found');
    return this.prisma.payout.update({
      where: { id: payout.id },
      data: { status: PayoutStatus.APPROVED },
    });
  }
}
