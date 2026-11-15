import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('Altering User table to add isDeleted and deletedAt columns...');
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "User" 
    ADD COLUMN IF NOT EXISTS "isDeleted" BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS "deletedAt" TIMESTAMP(3);
  `);
  console.log('✓ Successfully added isDeleted and deletedAt columns to User table!');
  
  // Verify columns exist
  const cols = await prisma.$queryRawUnsafe(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'User' AND column_name IN ('isDeleted', 'deletedAt')`);
  console.log('Verified columns in PostgreSQL:', cols);
  await prisma.$disconnect();
}

main().catch(err => {
  console.error('Error adding columns:', err);
  process.exit(1);
});
