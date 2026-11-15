# VoiceSpread: Future Roadmap & Pending System Architecture Specifications

> **Scope Notice:** This document tracks **only pending and unbuilt future milestones** for VoiceSpread. All previously shipped features (Sprints 1–4, Tri-Engine Autopilot for 𝕏/Personal/Company, Critic Gate $\ge 8.0$, 60-day OAuth watchdog, pure-white editorial theme, soft deletion, and first-party telemetry) have been pruned from this roadmap.

---

## 1. Stripe Billing & Multi-Gateway Monetization Integration

### 1.1 Stripe Webhook & Subscription Lifecycle Engine
* **Status:** **PENDING / NOT IMPLEMENTED**
* **Target Route:** `app/api/webhooks/stripe/route.ts`
* **Core Requirements:**
  - Secure webhook signature verification using `stripe.webhooks.constructEvent(rawBody, signature, endpointSecret)`.
  - Handle essential billing events:
    - `checkout.session.completed`: Upgrade user tier in database (`STARTER`, `PRO`, `SCALE`), persist `stripeCustomerId` and `stripeSubscriptionId`.
    - `customer.subscription.updated`: Update plan tier, handle prorations, reset monthly billing cycle counters.
    - `customer.subscription.deleted`: Downgrade user to `STARTER` or restrict post generation with grace period.
    - `invoice.payment_failed`: Log billing alert in `SystemAlert`, send urgent Telegram alert to founder to update payment method.
  - Integration with **Stripe Customer Portal** (`/api/billing/portal`) allowing self-serve invoice downloads, payment method updates, and plan upgrades.

### 1.2 Multi-Gateway Expansion (Paddle / Razorpay)
* **Status:** **PENDING / NOT IMPLEMENTED**
* **Objective:** Secondary Merchant-of-Record (MoR) and local payment routers for automated global sales tax (EU VAT, GST) and friction-free multi-currency checkout across APAC and LATAM regions.

---

## 2. Automated Weekly & Monthly Executive Digest Reports

### 2.1 Trigger & Dispatch Architecture
* **Status:** **SHIPPED & VERIFIED** ✅
* **Implementation Modules:**
  - Worker: [`workers/executive-digest.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/workers/executive-digest.ts)
  - Cron Hook: [`app/api/cron/autopilot/route.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/api/cron/autopilot/route.ts)
  - Admin Test Dispatch: `"📊 Send Digest Test"` in [`app/admin/page.tsx`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/admin/page.tsx)
* **Scheduler & Timezone Localization:**
  - Evaluates each founder's specific timezone (`user.autopilotConfig.timezone || 'UTC'`).
  - Dispatches every Monday morning at 09:00 AM local founder time.
  - Deduped via `user.lastWeeklyDigestSentAt` with atomic database timestamps.
* **Delivery Channels:**
  - **Automated Telegram Dispatch (Primary, 100% Free):** Formatted briefing card with volume, 1-tap velocity, depth score, and BrandBrain evolution notes.
  - **Executive Email Dispatch (Secondary, Free Tier):** Responsive HTML email sent via Resend Free Tier (3,000 emails/mo @ $0) or standard SMTP. Gracefully falls back to Telegram-only if no email key is configured.

### 2.2 Metrics Aggregated
1. **Total Content Volume:** Posts published (LinkedIn & 𝕏 counts).
2. **1-Tap Approval Velocity:** Percentage of posts approved without edits.
3. **Audience Velocity & Depth Score:** Top performing drop, saves ratio, and live post link.
4. **BrandBrain Evolution:** 2–3 self-learning vocabulary rules and contrarian convictions extracted.

---

## 3. The Golden 60-Minute Engagement Coach Worker

