import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findFirst({
    where: { email: { not: { endsWith: '@vokvelo-test.ai' } } },
    select: {
      id: true,
      email: true,
      name: true,
      linkedinMemberId: true,
      linkedinOrgId: true,
      linkedinOrgName: true,
      linkedinTargetMode: true,
      autopilotConfig: true,
      telegramChatId: true,
    },
  });
  console.log('User State:', JSON.stringify(user, (k, v) => typeof v === 'bigint' ? v.toString() : v, 2));
}

main().finally(() => prisma.$disconnect());
