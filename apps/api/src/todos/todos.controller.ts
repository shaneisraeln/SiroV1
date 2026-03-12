import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AuthedUser } from '../common/authed-user.decorator';
import { TodoType } from '@prisma/client';

const CreateTodoSchema = z.object({
  type: z.nativeEnum(TodoType),
  text: z.string().min(1).max(200),
  taskId: z.string().uuid().optional().nullable(),
});

const UpdateTodoSchema = z.object({
  id: z.string().uuid(),
  text: z.string().min(1).max(200).optional(),
  completed: z.boolean().optional(),
});

@Controller('todos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TodosController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(@AuthedUser() user: { id: string }) {
    return this.prisma.todo.findMany({
      where: { userId: user.id },
      orderBy: [{ completed: 'asc' }, { createdAt: 'desc' }],
    });
  }

  @Post()
  async create(@AuthedUser() user: { id: string }, @Body() body: unknown) {
    const input = CreateTodoSchema.parse(body);
    if (input.type === TodoType.TASK_LINKED && !input.taskId) {
      throw new BadRequestException('taskId is required for TASK_LINKED todos');
    }
    return this.prisma.todo.create({
      data: {
        userId: user.id,
        type: input.type,
        text: input.text,
        taskId: input.taskId ?? null,
      },
    });
  }

  @Patch()
  async update(@AuthedUser() user: { id: string }, @Body() body: unknown) {
    const input = UpdateTodoSchema.parse(body);
    const existing = await this.prisma.todo.findFirst({
      where: { id: input.id, userId: user.id },
    });
    if (!existing) throw new BadRequestException('Todo not found');
    return this.prisma.todo.update({
      where: { id: existing.id },
      data: {
        ...(input.text ? { text: input.text } : {}),
        ...(input.completed !== undefined
          ? { completed: input.completed }
          : {}),
      },
    });
  }
}
