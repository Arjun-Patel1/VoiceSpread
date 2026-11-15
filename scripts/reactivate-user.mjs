import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const result = await prisma.user.updateMany({
    where: { email: 'arjunpatel89806@gmail.com' },
    data: { isDeleted: false, deletedAt: null },
  });
  console.log('Reactivated users count:', result.count);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
