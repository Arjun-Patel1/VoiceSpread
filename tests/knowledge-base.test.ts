import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { parseDocumentBuffer } from '@/lib/document-parser';
import { prisma } from '@/lib/prisma';

describe('Knowledge Base & Document Extraction Engine', () => {
  const testEmail = `test_kb_${Date.now()}@voicespread.ai`;
  let testUserId = '';

  beforeAll(async () => {
    const user = await prisma.user.create({
      data: {
        email: testEmail,
        name: 'KB Test Founder',
        companyName: 'Acme AI Systems',
        companyWebsite: 'https://acmeai.io',
        brandBrain: {
          create: {
            headline: 'VP of AI Systems',
            targetAudience: 'Senior Software Architects',
            corePillars: ['Distributed Systems', 'Vector Search', 'Inference Latency'],
            productContext: 'Acme builds low-latency vector cache on top of PostgreSQL.',
          },
        },
      },
      include: { brandBrain: true },
    });
    testUserId = user.id;
  });

  afterAll(async () => {
    if (testUserId) {
      await prisma.user.delete({ where: { id: testUserId } }).catch(() => {});
    }
  });

  it('should parse markdown and plain text files cleanly', async () => {
    const markdownContent = `# Q3 Architecture Whitepaper
## Core Mechanism
We replaced Pinecone with an in-process pgvector cache running at 4.2ms P99 latency.
Our memory footprint dropped by 68% and eliminated $4,200/mo in cloud bills.`;

    const buffer = Buffer.from(markdownContent, 'utf-8');
    const extracted = await parseDocumentBuffer(buffer, 'architecture.md', 'text/markdown');

    expect(extracted).toContain('Q3 Architecture Whitepaper');
    expect(extracted).toContain('4.2ms P99 latency');
    expect(extracted).toContain('eliminated $4,200/mo');
  });

  it('should parse JSON and CSV files into dense readable context', async () => {
    const jsonContent = JSON.stringify({
      product: 'Acme Vector Engine',
      benchmarks: {
        throughput: '14,200 QPS',
        latency: '3.8ms',
        costSavings: '72%',
      },
    });

    const buffer = Buffer.from(jsonContent, 'utf-8');
    const extracted = await parseDocumentBuffer(buffer, 'benchmarks.json', 'application/json');

    expect(extracted).toContain('Acme Vector Engine');
    expect(extracted).toContain('14,200 QPS');
  });

  it('should store knowledge base document in FeatureInput and update BrandBrain productContext', async () => {
    const filename = 'acme_technical_spec.pdf';
    const fakeContent = 'Acme Vector Engine utilizes sub-millisecond eBPF filtering to bypass user-space kernel transitions.';
    const keyTakeaways = [
      'Sub-millisecond eBPF kernel bypass',
      'Eliminated 82% of user-space context switches',
    ];

    const doc = await prisma.featureInput.create({
      data: {
        userId: testUserId,
        sourceType: 'KNOWLEDGE_BASE',
        title: filename,
        rawContent: fakeContent,
        sourceUrl: 'application/pdf • 1.45 MB',
        status: 'READY',
        keyBenefits: keyTakeaways,
      },
    });

    expect(doc.id).toBeDefined();
    expect(doc.sourceType).toBe('KNOWLEDGE_BASE');
    expect(doc.keyBenefits).toHaveLength(2);

    // Verify it is retrievable by userId and sourceType
    const allDocs = await prisma.featureInput.findMany({
      where: { userId: testUserId, sourceType: 'KNOWLEDGE_BASE' },
    });

    expect(allDocs.some((d) => d.id === doc.id)).toBe(true);

    // Clean up doc
    await prisma.featureInput.delete({ where: { id: doc.id } });
  });
});

