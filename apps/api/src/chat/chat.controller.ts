import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AuthedUser } from '../common/authed-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '@prisma/client';

const CreateChannelSchema = z.object({
  teamId: z.string().uuid(),
  name: z.string().min(1).max(50),
});

const CreateMessageSchema = z.object({
  channelId: z.string().uuid(),
  message: z.string().min(1).max(2000),
});

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class ChatController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('channels')
  async channels(@AuthedUser() user: { companyId: string }) {
    return this.prisma.channel.findMany({
      where: { team: { companyId: user.companyId } },
      orderBy: { createdAt: 'asc' },
    });
  }

  @Post('channels')
  @Roles(UserRole.MANAGER, UserRole.ADMIN)
  async createChannel(
    @AuthedUser() user: { companyId: string },
    @Body() body: unknown,
  ) {
    const input = CreateChannelSchema.parse(body);
    const team = await this.prisma.team.findFirst({
      where: { id: input.teamId, companyId: user.companyId },
      select: { id: true },
    });
    if (!team) throw new Error('Team not found');
    return this.prisma.channel.create({
      data: { teamId: input.teamId, name: input.name },
    });
  }

  @Get('messages')
  async messages(
    @AuthedUser() user: { companyId: string },
    @Query('channelId') channelId?: string,
  ) {
    if (!channelId) return [];
    const channel = await this.prisma.channel.findFirst({
      where: { id: channelId, team: { companyId: user.companyId } },
      select: { id: true },
    });
    if (!channel) throw new Error('Channel not found');
    return this.prisma.message.findMany({
      where: { channelId },
      orderBy: { createdAt: 'asc' },
      include: {
        sender: { select: { id: true, name: true, email: true, role: true } },
      },
      take: 200,
    });
  }

  @Post('messages')
  async createMessage(
    @AuthedUser() user: { id: string; companyId: string },
    @Body() body: unknown,
  ) {
    const input = CreateMessageSchema.parse(body);
    const channel = await this.prisma.channel.findFirst({
      where: { id: input.channelId, team: { companyId: user.companyId } },
      select: { id: true },
    });
    if (!channel) throw new Error('Channel not found');
    return this.prisma.message.create({
      data: {
        channelId: input.channelId,
        senderId: user.id,
        message: input.message,
      },
      include: { sender: { select: { id: true, name: true } } },
    });
  }
}
