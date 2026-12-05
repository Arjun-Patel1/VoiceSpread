<div align="center">

# VoiceSpread

**Autonomous Voice-to-LinkedIn & 𝕏 Ghostwriting Pipeline for Technical Founders**

Convert 60-second spoken Telegram voice memos or quick studio takes into high-signal **1080×1350 vector PDF carousels**, synchronized **𝕏 (Twitter) threads**, and **1-tap mobile-approved posts**—filtered through a dual-pass anti-slop quality critic.

[![Live App](https://img.shields.io/badge/Live_View-voicespread--app.vercel.app-0A66C2?style=for-the-badge&logo=vercel&logoColor=white)](https://voicespread-app.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL_&_Prisma-6-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.prisma.io/)

[Live View](https://voicespread-app.vercel.app/) · [Architecture Guide](https://voicespread-app.vercel.app/guide) · [Voice-to-Carousel Tool](https://voicespread-app.vercel.app/tools/voice-to-linkedin-carousel) · [LLM Spec (`/llms.txt`)](https://voicespread-app.vercel.app/llms.txt)

</div>

---

> **Live View:** [VoiceSpread — Autonomous Voice-to-LinkedIn & X Ghostwriter for Founders](https://voicespread-app.vercel.app/)

## Why VoiceSpread?

Technical founders, CTOs, and engineering leaders have high-signal domain insights while walking or between meetings, not while staring at a blank text box. Generic AI wrappers produce recognizable corporate clichés ("delve", "testament", "game-changer"), while manual ghostwriting agencies cost $3,500–$5,000/month and require weekly Zoom interviews.

**VoiceSpread** replaces manual drafting with a deterministic, end-to-end engineering pipeline:
1. **Speak for 60 seconds** via the Telegram Bot (`@Vokvelo_bot`) or the browser Web Studio.
2. **Draft & Filter** across 3 founder archetypes (*Contrarian*, *Personal Story*, *Tactical Playbook*) backed by a persistent **BrandBrain** knowledge base and a strict **Dual-Pass Anti-Slop Critic** (`>= 8.0 / 10` threshold).
3. **Compile Vector Assets** into crisp, mobile-optimized **1080×1350 (4:5) PDF carousels** using Satori + Resvg + `pdf-lib` with Zod-enforced character bounds.
4. **Approve in 1 Tap** from Telegram (or run in **Autonomous Mode**) and publish via **official LinkedIn REST API v2** (Personal Profiles & Company Pages) and **𝕏 API v2 OAuth 2.0 PKCE**.

---

## System Architecture

```mermaid
flowchart TD
    subgraph Intake["1. Multi-Modal Intake"]
        TG["Telegram Bot (@Vokvelo_bot)<br/>Voice Memo / Text"] --> WH["Telegram Webhook Router<br/>(workers/telegram-router.ts)"]
        WEB["Web Studio & Onboarding<br/>(app/dashboard, app/onboarding)"] --> API["Next.js App Router APIs"]
        CRON["Vercel Cron / Autopilot<br/>(app/api/cron/autopilot)"] --> AUTO["Autopilot & Trend Miner<br/>(lib/agents/autopilot.ts)"]
    end

    subgraph Intelligence["2. Multi-Agent AI & Quality Gate"]
        WH & API & AUTO --> LLM["Multi-Provider LLM Router<br/>Groq (Llama 3.3 / Whisper) + Gemini + Claude<br/>(lib/ai-providers.ts)"]
        LLM --> WRITER["Writer & Funnel Balancer<br/>40% TOF / 40% MOF / 20% BOF<br/>(lib/agents/writer.ts, funnel-balancer.ts)"]
        WRITER --> CRITIC["Dual-Pass Anti-Slop Critic<br/>Heuristic Ban List + 10-pt Rubric >= 8.0<br/>(lib/agents/critic.ts)"]
        CRITIC -->|Rejected| WRITER
    end

    subgraph Rendering["3. Deterministic Vector Rendering"]
        CRITIC -->|Passed| SATORI["Satori + Resvg + pdf-lib<br/>1080x1350 Vector PDF + Slide Previews<br/>(lib/visual-engine.ts, carousel-pdf.ts)"]
        SATORI --> STORAGE["Supabase Storage / R2 Assets"]
    end

    subgraph Distribution["4. Approval, Queue & Official Publishing"]
        SATORI --> REVIEW["Telegram 1-Tap Approval Card<br/>(HIL or Autonomous Mode)"]
        REVIEW -->|Edit Diff| LOOP["Levenshtein Style Learning Loop<br/>Updates BrandBrain Rules<br/>(lib/agents/learning-loop.ts)"]
        REVIEW -->|Approved| BOSS["pg-boss PostgreSQL Job Queue<br/>(lib/queue-boss.ts)"]
        BOSS --> PUB_LI["LinkedIn Publisher Worker<br/>Media Readiness Polling + Auto-Refresh<br/>(workers/linkedin-publisher.ts)"]
        BOSS --> PUB_X["X (Twitter) Thread Worker<br/>Checkpointed Idempotent Threading<br/>(workers/x-publisher.ts)"]
    end
```

---

## Key Engineering Highlights

### 1. Resilient Multi-Provider AI Orchestration (`lib/ai-providers.ts`)
* **Key Pool Rotation & Circuit Breaking:** Tracks per-key health in memory with a 60-second cooldown window on transient `429` or provider errors across multiple `GROQ_API_KEYS` and `GEMINI_API_KEYS`.
* **Provider Pacing & Jittered Retries:** Enforces configurable inter-request throttling (`GROQ_MIN_INTERVAL_MS`, `GEMINI_MIN_INTERVAL_MS`) with exponential backoff to prevent burst rate-limit failures.

### 2. Dual-Pass Anti-Slop Critic & Style Learning Loop (`lib/agents/critic.ts`, `lib/agents/learning-loop.ts`)
* **Static Pre-Flight + LLM Scoring:** Runs deterministic regex/lexicon safety checks (banning corporate AI filler words and high-risk topics) followed by a structured 10-point evaluation rubric across *Hook (<55 chars)*, *Cadence (1-3-1)*, *Specificity*, and *Engagement CTA*. Drafts scoring below `8.0/10` are automatically rejected or rewritten.
* **Adaptive Style Memory:** Computes edit distance using space-optimized **Levenshtein distance** (`O(min(N, M))` space) whenever a founder edits a draft, distilling concise style rules into the user's `BrandBrain` for future few-shot alignment.

### 3. Deterministic Vector Carousel Engine (`lib/visual-engine.ts`, `lib/carousel-pdf.ts`)
* **Zero-Overflow Layout Guarantees:** Validates 5-slide structures through strict Zod schemas (`SlideContentSchema`, `CarouselSlidesSchema`) before rendering.
* **Vector PDF Compilation:** Renders React-like layouts via `satori` to SVG, rasterizes preview thumbnails with `@resvg/resvg-js`, and assembles crisp, multi-page `1080×1350` PDFs with `pdf-lib`—avoiding blurry Canva/PNG compression on LinkedIn mobile feeds.

### 4. Production Publishing Workers & Cryptography (`workers/linkedin-publisher.ts`, `workers/x-publisher.ts`, `lib/crypto.ts`)
* **AES-256-GCM Token Encryption:** Encrypts all OAuth access and refresh tokens at rest using randomized 96-bit IVs and authentication tags (`base64(iv:authTag:ciphertext)`).
* **LinkedIn Media Readiness Polling:** Polls LinkedIn's asset endpoints until `status === 'AVAILABLE'` before publishing posts, preventing `422 Media not ready` race conditions across both Personal Profiles (`urn:li:person`) and Company Pages (`urn:li:organization`).
* **Checkpointed X Threading & Engagement Coach:** Supports idempotent thread resumption on retries and triggers pre-drop, live-drop, and follow-up nudges via `workers/engagement-coach.ts`.

### 5. Autonomous Scheduling & Funnel Balancing (`lib/agents/funnel-balancer.ts`, `lib/scheduler.ts`, `lib/queue-boss.ts`)
* **PostgreSQL-Backed Job Queue:** Uses `pg-boss` with deterministic singleton keys to guarantee at-most-once job enqueueing without requiring a separate Redis cluster.
* **40/40/20 Funnel Balancer:** Classifies and balances content mix across Top-of-Funnel (reach/contrarian), Middle-of-Funnel (playbooks/carousels), and Bottom-of-Funnel (case studies), preventing consecutive hard-sell posts.

### 6. Technical SEO, AEO & GEO Readiness (`app/sitemap.ts`, `app/robots.ts`, `public/llms.txt`)
* Built with Next.js Server-Side Rendering, dynamic `sitemap.xml`, AI-crawler-friendly `robots.ts` (`GPTBot`, `PerplexityBot`, `ClaudeBot`, `OAI-SearchBot`), machine-readable `/llms.txt` & `/llms-full.txt` manifests, `Schema.org` JSON-LD (`SoftwareApplication`, `FAQPage`, `Organization`), and dedicated comparison/tool routes (`/vs/taplio`, `/vs/authoredup`, `/vs/human-agency`, `/tools/voice-to-linkedin-carousel`).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Framework & UI** | Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4, Three.js / React Three Fiber |
| **Database & Queue** | PostgreSQL (Supabase), Prisma ORM 6, `pg-boss` |
| **AI & Voice Pipeline** | Groq SDK / OpenAI SDK (Whisper + Llama 3.3), Google Gemini (`@google/genai`), Anthropic Claude (`@anthropic-ai/sdk`), Zod |
| **Media & Vector PDF** | Satori, `@resvg/resvg-js`, `pdf-lib`, `pdf-parse`, `mammoth`, `qrcode` |
| **Storage & Security** | Supabase Storage, AWS S3 SDK (Cloudflare R2 compatible), Node `crypto` (AES-256-GCM) |
| **Social & Bot APIs** | Telegram Bot API (Webhooks + Poller), LinkedIn REST API v2, 𝕏 (Twitter) API v2 (OAuth 2.0 PKCE) |
| **Deployment** | Vercel (Serverless Functions + Cron Jobs) |

---

## Project Structure

```text
├── app/
│   ├── api/                    # Route handlers (auth, webhooks, cron, posts, critic, onboarding, x)
│   ├── dashboard/              # Founder Web Studio, queue management, and analytics
│   ├── onboarding/             # BrandBrain website scanner & OAuth setup flow
│   ├── tools/                  # High-intent utility pages (voice-to-linkedin-carousel)
│   ├── vs/ & taplio-alternatives/ # Competitive comparison & AEO/FAQ landing pages
│   ├── layout.tsx              # Global metadata, Schema.org JSON-LD graphs
│   ├── robots.ts & sitemap.ts  # Dynamic search & AI crawler directives
├── lib/
│   ├── agents/                 # autopilot, writer, critic, x-writer, x-critic, researcher,
│   │                           # funnel-balancer, learning-loop
│   ├── ai-providers.ts         # Multi-key rotation, cooldown circuit breaker & throttling
│   ├── carousel-pdf.ts         # PDF compilation & text wrapping utilities
│   ├── crypto.ts               # AES-256-GCM token encryption/decryption
│   ├── queue-boss.ts           # pg-boss PostgreSQL job queue wrapper
│   ├── scheduler.ts            # Timezone-aware publishing cadence & scheduling logic
│   └── visual-engine.ts        # Zod-validated 5-slide Satori 1080x1350 rendering engine
├── workers/
│   ├── telegram-router.ts      # Conversational bot state machine & 1-tap approval cards
│   ├── linkedin-publisher.ts   # LinkedIn REST v2 PDF/image upload, polling & token refresh
│   ├── x-publisher.ts          # X API v2 media upload & checkpointed thread publisher
│   ├── engagement-coach.ts     # Pre-drop & live engagement coaching alerts
│   ├── executive-digest.ts     # Weekly founder analytics digest worker
│   ├── token-watchdog.ts       # Proactive OAuth expiry alerts
│   └── storage-pruner.ts       # Automated temporary media lifecycle cleanup
├── prisma/
│   └── schema.prisma           # PostgreSQL schema (User, BrandBrain, Post, TrendItem, etc.)
├── public/
│   ├── llms.txt & llms-full.txt # Machine-readable documentation for AI search agents
└── scripts/                    # E2E benchmarks, schedulers, quality evaluators & verification tools
```

---

## Local Development Setup

### 1. Prerequisites
* Node.js 20+
* PostgreSQL database (e.g., Supabase)
* API credentials for Groq / Gemini, Telegram BotFather, LinkedIn Developer App, and 𝕏 Developer Portal (optional for sandbox testing)

### 2. Install & Configure
```bash
git clone https://github.com/Arjun-Patel1/VoiceSpread.git
cd VoiceSpread
npm install --legacy-peer-deps
```

Create a `.env` file in the project root with the required variables:
```env
# Database (Supabase / PostgreSQL)
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

# Auth, Storage & Security
NEXT_PUBLIC_SUPABASE_URL="https://..."
NEXT_PUBLIC_SUPABASE_ANON_KEY="..."
SUPABASE_STORAGE_BUCKET="..."
ENCRYPTION_KEY="64_hex_char_aes_256_key"

# App URLs
APP_BASE_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# AI Providers (Supports comma-separated keys for automatic rotation)
GROQ_API_KEYS="gsk_..."
GEMINI_API_KEYS="AIza..."
ANTHROPIC_API_KEY="sk-ant-..."

# Telegram Bot
TELEGRAM_BOT_TOKEN="..."
TELEGRAM_BOT_USERNAME="..."
TELEGRAM_WEBHOOK_SECRET="..."

# Social OAuth
LINKEDIN_CLIENT_ID="..."
LINKEDIN_CLIENT_SECRET="..."
LINKEDIN_REDIRECT_URI="http://localhost:3000/api/auth/linkedin/callback"
X_CLIENT_ID="..."
X_CLIENT_SECRET="..."
X_REDIRECT_URI="http://localhost:3000/api/x/callback"
```

### 3. Initialize Database & Run
```bash
# Generate Prisma client and push schema
npm run db:generate
npm run db:push

# Start Next.js development server
npm run dev
```

### Useful NPM Scripts
* `npm run dev` — Run Next.js dev server (`http://localhost:3000`)
* `npm run build` — Generate Prisma client and compile production build
* `npm run scheduler` — Start local autopilot scheduler (`scripts/autopilot-scheduler.mjs`)
* `npm run lint` — Run ESLint checks
* `npm run test` — Run test suite via Vitest

---

<div align="center">
  <sub>Built by <a href="https://github.com/Arjun-Patel1">Arjun Patel</a></sub>
</div>
