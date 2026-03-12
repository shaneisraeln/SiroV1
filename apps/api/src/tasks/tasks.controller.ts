import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AuthedUser } from '../common/authed-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { TaskPriority, TaskStatus, UserRole } from '@prisma/client';

const CreateTaskSchema = z.object({
  projectId: z.string().uuid(),
  assignedTo: z.string().uuid().optional().nullable(),
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  priority: z.nativeEnum(TaskPriority).optional(),
  deadline: z.string().datetime().optional().nullable(),
  status: z.nativeEnum(TaskStatus).optional(),
});

const UpdateTaskSchema = CreateTaskSchema.partial().extend({
  id: z.string().uuid(),
});

@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(
    @AuthedUser() user: { companyId: string; id: string; role: UserRole },
    @Query('projectId') projectId?: string,
  ) {
    return this.prisma.task.findMany({
      where: {
        project: { companyId: user.companyId },
        ...(projectId ? { projectId } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post()
  @Roles(UserRole.MANAGER, UserRole.ADMIN)
  async create(
    @AuthedUser() user: { companyId: string },
    @Body() body: unknown,
  ) {
    const input = CreateTaskSchema.parse(body);
    const project = await this.prisma.project.findFirst({
      where: { id: input.projectId, companyId: user.companyId },
      select: { id: true },
    });
    if (!project) throw new Error('Project not found');
    return this.prisma.task.create({
      data: {
        projectId: input.projectId,
        assignedTo: input.assignedTo ?? null,
        title: input.title,
        description: input.description ?? null,
        priority: input.priority ?? TaskPriority.MEDIUM,
        deadline: input.deadline ? new Date(input.deadline) : null,
        status: input.status ?? TaskStatus.TODO,
      },
    });
  }

  @Put()
  @Roles(UserRole.MANAGER, UserRole.ADMIN)
  async update(
    @AuthedUser() user: { companyId: string },
    @Body() body: unknown,
  ) {
    const input = UpdateTaskSchema.parse(body);
    const existing = await this.prisma.task.findFirst({
      where: { id: input.id, project: { companyId: user.companyId } },
      select: { id: true },
    });
    if (!existing) throw new Error('Task not found');
    return this.prisma.task.update({
      where: { id: input.id },
      data: {
        ...(input.projectId ? { projectId: input.projectId } : {}),
        ...(input.assignedTo !== undefined
          ? { assignedTo: input.assignedTo }
          : {}),
        ...(input.title ? { title: input.title } : {}),
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        ...(input.priority ? { priority: input.priority } : {}),
        ...(input.deadline !== undefined
          ? { deadline: input.deadline ? new Date(input.deadline) : null }
          : {}),
        ...(input.status ? { status: input.status } : {}),
      },
    });
  }
}
