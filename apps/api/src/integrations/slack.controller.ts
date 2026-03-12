import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import axios from 'axios';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuthedUser } from '../common/authed-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';

const ConnectSchema = z.object({
  webhookUrl: z.string().url(),
});

const TestSchema = z.object({
  text: z.string().min(1).max(1000).default('SIRO test message'),
});

@Controller('integrations/slack')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SlackController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('connect')
  @Roles(UserRole.ADMIN)
  async connect(
    @AuthedUser() user: { companyId: string },
    @Body() body: unknown,
  ) {
    const input = ConnectSchema.parse(body);
    return this.prisma.slackConnection.upsert({
      where: { companyId: user.companyId },
      create: { companyId: user.companyId, webhookUrl: input.webhookUrl },
      update: { webhookUrl: input.webhookUrl },
    });
  }

  @Post('test')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  async test(@AuthedUser() user: { companyId: string }, @Body() body: unknown) {
    const input = TestSchema.parse(body);
    const conn = await this.prisma.slackConnection.findUnique({
      where: { companyId: user.companyId },
    });
    if (!conn) throw new Error('Slack not connected');
    await axios.post(conn.webhookUrl, { text: input.text });
    return { ok: true };
  }
}
