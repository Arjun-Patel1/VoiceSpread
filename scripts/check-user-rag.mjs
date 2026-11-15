import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findFirst({
    where: { email: { not: { endsWith: '@vokvelo-test.ai' } } },
    include: { brandBrain: true, featureInputs: true }
  });
  console.log('User:', user?.id, user?.email, 'defaultPlatform:', user?.defaultPlatform);
  console.log('BrandBrain websiteUrl:', user?.brandBrain?.websiteUrl);
  console.log('BrandBrain productContext:', user?.brandBrain?.productContext?.slice(0, 200));
  console.log('LinkedIn memberId:', user?.linkedinMemberId, 'hasToken:', !!user?.linkedinAccessToken, 'expiry:', user?.linkedinTokenExpiry);
  console.log('X username:', user?.xUsername, 'hasToken:', !!user?.xAccessToken, 'expiry:', user?.xTokenExpiry);
  console.log('FeatureInputs count:', user?.featureInputs?.length);
  for (const f of user?.featureInputs || []) {
    console.log(`- [${f.sourceType}] "${f.title}": ${f.rawContent?.slice(0, 100)}... (benefits: ${JSON.stringify(f.keyBenefits)})`);
  }
}

main().finally(() => prisma.$disconnect());
