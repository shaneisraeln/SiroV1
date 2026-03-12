import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AuthedUser } from '../common/authed-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { Roles } from '../auth/roles.decorator';
import { PayrollModelType, UserRole } from '@prisma/client';

const UpsertModelSchema = z.object({
  type: z.nativeEnum(PayrollModelType).default(PayrollModelType.HOURLY),
});

@Controller('payroll/models')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PayrollController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Roles(UserRole.HR, UserRole.ADMIN, UserRole.FINANCE)
  async getModel(@AuthedUser() user: { companyId: string }) {
    return this.prisma.payrollModel.findUnique({
      where: { companyId: user.companyId },
    });
  }

  @Put()
  @Roles(UserRole.HR, UserRole.ADMIN)
  async upsert(
    @AuthedUser() user: { companyId: string },
    @Body() body: unknown,
  ) {
    const input = UpsertModelSchema.parse(body);
    return this.prisma.payrollModel.upsert({
      where: { companyId: user.companyId },
      create: { companyId: user.companyId, type: input.type },
      update: { type: input.type },
    });
  }
}
