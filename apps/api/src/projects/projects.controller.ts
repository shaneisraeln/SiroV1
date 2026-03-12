import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { AuthedUser } from '../common/authed-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UserRole } from '@prisma/client';

const CreateProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().nullable(),
  status: z.string().optional(),
});

@Controller('projects')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@AuthedUser() user: { companyId: string }) {
    return this.prisma.project.findMany({
      where: { companyId: user.companyId },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post()
  @Roles(UserRole.MANAGER, UserRole.ADMIN)
  async create(
    @AuthedUser() user: { companyId: string },
    @Body() body: unknown,
  ) {
    const input = CreateProjectSchema.parse(body);
    return this.prisma.project.create({
      data: {
        companyId: user.companyId,
        name: input.name,
        description: input.description ?? null,
        status: input.status ?? 'ACTIVE',
      },
    });
  }
}
