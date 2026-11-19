# VoiceSpread Engagement & Reply Automation Strategy
**Autonomous Organic Reach, Niche Comment Sniping & Inbound Reply Copilot**

---

## Executive Summary
On LinkedIn and 𝕏, publishing category-defining posts is only 50% of the distribution formula. 
**Engaging on other viral posts in your exact niche generates 3x–5x more high-intent profile views and inbound follower velocity than publishing alone**, because you ride the distribution waves of established industry accounts.

This document details the API feasibility, platform constraints, account safety protocols, and product implementation roadmap for VoiceSpread.

---

## 1. Platform Realities & API Matrix

| Capability | LinkedIn | 𝕏 (Twitter) |
| :--- | :--- | :--- |
| **Reply to comments on YOUR OWN posts** | **Supported via API** (`/rest/socialActions/{urn}/comments`). Requires standard `w_member_social` permission. | **Supported via API v2** (`POST /2/tweets` with `in_reply_to_tweet_id`). |
| **Search other creators' posts in niche** | **Restricted / Enterprise only**. LinkedIn does not offer a public hashtag or global post search API to standard developer apps. | **Supported via API v2** (`GET /2/tweets/search/recent` with keyword/hashtag queries). |
| **Comment on OTHER creators' posts via API** | **Technically possible with URN**, but discovering new posts requires user-provided post URLs, RSS, or a lightweight Chrome extension. | **Fully possible via API** once tweet IDs are fetched from search. |
| **Ban Risk / Anti-Spam Sensitivity** | **EXTREMELY HIGH**. Unmonitored automated bot commenting triggers shadowbans or 14-day account suspensions within 48–72 hours. | **Moderate**. Automated replies that look spammy or repetitive get flagged; rate limit is ~15–25 automated replies/day. |

---

## 2. Why 100% "Dumb Auto-Comment Bots" Fail
Many low-tier tools attempt blind automated commenting (e.g. dropping `"Great insights!"` or `"100% agree!"` onto random posts).
This results in:
1. **Immediate Account Restrictions:** LinkedIn's abuse detection algorithms flag rapid, un-jittered commenting patterns as bot activity.
2. **Reputational Damage:** Founders posting generic praise look spammy to peers and prospective customers.
3. **Zero Conversion:** Generic comments drive 0 clicks; only contrarian, data-rich takes siphon impressions back to a founder profile.

---

## 3. The 3-Pillar VoiceSpread Engagement Engine

```mermaid
flowchart TD
    subgraph Inbound ["Pillar 1: Inbound Post Copilot"]
        A1["Founder's Post Goes Live"] --> B1["Poll Comments at T+15m, T+60m"]
        B1 --> C1["Critic Synthesizes 2 Founder Replies"]
        C1 --> D1["Telegram 1-Tap Notification"]
        D1 --> E1["1-Tap Drop Reply via API"]
    end

    subgraph Outbound ["Pillar 2: Niche Creator Sniping"]
        A2["Founder Inputs 5-10 Target Creators / Topics"] --> B2["Scan for New Posts"]
        B2 --> C2["Critic Drafts High-Conviction Take"]
        C2 --> D2["Dispatch Telegram Opportunity Card"]
        D2 --> E2["1-Tap Publish or Copy & Open Post"]
    end

    subgraph Safety ["Pillar 3: Human Jitter & Safety Gates"]
        S1["3 to 12-Minute Delay Jitter"]
        S2["Hard Daily Cap: 5-8 Comments/Day"]
        S3["No AI Cliches / Zero Generic Praise"]
    end
```

---

## 4. Feature Specifications

### Feature A: Inbound Reply Copilot (Your Own Posts)
* **Goal:** Maximize the "Golden 60-Minute" algorithmic window on LinkedIn and 𝕏.
* **Mechanism:**
  1. Once a post is published, VoiceSpread schedules a lightweight check at 15m, 45m, and 90m.
  2. When comments arrive, the LLM analyzes the commenter's question or feedback against the founder's `brandBrain`.
  3. Prepares two high-status founder reply options:
     - **Option 1 (Empirical / Framework):** Adds data or tactical nuance.
     - **Option 2 (Conversational / Hook):** Asks a provocative peer diagnostic question back.
  4. Delivers an interactive Telegram card:
     > 💬 **New Comment from Sarah (VP Engineering):**  
     > *"How do you handle schema migrations with zero downtime?"*  
     >  
     > 💡 **Suggested Founder Reply:**  
     > *"We treat schema changes like distributed commits: dual-write for 48h before dropping the old column."*  
     >  
     > `[🚀 1-Tap Reply]` `[✏️ Edit Copy]` `[Dismiss]`

### Feature B: Niche Target Creator Sniping (Outbound Reach)
* **Goal:** Ride viral threads by dropping the top-liked comment within 10 minutes of release.
* **Mechanism:**
  1. Founder enters 5–10 creator handles or target topics in Founder Studio.
  2. When a target drops a post, VoiceSpread drafts an authoritative 2–3 sentence contribution.
  3. Telegram alert allows 1-tap deployment directly to the target post.

### Feature C: Anti-Ban Human Jitter & Rate Caps
* **Jitter:** Randomized delay between 180 seconds and 720 seconds before posting.
* **Daily Cap:** Max 8 outbound comments per 24 hours per account.
* **Style Gate:** Critic rejects any response containing `"Great post"`, `"Thanks for sharing"`, or buzzwords.

---

## 5. Implementation Roadmap

1. **Phase 1 (Immediate / Inbound):** Inbound comment polling & 1-tap Telegram reply for founder's own published posts using existing OAuth tokens.
2. **Phase 2 (Outbound 𝕏):** 𝕏 API v2 keyword & creator monitoring with automated draft proposals.
3. **Phase 3 (Outbound LinkedIn):** Chrome Extension / Webhook integration for 1-tap assisted comment injection on LinkedIn feed posts.
