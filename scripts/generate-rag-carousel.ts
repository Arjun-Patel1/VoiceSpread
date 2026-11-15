import fs from 'fs';
import path from 'path';
import { buildSaveMagnetCarousel } from '../lib/visual-engine';

async function main() {
  console.log('Rendering 5-Slide 1080x1350 Satori PDF Carousel for Production RAG Architecture...');

  const carouselData = {
    title: 'The 4-Layer Production RAG Architecture',
    authorName: 'AI Systems Architect',
    authorHandle: '@ai_architect',
    themeColor: '#2563EB',
    themeId: 'THEME_SLATE_CYAN_02',
    slides: [
      {
        slideNumber: 1,
        tagline: 'PRODUCTION AI ARCHITECTURE',
        headline: 'The 4-Layer Enterprise RAG System',
        bodyText: 'Why naive cosine similarity fails in production and how to build a sub-70ms hybrid retrieval pipeline.',
      },
      {
        slideNumber: 2,
        tagline: 'LAYER 1: INGESTION',
        headline: 'Semantic AST Chunking',
        bodyText: 'Fixed 500-token slicing destroys code syntax and tables. Split by AST structures and Markdown headers.',
        bulletPoints: [
          'AST parser for code blocks',
          'Header-hierarchy context tracking',
          'Parent-child chunk metadata link',
        ],
      },
      {
        slideNumber: 3,
        tagline: 'LAYER 2 & 3: RETRIEVAL',
        headline: 'Dual-Engine & Reciprocal Rank Fusion',
        bodyText: 'Combine 768-dim dense semantic embeddings with sparse BM25 lexical matching using RRF (k=60).',
        bulletPoints: [
          'pgvector HNSW index (12ms)',
          'Postgres tsvector BM25 (8ms)',
          'RRF candidate merging (2ms)',
        ],
      },
      {
        slideNumber: 4,
        tagline: 'LAYER 4: PRECISION',
        headline: 'Cross-Encoder Reranking Gate',
        bodyText: 'Never stuff 50 chunks into an LLM context. Score top 20 candidates through BGE-Reranker-Large.',
        bulletPoints: [
          'Joint query-doc attention (45ms)',
          'Extract top 4 high-signal chunks',
          'Eliminates lost-in-the-middle',
        ],
      },
      {
        slideNumber: 5,
        tagline: 'TAKEAWAY & CHECKLIST',
        headline: 'Sub-70ms Retrieval Benchmark',
        bodyText: '94.8% retrieval accuracy with zero keyword misses. Save this architecture deck for your next tech review.',
        callToAction: 'Save this playbook 📌',
      },
    ],
  };

  const { coverPng, carouselPdf, slidePngs } = await buildSaveMagnetCarousel(carouselData);

  // 1. Save PDF Carousel in repository root
  const rootPdfPath = path.join(process.cwd(), 'production-rag-architecture-carousel.pdf');
  fs.writeFileSync(rootPdfPath, carouselPdf);
  console.log(`✓ Saved root PDF: ${rootPdfPath} (${(carouselPdf.length / 1024).toFixed(1)} KB)`);

  // 2. Save PDF Carousel in public folder for web download
  const publicPdfPath = path.join(process.cwd(), 'public', 'production-rag-architecture-carousel.pdf');
  fs.writeFileSync(publicPdfPath, carouselPdf);
  console.log(`✓ Saved public web PDF: ${publicPdfPath}`);

  // 3. Save Cover PNG in public folder
  const publicCoverPath = path.join(process.cwd(), 'public', 'production-rag-cover.png');
  fs.writeFileSync(publicCoverPath, coverPng);
  console.log(`✓ Saved public cover PNG: ${publicCoverPath}`);

  // 4. Save individual slide PNGs for preview
  const publicSlidesDir = path.join(process.cwd(), 'public', 'rag-slides');
  if (!fs.existsSync(publicSlidesDir)) {
    fs.mkdirSync(publicSlidesDir, { recursive: true });
  }

  slidePngs.forEach((pngBuf, idx) => {
    const slidePath = path.join(publicSlidesDir, `slide-${idx + 1}.png`);
    fs.writeFileSync(slidePath, pngBuf);
  });
  console.log(`✓ Saved 5 individual 1080x1350 slide PNGs to ${publicSlidesDir}`);

  console.log('🎉 Production RAG Carousel rendered successfully!');
}

main().catch((err) => {
  console.error('Fatal error rendering RAG carousel:', err);
  process.exit(1);
});