### 3.1 Three-Stage Engagement Loop
* **Status:** **SHIPPED & VERIFIED** ✅
* **Implementation Modules:**
  - Worker: [`workers/engagement-coach.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/workers/engagement-coach.ts)
  - Publisher Hooks: [`workers/linkedin-publisher.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/workers/linkedin-publisher.ts) & [`workers/x-publisher.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/workers/x-publisher.ts)
  - Cron Evaluation: [`app/api/cron/autopilot/route.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/api/cron/autopilot/route.ts)
* **Architecture:**
  1. **$T - 10\text{m}$ Pre-Drop Notification (Telegram):**
     - Automatically pings founder 10 minutes prior to scheduled drop with a 3-minute profile warmup tip.
  2. **$T + 0\text{m}$ Instant Live URL Drop (Telegram):**
     - Delivers direct clickable live post links within seconds of LinkedIn/𝕏 API response, prompting early comment replies (+3.5x multiplier).
  3. **$T + 8\text{h}$ Evening Post Reactivation (Telegram):**
     - Stateless cron sweep generates an auto-drafted tactical bonus follow-up comment for 1-tap copy, resetting dwell time and capturing evening feed traffic.

---

## 4. Negative Signal & Churn Early-Warning Heartbeat Worker

### 4.1 Inactivity Detection & Voice Re-Engagement
* **Status:** **SHIPPED & VERIFIED** ✅
* **Implementation Modules:**
  - Worker: [`workers/inactivity-worker.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/workers/inactivity-worker.ts)
  - Cron Hook: [`app/api/cron/autopilot/route.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/api/cron/autopilot/route.ts)
  - Admin Radar: [`app/admin/page.tsx`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/admin/page.tsx)
* **Intelligent 3-Tier Inactivity Rules:**
  - **Scenario 1 — Human-in-the-Loop Bottleneck (3-Day Alert):** Pending drafts unapproved for $\ge 3$ days receive a 1-tap unblock ping (`[Approve & Schedule]` / `[Polish in Studio]`).
  - **Scenario 2 — 100% Autonomous Exemption:** Zero false alarms if posts are auto-publishing successfully on schedule.
  - **Scenario 3 — True Pipeline Silence (7-Day Check-in):** 7 days with zero posts and zero queue items triggers a HackerNews trend voice-take prompt (with 3-second timeout and local fallback) to reignite founder momentum.
  - **Super-Admin Radar:** Displays `⚠️ Inactive (7d+)` badge on at-risk tenants in the Admin Command Plane.

---

## 5. TOF / MOF / BOF (40-40-20) Content Funnel Balancer

