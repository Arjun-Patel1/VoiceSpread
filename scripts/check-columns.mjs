import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const cols = await prisma.$queryRawUnsafe(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'User'`);
  console.log(cols.map(c => c.column_name));
  await prisma.$disconnect();
}

main().catch(console.error);
