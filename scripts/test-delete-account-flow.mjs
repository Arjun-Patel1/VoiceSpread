import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const APP_BASE_URL = 'http://localhost:3000';

async function main() {
  console.log('🧪 Starting End-to-End Account Soft Deletion Verification...');

  // 1. Create a dedicated test user
  const testEmail = `del_test_${Date.now()}@voicespread-test.ai`;
  console.log(`Creating test user: ${testEmail}...`);
  
  const testUser = await prisma.user.create({
    data: {
      email: testEmail,
      name: 'Soft Delete Tester',
      companyName: 'Test Corp',
      tier: 'PRO',
      autopilotConfig: {
        enabled: true,
        operatingMode: 'DUAL_ENGINE',
      },
      brandBrain: {
        create: {
          headline: 'CTO @ Test Corp',
          targetAudience: 'B2B Developers',
          corePillars: ['Architecture', 'Postgres'],
        },
      },
      posts: {
        create: [
          {
            selectedArchetype: 'CONTRARIAN',
            versionA: 'Test post content 1',
            versionB: 'Test post content B1',
            versionC: 'Test post content C1',
            finalText: 'Test post content 1',
            mediaType: 'CAROUSEL_PDF',
            status: 'PENDING_APPROVAL',
            criticScore: 9.1,
          },
          {
            selectedArchetype: 'PLAYBOOK',
            versionA: 'Test post content 2',
            versionB: 'Test post content B2',
            versionC: 'Test post content C2',
            finalText: 'Test post content 2',
            mediaType: 'CAROUSEL_PDF',
            status: 'APPROVED',
            criticScore: 8.9,
          },
        ],
      },
    },
    include: {
      brandBrain: true,
      posts: true,
    },
  });

  console.log(`✓ Test user created with ID: ${testUser.id}, Posts count: ${testUser.posts.length}`);
  console.log(`Initial state: isDeleted = ${testUser.isDeleted}`);

  // 2. Call DELETE /api/profile
  console.log(`Sending DELETE request to ${APP_BASE_URL}/api/profile?userId=${testUser.id}...`);
  const delRes = await fetch(`${APP_BASE_URL}/api/profile?userId=${encodeURIComponent(testUser.id)}`, {
    method: 'DELETE',
  });

  const delJson = await delRes.json();
  console.log('DELETE response status:', delRes.status, delJson);

  if (!delRes.ok || !delJson.success) {
    throw new Error(`DELETE failed: ${JSON.stringify(delJson)}`);
  }

  // 3. Verify in PostgreSQL that DATA IS PRESERVED
  console.log('Verifying database state after soft deletion...');
  const userInDb = await prisma.user.findUnique({
    where: { id: testUser.id },
    include: { brandBrain: true, posts: true },
  });

  if (!userInDb) {
    throw new Error('CRITICAL FLAW: User was completely deleted from database! Data was lost!');
  }

  if (!userInDb.isDeleted) {
    throw new Error('CRITICAL FLAW: isDeleted is not true in database!');
  }

  if (!userInDb.deletedAt) {
    throw new Error('CRITICAL FLAW: deletedAt timestamp is missing in database!');
  }

  if (userInDb.posts.length !== 2) {
    throw new Error(`CRITICAL FLAW: Posts were deleted! Expected 2, found ${userInDb.posts.length}`);
  }

  if (!userInDb.brandBrain) {
    throw new Error('CRITICAL FLAW: BrandBrain was deleted!');
  }

  console.log('✓ Database verification passed:');
  console.log(`   - User ID: ${userInDb.id}`);
  console.log(`   - isDeleted: ${userInDb.isDeleted}`);
  console.log(`   - deletedAt: ${userInDb.deletedAt.toISOString()}`);
  console.log(`   - Posts preserved: ${userInDb.posts.length} posts intact in DB`);
  console.log(`   - BrandBrain preserved: "${userInDb.brandBrain.headline}" intact in DB`);
  console.log(`   - Autopilot enabled: ${userInDb.autopilotConfig?.enabled} (deactivated)`);

  // 4. Verify GET /api/profile rejects deleted user
  console.log('Testing GET /api/profile with deleted user...');
  const getRes = await fetch(`${APP_BASE_URL}/api/profile?userId=${encodeURIComponent(testUser.id)}`);
  const getJson = await getRes.json();
  console.log('GET response status:', getRes.status, getJson);
  if (getRes.status !== 401) {
    throw new Error(`Expected 401 Unauthorized for deleted user, got ${getRes.status}`);
  }
  console.log('✓ GET /api/profile correctly blocked deleted user!');

  // 5. Verify POST /api/auth/login rejects deleted user
  console.log('Testing POST /api/auth/login with deleted user...');
  const loginRes = await fetch(`${APP_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: testEmail, password: 'anypassword' }),
  });
  const loginJson = await loginRes.json();
  console.log('Login response status:', loginRes.status, loginJson);
  if (loginRes.status !== 403) {
    throw new Error(`Expected 403 Forbidden for deleted user login, got ${loginRes.status}`);
  }
  console.log('✓ POST /api/auth/login correctly rejected deactivated account with 403!');

  // 6. Clean up test records
  console.log('Cleaning up test user from DB...');
  await prisma.post.deleteMany({ where: { userId: testUser.id } });
  await prisma.brandBrain.deleteMany({ where: { userId: testUser.id } });
  await prisma.user.delete({ where: { id: testUser.id } });
  console.log('✓ Test user cleaned up.');

  console.log('🎉 ALL END-TO-END SOFT DELETION TESTS PASSED SUCCESSFULLY!');
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error('❌ Test failed:', e);
  await prisma.$disconnect();
  process.exit(1);
});