### 5.1 Algorithmic Content Mix Balancing
* **Status:** **SHIPPED & VERIFIED** ✅
* **Implementation Modules:**
  - Core Balancer: [`lib/agents/funnel-balancer.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/lib/agents/funnel-balancer.ts)
  - Topic Mining & Autopilot: [`lib/agents/autopilot.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/lib/agents/autopilot.ts)
  - Drafting Pipeline: [`lib/agents/writer.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/lib/agents/writer.ts)
  - Dashboard Badging: [`app/dashboard/page.tsx`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/dashboard/page.tsx)
* **The 40-40-20 Balancing Formula:**
  - **40% Top-of-Funnel (TOF - Reach):** Contrarian industry observations, founder vulnerability, operating lessons. Badged as `[📢 TOF · Reach]`.
  - **40% Middle-of-Funnel (MOF - Authority):** 5-slide PDF carousels, step-by-step architectures, actionable playbooks. Badged as `[🧠 MOF · Authority]`.
  - **20% Bottom-of-Funnel (BOF - Pipeline):** Customer problem breakdowns, migration case studies, ROI teardowns. Badged as `[💰 BOF · Pipeline]`.
* **Consecutive BOF Prevention Rule:** Autopilot prevents back-to-back conversion pitches.
* **Founder Voice Sovereignty Rule:** Explicit founder voice memo / prompt requests for case studies or customer wins are always respected.

---

## 6. Edge Client Omnichannel Ingestion Extensions (WhatsApp & Slack)

### 6.1 WhatsApp Business Cloud API Integration
* **Status:** **PENDING / NOT IMPLEMENTED**
* **Objective:** Enable global founders who operate primarily on WhatsApp to capture voice takes and approve drafts without opening a browser:
  - Ingestion of native WhatsApp audio/voice notes via webhook (`/api/webhooks/whatsapp`).
  - Interactive WhatsApp List and Button Messages mirroring Telegram approval cards (Approve, Re-roll, Switch Archetype).

### 6.2 Slack Bot App (`#founder-social`)
* **Status:** **PENDING / NOT IMPLEMENTED**
* **Objective:** Multi-founder and executive team integration:
  - Post candidate drafts into private `#founder-social` Slack channels.
  - Interactive Slack Block Kit buttons for 1-tap review, team comments, and publishing approval.

---

## 7. Enterprise Cybersecurity & Zero-Knowledge Architecture

### 7.1 KMS / Cloud HSM Envelope Encryption (E2EE for BrandBrain)
* **Status:** **PENDING / NOT IMPLEMENTED**
* **Objective:** Military-grade data privacy protecting proprietary founder voice directives, unpublished revenue metrics, and strategic product roadmaps.
* **Architecture:**
  - Transition from static single-key encryption to AWS KMS / HashiCorp Vault Envelope Encryption.
  - Generate a per-tenant Data Encryption Key (DEK) wrapped by a root Key Encryption Key (KEK).
  - Automated 90-day key rotation with versioned cipher headers (`v2:dek:iv:tag:ciphertext`).

### 7.2 Anti-SSRF (Server-Side Request Forgery) in URL Scrapers
* **Status:** **PENDING / NOT IMPLEMENTED**
* **Target Routes:** `app/api/onboarding/audit/route.ts`, `app/api/features/route.ts`, `lib/agents/researcher.ts`
* **Mitigation Requirements:**
  - Strict private and link-local IPv4/IPv6 address filtering (denylist `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `127.0.0.0/8`, `169.254.0.0/16`, and cloud metadata endpoints like `169.254.169.254`).
  - DNS re-resolution validation before executing outbound HTTP requests to prevent DNS rebinding exploits.

### 7.3 Distributed Rate Limiting via Upstash Redis
* **Status:** **PENDING / NOT IMPLEMENTED**
* **Objective:** Upgrade the current in-memory token-bucket rate limiter (`lib/rate-limiter.ts`) to distributed Upstash Redis (`@upstash/ratelimit`) to enforce IP and account rate limits across serverless and multi-region edge instances.

---

## 8. Unapproved Abandoned Draft Pruner (30-Day TTL)

### 8.1 Storage Optimization for Inactive Media
* **Status:** **SHIPPED & VERIFIED** ✅
* **Implementation Modules:**
  - Storage Pruner Worker: [`workers/storage-pruner.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/workers/storage-pruner.ts#L220-L330)
  - Admin Action Trigger: `"🧹 Prune 30d Media"` in [`app/admin/page.tsx`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/admin/page.tsx)
  - Dedicated Endpoint: [`POST /api/admin/system/prune-abandoned`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/api/admin/system/prune-abandoned/route.ts)
  - Nightly Cron Schedule: Integrated into [`app/api/cron/autopilot/route.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/api/cron/autopilot/route.ts#L470-L480)
* **Rule & Data Safety Guarantee:**
  - Sweeps drafts in `PENDING_APPROVAL`, `DRAFT`, or `DISCARDED` status untouched for $> 30\text{ days}$.
  - Wipes heavy binary assets (`.pdf` carousels and `.png` slide images) from storage.
  - **Preserves 100% of textual copy**, `versionA/B/C`, critic scores, and structured `carouselSlides` JSON in PostgreSQL.
  - On-demand reroll endpoint `/api/editor/[postId]/reroll` can regenerate slides dynamically in 2 seconds if a founder ever revives the draft.
  - Actively scheduled posts (`scheduledAt > now`) are strictly protected from deletion.

---

## 9. Early Cohort Validation & Economic Benchmarks (Post-Launch Targets)

When user traffic scales post-launch, monitor the following 4 core health indicators in `app/admin/page.tsx` and `/api/analytics`:

1. **1-Tap Approval Rate Without Edits (Voice Match Accuracy):**
   - **Target:** $> 80\%$ approvals with zero manual edits (Levenshtein distance $= 1.0$).
2. **Weekly Publishing Habit Loop:**
   - **Target:** 3 to 5 published posts per active founder per week.
3. **Week-4 Cohort Retention (Anti-Churn Indicator):**
   - **Target:** $> 65\%$ active retention at Day 28.
4. **Unit Cost Margin Integrity:**
   - **Target:** Under $\$ 2.00$ net COGS (Groq Whisper + Gemini Flash + R2 Storage) per active founder per month against $\$29$ / $\$99$ / $\$179$ subscription MRR ($> 97\%$ gross margin).

---

## 10. Product Proof Visual Verification & In-App Calendar Dispatch
* **Status:** **SHIPPED & VERIFIED** ✅
* **Implementation Modules:**
  - Interactive Showcase: [`components/landing/ProductProofShowcase.tsx`](file:///c:/Users/arjun/Downloads/temp/Go-Online/components/landing/ProductProofShowcase.tsx)
  - Hero API Trust & Safety Ribbon: [`components/hero/Hero.tsx`](file:///c:/Users/arjun/Downloads/temp/Go-Online/components/hero/Hero.tsx)
  - Telegram Test Dispatch: [`app/api/posts/[postId]/ping-telegram/route.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/api/posts/[postId]/ping-telegram/route.ts)
  - Weekly Calendar Strip & Slide Deck Editor: [`app/dashboard/page.tsx`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/dashboard/page.tsx)
* **Key Architecture & Capabilities:**
  1. **Pixel-Perfect Telegram Bot Showcase (`ProductProofShowcase.tsx`):**
     - Renders actual user Telegram screenshot in a calibrated $597 \times 818\text{px}$ mobile chassis.
     - Interactive 3-way archetype demo bar (`A: Contrarian`, `B: Story`, `C: Playbook`) with instant quality score and hook copy transitions.
     - Dual-view toggle between 1-Tap Action Card and 5-Slide PDF Carousel.
  2. **Official Partner OAuth API & Human-in-the-Loop Reassurance (`Hero.tsx`):**
     - Explicit trust badges for Official Partner OAuth APIs (zero web scrapers, zero shadowban risk, zero AI model training on customer data).
     - Prominent reassurance: Nothing posts to LinkedIn or 𝕏 without your explicit Telegram tap by default.
     - Dual publishing targets: Founder Personal Profiles and Verified Company Pages in 50+ languages and accents.
  3. **Direct "📲 Ping to Phone" Dispatch:**
     - 1-click test button on any review queue post sends the draft card and 5-slide PDF carousel to the founder's paired Telegram chat for instant testing.
  4. **Interactive 7-Day Visual Calendar Strip:**
     - 7-day strip supporting multiple drops per day (`day.posts`).
     - Empty slots render `+ Schedule Drop`, instantly allocating the next review draft to 09:30 AM on that day.
  5. **In-App Quick Post Studio Destination Toggle:**
     - Fast switches between `Personal Profile`, `Company Page`, and `Omnichannel` (Personal + Company + 𝕏).
  6. **Real-Time Inline Carousel Slide Editor (`Edit Slides`):**
     - In-place editing of individual slide headlines and takeaways, atomically updating both review queue state and PostgreSQL database.

---

## 11. Multi-Channel Input Guard & Token Protection Rails
* **Status:** **SHIPPED & VERIFIED** ✅
* **Implementation Modules:**
  - Telegram Intake Guards: [`workers/telegram-router.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/workers/telegram-router.ts)
  - Audio Transcribe Gate: [`app/api/test-lab/transcribe/route.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/api/test-lab/transcribe/route.ts)
  - Studio Post Generation Pre-Flight Gate: [`app/api/posts/generate/route.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/api/posts/generate/route.ts)
  - Sandbox Prompt Gate: [`app/api/sandbox/generate/route.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/api/sandbox/generate/route.ts)
  - Dashboard Live Counter & Auto-Stop: [`app/dashboard/page.tsx`](file:///c:/Users/arjun/Downloads/temp/Go-Online/app/dashboard/page.tsx)
* **Key Architecture & Capabilities:**
  1. **Dual-Ceiling Architecture (Text vs. Voice):**
     - **Direct Text Input:** Strict limit of 100 words (~4–5 sentences / 700 characters) across Telegram and Dashboard Quick Studio.
     - **Voice Input:** 3-minute hard ceiling (180 seconds / 5MB) accommodating up to 450 words of transcribed natural speech without UI lockouts.
  2. **Telegram Pre-Download Rejection:**
     - Evaluates `msg.voice.duration` and `file_size` upfront, halting audio files $>180\text{s}$ before downloading, burning zero Groq Whisper tokens.
  3. **Dashboard Real-Time Word & Sentence Counter:**
     - Displays reactive word count badge (`42/100 words (~3 sentences)`), turns amber at 80% capacity, and flashes red with disabled "Generate Post" button when over limit.
  4. **Browser Mic 3-Minute Auto-Stop:**
     - `MediaRecorder` automatically terminates recording at 180 seconds with an instant transcription dispatch and notification.

---

## 12. Cloudflare R2 High-Volume Storage Migration (Future Scaling Option)
* **Status:** **PLANNED / OPTIONAL FUTURE SCALE**
* **Target Modules:** [`lib/storage.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/lib/storage.ts), [`lib/r2.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/lib/r2.ts)
* **Context & Current Baseline:**
  - Currently, VoiceSpread uploads all 5-slide PDF carousels and slide images to **Supabase Storage** (`vokvelo-media` bucket) with local disk fallback (`public/media/`).
  - Supabase's Free Tier includes **1 GB of free storage**, which comfortably stores over 2,000 full PDF carousel decks at $0 cost.
* **Migration Trigger:**
  - Connect Cloudflare R2 when the platform grows past 2,000 published carousels or approaches the 1 GB Supabase limit.
* **Implementation Architecture:**
  1. **Required Environment Variables:**
     - `R2_ACCOUNT_ID`: Cloudflare dashboard account ID.
     - `R2_ACCESS_KEY_ID`: Cloudflare R2 API token identifier.
     - `R2_SECRET_ACCESS_KEY`: Secret API access key with Object Read & Write permissions.
     - `R2_BUCKET_NAME`: Target R2 bucket name (e.g. `voicespread-media`).
     - `NEXT_PUBLIC_R2_PUBLIC_URL`: Custom CDN domain (e.g. `https://media.voicespread.com` or workers.dev).
  2. **SDK & Multi-Provider Fallback:**
     - Utilize `@aws-sdk/client-s3` (already installed in `package.json`).
     - Update [`lib/storage.ts`](file:///c:/Users/arjun/Downloads/temp/Go-Online/lib/storage.ts) to check if R2 credentials exist:
       - If R2 credentials are present, write directly to Cloudflare R2 with global edge distribution.
       - If R2 credentials are absent, automatically fall back to Supabase Storage with zero downtime.
  3. **Economic & Performance Benefits:**
     - Unlocks **10 GB free object storage** per month.
     - **$0 egress fees permanently**, eliminating bandwidth surcharges.
     - Global Cloudflare CDN caching for sub-50ms slide preview loading.



