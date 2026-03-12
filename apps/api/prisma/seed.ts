import { PrismaClient, UserRole, TaskPriority, TaskStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const company = await prisma.company.upsert({
    where: { id: "00000000-0000-0000-0000-000000000001" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000001",
      name: "SIRO Demo Company",
    },
  });

  const adminPasswordHash = await bcrypt.hash("admin123", 10);
  const workerPasswordHash = await bcrypt.hash("worker123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@siro.local" },
    update: {},
    create: {
      companyId: company.id,
      name: "Admin",
      email: "admin@siro.local",
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
      hourlyRate: 0,
    },
  });

  const worker = await prisma.user.upsert({
    where: { email: "worker@siro.local" },
    update: {},
    create: {
      companyId: company.id,
      name: "Worker",
      email: "worker@siro.local",
      passwordHash: workerPasswordHash,
      role: UserRole.WORKER,
      hourlyRate: 25,
    },
  });

  const project = await prisma.project.upsert({
    where: { id: "00000000-0000-0000-0000-000000000010" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000010",
      companyId: company.id,
      name: "Website Redesign",
      description: "Demo project for SIRO",
    },
  });

  const task = await prisma.task.upsert({
    where: { id: "00000000-0000-0000-0000-000000000020" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000020",
      projectId: project.id,
      assignedTo: worker.id,
      title: "Design Landing Page",
      description: "Create a new landing page layout.",
      priority: TaskPriority.HIGH,
      status: TaskStatus.IN_PROGRESS,
      deadline: new Date(Date.now() + 3 * 24 * 3600 * 1000),
    },
  });

  // Create a couple of time logs for reporting demo
  const now = new Date();
  const start1 = new Date(now);
  start1.setHours(9, 0, 0, 0);
  const end1 = new Date(now);
  end1.setHours(11, 30, 0, 0);

  await prisma.timeLog.createMany({
    data: [
      {
        userId: worker.id,
        projectId: project.id,
        taskId: task.id,
        startTime: start1,
        endTime: end1,
        durationSeconds: Math.floor((end1.getTime() - start1.getTime()) / 1000),
        description: "Morning work session",
        offlineFlag: false,
        synced: true,
      },
    ],
    skipDuplicates: true,
  });

  await prisma.payrollModel.upsert({
    where: { companyId: company.id },
    update: {},
    create: { companyId: company.id, type: "HOURLY" },
  });

  console.log("Seed complete:", { company: company.id, admin: admin.email, worker: worker.email });

  const team = await prisma.team.upsert({
    where: { id: "00000000-0000-0000-0000-000000000030" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000030",
      companyId: company.id,
      name: "SIRO Team",
    },
  });

  await prisma.teamMember.upsert({
    where: { teamId_userId: { teamId: team.id, userId: admin.id } },
    update: {},
    create: { teamId: team.id, userId: admin.id },
  });

  await prisma.teamMember.upsert({
    where: { teamId_userId: { teamId: team.id, userId: worker.id } },
    update: {},
    create: { teamId: team.id, userId: worker.id },
  });

  const channel = await prisma.channel.upsert({
    where: { id: "00000000-0000-0000-0000-000000000040" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000040",
      teamId: team.id,
      name: "general",
    },
  });

  await prisma.message.createMany({
    data: [
      {
        channelId: channel.id,
        senderId: admin.id,
        message: "Welcome to SIRO team chat.",
      },
    ],
    skipDuplicates: true,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

