i a# VoiceSpread — X (Twitter) Algorithm-Aware Ghostwriting & Distribution Engine Master Blueprint

> **Document Version:** 2.2.0 (Evidence-Based X-Native Expansion, Hardened Architecture & Complete Production Integrity Pass)  
> **Last Reviewed:** 8 November 2026  
> **Target Quality:** Elite Technical Founder Ghostwriting, Content Systems & Measurable Distribution  
> **Core Mission:** Transform a founder's short voice memo, work log, customer insight or technical explanation into authentic, high-signal X posts and threads that earn attention, build credibility, start useful conversations and create qualified demand.  
> **Product Principle:** VoiceSpread should optimize for reader value and business outcomes, not for imagined algorithm loopholes. It must preserve the founder's real voice and evidence rather than inventing proof or attempting to evade AI detectors.

> **Verification status of this document (read first):** Statements about the contents of `xai-org/x-algorithm` (component names, coefficient values, dated update notes) and about X Help Center wording are recorded as the document author's review notes. They were **not re-verified against a pinned commit during the 2.1.0/2.2.0 pass**. Before any figure, component name or update date from Sections 1.2–1.4 is repeated in a UI string, a blog post, a prompt or a customer-facing claim, attach a commit hash and retrieval date using the template in Section 1.2. Everything else in this blueprint (editorial rules, safeguards, schemas, workflows, deterministic validation algorithms) does not depend on those figures and remains valid if they change.

## Table of Contents

0. Operating Principles, Evidence Labels & Non-Negotiable Rules
1. How X's For You Recommendation System Works
2. Structural Anatomy of a High-Quality X Post
3. The 10 X Content Archetypes (with archetype-to-code mapping)
4. Founder Handle vs. Company Handle Routing Matrix (incl. voice separation and disclosure)
5. X Visual & Media Engineering Guidelines (incl. alt text and chart integrity)
6. Founder Voice Memo → Publish-Ready X Content Pipeline (incl. consent, dual-track fallback drafting and a worked example)
7. Production Swipe Library and Template Validation Helpers
8. Publishing, Link Handling, Cadence & Automation Guardrails (incl. checkpointed thread recovery and `twitter-text` weighted counting)
9. Analytics, Experiments & Content Learning Loop (incl. metric definitions and UTM conventions)
10. The X Brutal Critic Scoring Rubric (incl. calibration, typed output and deterministic score wrapping)
11. Founder Approval Card: Recommended Output Schema
12. Operational Quality Checklist
13. Implementation Priorities, Definition of Done & Risk Register
14. Corrections, Incidents & Negative-Reaction Protocol
15. Writer-Agent Prompt Contract & Style Lint
16. Evaluation Set & Regression Tests
17. Glossary
18. Source References & Review Notes
19. Final VoiceSpread Operating Doctrine

### Revision Summary: Version 1.0.0 → 2.0.0

This revision preserves the original blueprint's purpose, core structure, ten content archetypes, founder/company account strategy, visual guidance, swipe-library concept and critic workflow, while expanding the operating detail and correcting unsupported claims.

- Replaced the stale four-stage algorithm description with the current publicly documented For You pipeline and the 2026 `xai-org/x-algorithm` code reference.
- Replaced the old `+75`, `+13.5`, `+12`, `+11` and `+10` engagement-equivalence table with a dated public coefficient snapshot and a precise explanation of predicted probabilities.
- Removed algorithm guarantees around outbound-link suppression, the 30-minute cohort, fixed early-engagement thresholds, Premium ranking multipliers and an 80% AI-slop penalty.
- Reframed hooks, thread length, CTAs, hashtags and posting cadence as editorial defaults that can be tested, not universal ranking laws.
- Corrected image guidance using X's published photo aspect-ratio information and removed guaranteed multi-image / dwell-time claims.
- Expanded the founder voice-memo workflow, fact ledger, human review, publishing safeguards, analytics protocol, approval-card schema and implementation phases.
- Updated the TypeScript swipe library so all ten archetypes are represented and thread formats are not restricted to exactly six posts.

### Revision Summary: Version 2.0.0 → 2.1.0

This pass removes internal inconsistencies, closes gaps the 2.0.0 summary promised, and adds operational depth.

- **Consistency fixes:** Scoped first-person statements throughout examples; explicit mapping between prose archetype names and TypeScript enum keys (`REPLY_MAGNET`, `STACK_MARGINS`).
- **Promised-but-missing content added:** Added Section 8.6 covering posting cadence and editorial velocity.
- **Verification honesty:** A verification-status banner, a pinned-commit record template and an evidence-handling rule for dated repository claims.
- **New safeguards:** Voice-memo consent and retention, placeholder-leak detection, credential and token handling, AI-assistance disclosure, a correction and incident protocol, and a risk register.
- **New engineering detail:** Typed critic output, calibration bands, template-validation helpers, an extended approval-card schema with idempotency and status fields, and weighted-character-count guidance.
- **New operating material:** An end-to-end worked example, a writer-agent prompt contract, a style lint list, an evaluation and regression test set, UTM conventions, metric definitions and a glossary.

### Revision Summary: Version 2.1.0 → 2.2.0 (Hardened Architecture Pass)

This pass resolves 10 architectural, regex, and operational edge-case flaws identified during multi-channel VoiceSpread production testing:

- **Dual-Track Fallback Drafting (Section 6.3):** Resolves the "Walking Coffee Test" friction paradox. When voice memos lack hard metrics, the engine synthesizes Track A (Evidence-Pending Draft locked until metrics are confirmed) and Track B (Ready-to-Publish Qualitative Mechanism Draft) simultaneously, allowing 1-tap mobile publishing without inventing figures.
- **Regex Hardening in `x-template-validation.ts` (Section 7.2):** Replaced naive bracket regexes with explicit slot tokens (`{{slot}}`, `[NEEDS: ...]`, `[verified ...]`) while automatically ignoring valid Markdown links `[docs](url)` and code array indexing `arr[i]`. Single-character placeholders (`[X]%`, `[N]`) are now strictly intercepted.
- **Swipe Library Schema Completeness (Section 7):** Populated explicit `riskLevel`, `requiredClaimTypes`, and `maxPosts` across all 13 templates in `MASTER_X_HOOKS`, enabling deterministic `isTemplateEligible()` validation.
- **Checkpointed Thread State Machine (Section 8.5.2):** Eliminated orphaned half-threads and duplicate-post cascades during X API v2 sequential thread publishing through atomic per-tweet DB checkpoints and clean dead-letter rollback controls.
- **X Media & Alt-Text Specification (Sections 5.6 & 8.5.1):** Codified X API v1.1/v2 media upload and metadata constraints (max 4 images, 1,000 char alt-text ceiling, 5MB PNG size).
- **Template Bias Removal (Section 7):** Refactored `X_KNIFE_01` to use scoped first-person framing, eliminating contradictions with Test Case `T14`.
- **Deterministic Critic Wrapper (Section 10.4):** Implemented `finalizeCriticEvaluation()` in TypeScript to guarantee arithmetic score summation and deterministic blocking of untraceable numbers and placeholders in code.
- **Single-Pass Structured Extraction (Section 15):** Unified ledger extraction, dual-track post synthesis, and JSON output into a single LLM pass to preserve Telegram's 12-second webhook SLA.
- **Unified Approval Card Schema (Section 11):** Updated `XDraftApprovalCard` with `parentPostId`, `contentSha256Hash`, `accountRole`, `fallbackQualitativeDraft`, and `approvalExpiresAt`.
- **`twitter-text` Weighted Counting (Section 8.5.1):** Codified the 23-character URL counting rule and multi-byte emoji/CJK weightings into a reusable TypeScript helper.

---

## 0. Operating Principles, Evidence Labels & Non-Negotiable Rules

This blueprint is designed to guide a production content system. It is not a promise of virality and it is not a claim that X's entire production system is publicly visible. X changes its ranking systems, configuration and product surfaces over time. Therefore, every rule in VoiceSpread must belong to one of three categories.

| Label | Meaning | How VoiceSpread must use it |
| :--- | :--- | :--- |
| **PUBLICLY DOCUMENTED** | Described in X Help Center material or visible in X's public recommendation-code repository at the time of review. | Use as an implementation reference, with a source link and review date. |
| **PRACTICAL HEURISTIC** | A writing, design or publishing recommendation based on reader experience and common content practice. | Use as a default, not as an unbreakable algorithm rule. Test it against the account's own results. |
| **EXPERIMENTAL HYPOTHESIS** | A possible distribution effect that has not been confirmed by public X documentation or a controlled test on the account. | Never present it as fact. Track it as an experiment and retain a control. |

### 0.1 The Five Rules VoiceSpread Must Never Break

1. **Truth before virality.** Never invent metrics, customer outcomes, revenue, conversion rates, performance improvements, screenshots, quotes, customer counts, product capabilities or founder experiences. A compelling lie is not a successful post.
2. **Preserve source meaning.** The writer may improve order, clarity, compression and phrasing, but must not change what the founder meant, silently remove a limitation or turn an uncertain opinion into a factual claim.
3. **Do not write to evade detectors.** Do not promise that copy can bypass AI-slop classifiers or AI detectors. Write original, specific, human-reviewed content because it is useful and credible. Avoid generic output through better source material, not obfuscation.
4. **No fabricated algorithm math.** Do not claim that a reply is worth a fixed number of likes, that a post has a guaranteed test cohort, or that a particular publishing delay guarantees wider distribution.
5. **Human approval for consequential claims.** A founder or authorized reviewer must approve customer stories, financial claims, performance figures, sensitive details, competitive claims and product promises before publication.

### 0.2 What “10/10” Means in This System

A 10/10 post is not necessarily the loudest or most controversial post. It is a post that delivers the right idea to the right audience with a strong opening, useful substance, credible evidence, clean reading rhythm and an appropriate next action. It should sound like the founder, stand up to scrutiny, and support a measurable business or reputation goal.

VoiceSpread should optimize for these outcomes in this order:

1. **Trust:** accuracy, specificity, provenance and consistency with the founder's actual experience.
2. **Reader value:** a useful insight, explanation, story, decision rule, proof point or perspective.
3. **Audience fit:** relevance to the founder's intended readers and their current problems.
4. **Conversation quality:** thoughtful replies, discussion and useful connections rather than empty engagement.
5. **Distribution:** qualified reach, profile exploration, follows, clicks and repeat readership.
6. **Business impact:** qualified conversations, product discovery, trials, demos, referrals or sales where appropriate.

---

## 1. How X's For You Recommendation System Works

### 1.1 Use the 2026 Public Repository, Not an Old Algorithm Rumor

The most useful technical reference reviewed for this version is X's public For You recommendation repository: [`xai-org/x-algorithm`](https://github.com/xai-org/x-algorithm). The repository describes a system that combines in-network and out-of-network posts, applies filtering, predicts viewer actions and ranks candidate posts. It is materially more current than treating the older `twitter/the-algorithm` repository as the definitive implementation.

The public architecture should be understood as a simplified request path, not as a complete account of every production experiment or every product surface:

1. **Viewer context and query hydration:** the system gathers the viewer's recent action sequence, followed accounts and topics, blocks, mutes, muted keywords, previously served posts and other context.
2. **Candidate sourcing:** posts are retrieved from both the viewer's network and discovery systems.
3. **Candidate hydration:** post text, media, author information, language, metadata, labels and engagement context are assembled.
4. **Pre-scoring filters:** duplicates, previously seen posts, ineligible content and other candidates are removed.
5. **Phoenix ranking:** a neural model estimates the probability of different actions for the specific viewer and candidate post.
6. **Ranking adjustments and reranking:** author diversity, out-of-network treatment, new-author adjustments and a separate diversity-oriented reranker can affect the final ordering.
7. **Visibility and post-selection filters:** safety, account status, viewer controls and other rules determine whether a post can be shown.
8. **Feed blending:** the final experience can combine ranked posts with ads, account recommendations, prompts and other interface elements.

The repository's component names include `Thunder` for recent in-network posts, `Phoenix` for retrieval and ranking, `SimClusters` for community-based discovery, `Grox` for content-understanding classifiers and `VMRanker` for a later reranking stage. Do not collapse all of these into a fictional four-step “Grok semantic filter” pipeline.

**Architectural implication for VoiceSpread:** content quality is only one part of distribution. The audience graph, candidate retrieval, viewer-specific action predictions, safety/visibility rules, author diversity and competing feed items all affect whether a post is seen. VoiceSpread can influence the relevance and quality of the content; it cannot control the entire feed.

### 1.2 A More Accurate Mathematical Model

The public repository describes the core ranking calculation in this form:

\[
\text{Final Score} = \sum_i \left(\text{weight}_i \times P(\text{action}_i)\right)
\]

Plain-text form (for renderers without LaTeX support): `final_score = sum over all modeled actions of (weight_for_action × predicted_probability_of_action)`.

This equation is useful, but it is easy to misread. Each weight scales a model-predicted probability (or a predicted continuous value, such as time spent). It does **not** mean that X adds a fixed number of points for every raw like, reply or report received by a post. The predicted probabilities are personalized and depend heavily on the viewer's own behavior.

The public repository explicitly warns against turning weight ratios into raw engagement-count equivalences. For example, it is incorrect to conclude that one report mechanically cancels a fixed number of likes. Negative actions are less common, and their coefficients are calibrated in the context of predicted probabilities and ranking behavior.

#### Public default coefficient snapshot reviewed on 8 November 2026

The following values are visible in [`home-mixer/params/param.rs`](https://github.com/xai-org/x-algorithm/blob/main/home-mixer/params/param.rs) at the time this document was reviewed. They are included to make the blueprint technically grounded, **not** to create a simplistic engagement formula or promise a stable production value.

**Verification status:** the table is recorded from the author's review of the repository on the date shown. It has no pinned commit attached in this document, so treat every number as *unverified until a commit hash is recorded*. Use this record template whenever the values are reused anywhere outside this blueprint:

| Field | Value to record |
| :--- | :--- |
| Repository and path | `xai-org/x-algorithm` → `home-mixer/params/param.rs` |
| Commit hash | `<full 40-character SHA — required>` |
| Retrieval date and time (UTC) | `<ISO 8601 timestamp>` |
| Reviewer | `<name or role>` |
| Diff against previous snapshot | `<changed / unchanged per parameter>` |
| Intended use | `<internal note / public explanation / product logic>` |

**Product rule:** no VoiceSpread feature may branch its behavior on these coefficients (for example, “prefer replies because their weight is 5.0”). They are explanatory context only. Product decisions must be justified by the account's own measured outcomes (Section 9).

| Public parameter | Default shown in repository | Correct interpretation for VoiceSpread |
| :--- | :---: | :--- |
| Favorite / Like | `0.708` | A predicted favorite action contributes to the model score. Do not treat this as a like-count exchange rate. |
| Reply | `5.0` | Replies are one modeled action. The value is not “one reply equals 7 likes” in observed post analytics. |
| Repost / Retweet | `1.0` | A predicted repost contributes to the score; the value is not a universal reach multiplier. |
| Quote | `5.0` | A predicted quote action is modeled separately from a repost. |
| Share | `2.118` | A predicted share action has its own coefficient. |
| Share via DM | `5.0` | A predicted direct-message share is modeled separately. |
| Share via copy link | `20.0` | This is a model coefficient for a predicted copy-link action, not evidence that every copied URL creates a fixed distribution boost. |
| Click | `0.274` | A click action is represented in the public configuration. |
| Open link | `0.2` | A link-opening action is represented; this alone does not prove that links are either universally boosted or universally suppressed. |
| Profile click | `0.0` | The inspected default for this parameter is zero. Do not claim a public `+12` profile-click boost from this file. |
| Photo expand | `0.05` | A photo expansion action is modeled with a small coefficient in this snapshot. |
| Dwell | `0.05` | Dwell is represented, but there is no universal public `120-second` threshold in this parameter. |
| Continuous dwell time | `0.0075` | A continuous attention-time value is modeled. It is not a guaranteed reward for making every thread longer. |
| Click-dwell time | `0.385` | A click-associated dwell-time value is modeled separately. |
| Follow author | `4.0` | A predicted follow action is represented. It is still viewer-specific. |
| Not interested | `-53.07` | A negative-feedback prediction can lower the score. It is not a raw-count penalty. |
| Block author | `-31.2` | A predicted block action has a negative coefficient. |
| Mute author | `-58.8` | A predicted mute action has a negative coefficient. |
| Report | `-234.0` | A predicted report action has a large negative coefficient, but it must not be interpreted as a direct raw-count cancellation. |
| Not dwelled | `-0.02` | The public configuration includes a negative signal for not dwelling. |

**Important exclusions and caveats:**

- The inspected public action list and coefficient section do not support the old claim that `reply_engaged_by_author` has a universal `+75.0` value. Do not build the product's strategy or scoring model around that claim.
- A bookmark/save coefficient is not listed in the public action list inspected for this snapshot. VoiceSpread may still encourage readers to save a genuinely useful resource, but must not describe bookmarks as a publicly confirmed top-tier ranking weight.
- The public configuration includes other parameters and conditional boosts. A coefficient in a source file is not necessarily a complete description of every experiment or viewer-specific adjustment active in every request.
- X can update defaults, run experiments and change production behavior. Before using numeric weights in a public explanation or internal calculation, verify the current repository and the relevant commit.

### 1.3 What the Public Repository Says About Important Ranking Behavior

The repository documents several mechanisms with practical content implications:

| Mechanism | Publicly described behavior | VoiceSpread's practical response |
| :--- | :--- | :--- |
| In-network retrieval | Recent posts from accounts the viewer follows are retrieved. | Build a real audience that wants to see the founder's work; do not rely only on cold discovery. |
| Out-of-network retrieval | `Phoenix` retrieval and `SimClusters` contribute posts from outside the viewer's follow graph. | Make the post's topic, entities and problem clear enough for relevant readers to recognize its value. |
| Viewer-specific prediction | The model predicts actions for a particular viewer and post. | Write for a defined reader segment, not for a generic “everyone in tech” audience. |
| Author diversity | Later posts from the same author can receive a decaying factor, subject to a floor. | Avoid flooding the account with near-identical posts. Give each post a distinct reason to exist. |
| Out-of-network discount | The public README describes an out-of-network factor below one, with separate treatment for some replies and reposts. | Do not assume cold distribution is identical to distribution among followers. Earn relevance and test formats. |
| New-author adjustment | Authors below an impression threshold can receive an adjustment toward a target position. | New or smaller accounts should publish consistently and measure audience fit rather than assume they are permanently suppressed. |
| Diversity reranking | A later reranker can trade a little score for less similarity between neighboring posts. | A varied, coherent content mix is better than repeating one format or one phrasing pattern. |
| Safety and visibility filtering | Viewer controls and labels can affect whether a post is shown at all. | Avoid spam, harmful content, misleading claims and manipulative behavior. |

### 1.4 Recent Attention and Read-Through Work: What It Does and Does Not Mean

The repository's October 2026 update notes that Phoenix retrieval was trained to surface posts that people read all the way through (13 October 2026), and that ranking was improved to estimate time spent more accurately (8 October 2026). This supports a practical emphasis on clear writing, satisfying explanations and reader attention.

It does **not** establish any of the following:

- A public “two-minute thread” threshold that every post must cross.
- A guaranteed ranking boost for seven-tweet threads.
- A rule that users must scroll to the final tweet for a post to be distributed.
- A fixed percentage of followers who receive every new post first.
- A universal 30-minute engagement test that determines whether a post enters For You.

**VoiceSpread Law:** write the shortest piece that fully delivers the promised value. A short post that resolves a real question is better than a padded thread designed to manufacture dwell time.

**Evidence handling for dated repository claims:** a note such as “update on 13 October 2026” is only as reliable as the commit or release it points to. Record the commit link alongside the date, quote the repository's wording rather than paraphrasing it into a stronger claim, and never convert “the model was trained to surface X” into “X is rewarded by a fixed rule”.

### 1.5 Claims Removed or Downgraded From the Earlier Draft

The following claims should not appear as facts in VoiceSpread prompts, UI explanations, blog content or generated drafts unless a reliable, current source becomes available:

1. **“Five billion candidates become the top 1,500 per session.”** This exact throughput and selection claim was not established by the sources reviewed. X's public Help Center describes roughly 500 million posts a day and a ranking process that surfaces a small set of relevant posts.
2. **“Grok semantic embedding filter is a defined stage between the light and heavy rankers.”** The current public repository describes a different component structure. `Grox` appears in content understanding and includes classifiers and representations; do not relabel it as a standalone “Grok filter” in the request path.
3. **“Author replies receive +75, direct replies +13.5, profile clicks +12, bookmarks +10.”** These exact values and interpretations are not supported by the public coefficient snapshot inspected for this version.
4. **“Outbound links reduce reach by 50%–90%.”** No reliable public evidence reviewed establishes a universal penalty of this size for every root post containing a URL.
5. **“The first 5%–10% of followers form a 30-minute test cohort.”** This is not a documented universal distribution rule in the sources reviewed.
6. **“Topic authority fractures if a founder posts outside three topics.”** Topic consistency is a sensible brand and audience strategy, but the exact penalty and “three-pillar lock” were not established.
7. **“Verified accounts receive a 4x in-network and 2x out-of-network ranking multiplier.”** Do not assume a universal ranking multiplier from verification status without current, direct evidence.
8. **“An AI-slop classifier suppresses generic AI posts by 80%.”** The public repository includes spam and content-understanding systems, but the specific detection claim and percentage were not established.

Additional folklore that must not be presented as fact without current, direct evidence:

9. **“Posting more than N times per day triggers a penalty.”** Author-diversity decay is documented as a mechanism, but no universal daily limit is established. Cadence is an editorial decision (Section 8.6).
10. **“Hashtags reduce reach” / “hashtags increase reach.”** Neither is established. Section 2.5 treats hashtags as a contextual choice.
11. **“Threads always outperform single posts” (or the reverse).** Format performance is account- and topic-specific and must be measured (Section 9).
12. **“Replying to your own post within N minutes unlocks distribution.”** Section 8.1 treats self-replies as a readability choice only.
13. **“Deleting and reposting resets a post's chances.”** There is no public support for this, and it risks duplicate-content and spam signals. See Section 14 for the correction protocol.
14. **“Editing a post inside a short window is penalized (or rewarded).”** Edit behavior and eligibility are product-surface details that change; check current X documentation before relying on any edit-window rule.

The revised blueprint retains the useful strategic implications behind these ideas—quality, topical coherence, real discussion, trustworthy links and account authenticity—without presenting speculation as platform fact.

---

## 2. Structural Anatomy of a High-Quality X Post

X content should be designed for fast scanning, but “fast” does not mean shallow. The first line earns attention; the rest of the post must justify it.

### 2.1 The Hook: Specific, Honest and Relevant

A hook is strongly recommended for most posts, but it is not a mandatory formula. Some posts are naturally complete in one sentence; a technical explanation may need a direct descriptive opening rather than an artificial curiosity gap.

**Practical scroll-stop test:** can the intended reader understand why the post is relevant before deciding to continue?

A strong opening commonly does one of the following:

- **Names a concrete problem:** “Our onboarding did not fail because the UI was confusing.”
- **Introduces a surprising but verifiable result:** “The slowest part of our RAG pipeline was not retrieval.”
- **Challenges a common assumption with a reason:** “For our workload, a separate queue cluster was not worth the operational cost yet.”
- **Starts a story at the moment of tension:** “A customer found the bug before our monitoring did.”
- **Promises a useful mechanism:** “Here is the retry strategy that stopped duplicate invoice events.”
- **Makes a precise comparison:** “We replaced three manual handoffs with one audited workflow.”

Avoid opening lines that rely on hype, vague urgency or empty declarations:

- “The future is here.”
- “This will change everything.”
- “Nobody is talking about this.”
- “The secret to success is…”
- “🚀 10 insane hacks you need to know.”
- “A thread 🧵” as a substitute for a real hook.

**Character guidance:** a concise first line—often under roughly 65 characters—is a useful drafting constraint, not an X ranking requirement. Break it when clarity requires more words. Do not sacrifice meaning to hit an arbitrary character count.

### 2.2 Three Useful Body Modes

#### Mode 1: The Short “Knife” Post

- **Typical length:** approximately 100–200 characters, but no fixed range is mandatory.
- **Structure:** a clear observation followed by a sharper explanation or consequence.
- **Best for:** a concise opinion, a clean distinction, a lesson learned or a memorable decision rule.
- **Avoid:** reducing a nuanced engineering decision to an absolute claim merely to sound controversial.

Example structure:

```text
In the early-stage SaaS products I have worked on, the bottleneck was rarely scale.

It was a workflow problem hidden behind infrastructure work.
```

*Publish only if this reflects the founder's real experience. The first-person scope (“in the products I have worked on”) is what keeps an opinion honest; remove it only if the founder can support the broader claim.*

#### Mode 2: The Compressed Evidence / Telemetry Post

- **Typical length:** approximately 180–260 characters when the evidence fits; longer copy may be justified if the account supports it.
- **Structure:** action or experiment, measured result, relevant context, practical lesson.
- **Best for:** shipping updates, performance changes, cost reductions, experiments and operational lessons.
- **Requirement:** state the measurement window, comparison baseline and important caveats when they materially affect interpretation.

Example structure:

```text
We moved one read-heavy endpoint behind a cache after measuring its query pattern:

→ P95 latency: [verified before] → [verified after]
→ Cache hit rate: [measured rate]
→ Trade-off: [actual invalidation or freshness cost]

Measure the workload before adding infrastructure.
```

#### Mode 3: The Technical Thread

- **Typical length:** 4–8 posts as a practical starting range. Use fewer or more when the subject requires it.
- **Structure:** one promise, a sequence of mechanisms, a worked example, a limitation and a useful conclusion.
- **Best for:** architecture walkthroughs, implementation guides, debugging stories, decision frameworks and detailed founder lessons.
- **Rule:** every post should add a new piece of information. Do not split a short paragraph into a thread merely to increase post count.

**Standalone value principle:** each thread post should be understandable enough to reward a reader who encounters it out of sequence, but it does not need a repeated headline on every post. Repetitive mini-hooks make a thread feel templated and waste characters.

### 2.3 A Strong Technical Thread Blueprint

| Post | Purpose | Required content |
| :--- | :--- | :--- |
| 1 | Promise and context | The specific problem, result or question the thread will resolve. Avoid unsupported “90% of teams” claims. |
| 2 | Why it matters | The failure mode, cost, user pain or engineering trade-off. |
| 3 | Mechanism one | The first implementation detail, decision or step. |
| 4 | Mechanism two | The next layer, edge case, data flow or alternative. |
| 5 | Evidence or visual | A real screenshot, diagram, trace, schema or clearly labeled example. |
| 6 | Limitations | What the solution does not solve, when it is not appropriate or what changed after implementation. |
| 7 | Summary | A decision rule, short checklist or practical takeaway. |
| 8 | Optional next step | A relevant question, source link, product context or invitation to discuss. |

The structure is flexible. A five-post thread may be stronger than an eight-post thread when the subject is simple. Never add filler to satisfy a fixed count.

### 2.4 CTA Strategy: Use a CTA Only When It Helps the Reader

There is no reliable universal ratio requiring 40% zero-CTA posts, 30% question posts and 30% bookmark posts. VoiceSpread should choose a CTA based on the content's objective.

| CTA mode | When to use it | Example |
| :--- | :--- | :--- |
| **No CTA** | The post already lands on a complete insight, lesson or conclusion. | “The cheapest reliable architecture is the one you can explain and operate.” |
| **Specific reply prompt** | A genuine decision, trade-off or experience question follows from the post. | “For this workload, would you keep retries in Postgres or move them to a dedicated queue? What volume changes your answer?” |
| **Save / reference prompt** | The post contains a reusable checklist, configuration, schema or procedure. | “Save the checklist if you are reviewing your event pipeline this week.” |
| **Follow prompt** | The account has a clear recurring promise and the post demonstrates it. | “I share the implementation notes behind small, production-focused AI systems here.” |
| **Product / link CTA** | The product or resource is directly relevant to the content and the destination is useful. | “The public implementation notes are here: [link].” |

Do not end every post with a question. Do not ask generic “Thoughts?”, “Agree?” or “Comment YES” questions simply to manufacture engagement. A specific question is useful because it helps readers contribute experience or make a decision, not because it is believed to trigger a secret author-reply multiplier.

### 2.5 Hashtags, Mentions and Keywords

**Default:** use no hashtag unless one has a clear contextual purpose. X can understand the post's text, entities and context without a string of generic tags. Hashtags are not a substitute for clear writing or audience relevance.

- Avoid piles such as `#AI #SaaS #Startup #Tech #Growth` at the end of every post.
- A relevant event hashtag or community tag may be useful when people are actively using it for that topic.
- Do not strip required disclosure tags. X's paid-partnership guidance requires `#ad` for certain compensated third-party organic promotions; compliance takes priority over a zero-hashtag style preference.
- Mention a tool, company or person only when the reference is relevant and accurate. Do not tag accounts merely to borrow their audience.
- Use natural topic terms in the actual sentence: “vector search”, “Postgres queue”, “RAG evaluation”, “AI support workflow” or the exact subject discussed. Do not keyword-stuff.

**VoiceSpread implementation rule:** the writer may suggest removing unnecessary hashtags, but it must not deterministically erase every `#tag`. It must preserve compliance disclosures and user-requested tags, and ask for review when their purpose is unclear.

---

## 3. The 10 X Content Archetypes for Technical Founders and B2B Companies

VoiceSpread should classify the source material before writing. The archetype is a writing aid, not a mandatory content quota. Some source material may fit more than one archetype; choose the version that best preserves the story and reader value.

### 3.0 Archetype Names: Prose-to-Code Mapping

Some archetypes carry a descriptive name in this document and a shorter identifier in code. Use this table so prompts, analytics dashboards and the swipe library never drift apart.

| # | Name used in this document | Enum in `x-swipe-library.ts` | Default risk level | Typical format |
| :-: | :--- | :--- | :---: | :--- |
| 1 | Contrarian “Knife” | `CONTRARIAN_KNIFE` | Medium | `SINGLE_SHORT` |
| 2 | Receipts & Telemetry Drop | `TELEMETRY_DROP` | High | `SINGLE_WITH_IMAGE` |
| 3 | Old Way vs. New Way | `OLD_VS_NEW` | Medium | `TWO_IMAGE_COMPARISON` |
| 4 | Technical Teardown Thread | `TEARDOWN_THREAD` | Medium | `THREAD` |
| 5 | “Purple Cow” Experiment | `PURPLE_COW` | High | `SINGLE_WITH_IMAGE` |
| 6 | In-the-Trenches Founder Scar | `FOUNDER_SCAR` | High | `SINGLE_STANDARD` |
| 7 | Diagnostic Trade-Off / Reply Prompt | `REPLY_MAGNET` | Low | `SINGLE_STANDARD` |
| 8 | Build-in-Public Changelog | `BUILD_IN_PUBLIC` | Medium | `SINGLE_WITH_IMAGE` |
| 9 | Unfiltered Buyer Quote / Customer Insight | `BUYER_QUOTE` | High | `SINGLE_WITH_IMAGE` |
| 10 | “Steal Our Stack” / Unit Economics | `STACK_MARGINS` | High | `SINGLE_WITH_IMAGE` |

**Risk level** drives review depth: *High* archetypes contain measurements, customer material, financial figures or admissions of failure, so they always require the full claim ledger and explicit founder approval. The name `REPLY_MAGNET` is a legacy identifier; the editorial intent is a genuine diagnostic question, not engagement bait.

### 3.0.1 Source Signal → Archetype Decision Table

| If the source memo mainly contains… | Prefer | Avoid |
| :--- | :--- | :--- |
| A defensible opinion with a reason | Contrarian Knife | Dressing an opinion in invented statistics |
| Measured before/after numbers | Telemetry Drop | Rounding or “improving” numbers |
| A comparison of two workflows | Old vs. New | Straw-manning the old method |
| A multi-step system explanation | Teardown Thread | Splitting one idea into filler posts |
| An unusual experiment with a result | Purple Cow | Presenting a single run as a playbook |
| A failure and its root cause | Founder Scar | Dramatizing or assigning blame |
| An unresolved design decision | Reply Prompt | A generic “thoughts?” question |
| A shipped change plus the feedback behind it | Build-in-Public | Showing mock-ups as shipped features |
| A customer statement with permission | Buyer Quote | Unapproved or paraphrased-as-exact quotes |
| Real cost and tooling data | Stack / Unit Economics | Omitting labor, support or retry costs |

### Archetype 1: The Contrarian “Knife”

- **Goal:** communicate a strong, defensible point of view and invite thoughtful disagreement.
- **Format:** one short post, usually text-only.
- **Length:** commonly 100–200 characters; clarity takes priority.
- **Formula:** challenge a common habit → explain the real bottleneck or better decision.
- **Evidence requirement:** if the take includes a threshold, market statistic or technical limit, verify it or label it as opinion.

**Illustrative example — do not publish as a claim about a real company without substantiation:**

```text
In the AI products I have shipped so far, the bottleneck was rarely another infrastructure layer.

It was one reliable workflow a customer would pay to use.
```

**Quality check:** is the opinion genuinely useful, or is it merely phrased aggressively?

**Qualifier ladder (choose the strongest wording the evidence supports):**

| Evidence behind the statement | Appropriate wording |
| :--- | :--- |
| Measured, reproducible result | “We measured…”, “In our benchmark of [workload]…” |
| Repeated direct experience | “In the [N] products I have built…”, “Every time we…” |
| Single experience | “In our case…”, “When we tried this…” |
| Informed hunch | “I suspect…”, “My working theory is…” |
| No supporting experience | Do not publish as the founder's claim |

Universal quantifiers (“most teams”, “nobody”, “always”) are only allowed when the source ledger contains evidence for the population claimed.

### Archetype 2: The “Receipts & Telemetry” Drop

- **Goal:** demonstrate execution through specific, verifiable evidence.
- **Format:** compact post, optionally paired with a metric card, screenshot or terminal image.
- **Length:** commonly 180–260 characters before optional context.
- **Formula:** what changed + measurement window + before/after metrics + caveat or lesson.
- **Evidence requirement:** retain source metrics, dates, environment, units and calculation method.

**Illustrative template:**

```text
We changed [specific component] after measuring [specific bottleneck]:

→ [Metric]: [verified baseline] → [verified result]
→ [Metric]: [verified baseline] → [verified result]
→ Trade-off: [actual cost or limitation]

The useful win was [specific lesson], not the headline percentage.
```

**Quality check:** are the numbers from a real test, and can the founder explain how they were measured?

### Archetype 3: The “Old Way vs. New Way” Comparison

- **Goal:** make a meaningful workflow or architecture shift easy to understand.
- **Format:** short comparison post, two-panel visual or small table.
- **Formula:** old approach and its trade-off → new approach and its trade-off → conditions where each makes sense.
- **Requirement:** avoid caricaturing the old method. A fair comparison builds credibility.

**Illustrative example:**

```text
A manual support workflow:
• Copy the ticket into a separate tool
• Search docs by hand
• Re-type the same answer

A better-assisted workflow:
• Retrieve the relevant source
• Draft with citations
• Let a human approve the response

Automation should remove repetition, not remove accountability.
```

**Quality check:** is the “new way” actually better for the stated use case, or does it simply move the complexity elsewhere?

### Archetype 4: The Technical Teardown Thread

- **Goal:** teach a reader how a system, workflow or engineering decision works.
- **Format:** usually 4–8 connected posts, with an optional diagram.
- **Formula:** problem → failure mode → architecture or steps → trade-offs → evidence → reusable rule.
- **Requirement:** explain why each decision was made, not only which tools were used.

**Opening template:**

```text
We simplified [specific workflow] by changing [specific design decision].

The important decision was not the tool choice. It was how we handled [failure mode / constraint].

Here is the flow, including the trade-offs:
```

**Quality check:** can an engineer follow the sequence and understand the assumptions, limits and failure handling?

### Archetype 5: The “Purple Cow” Experiment

- **Goal:** share a surprising experiment and the learning it produced.
- **Format:** one post, a short sequence or a thread.
- **Formula:** unconventional change → hypothesis → measurement window → observed result → interpretation and limitations.
- **Requirement:** show failed or mixed results when they are material. Do not rewrite an experiment as a guaranteed playbook.

**Illustrative template:**

```text
We tested [unusual change] for [actual duration].

The prediction was [hypothesis].
The observed result was [measured result].
The unexpected cost was [trade-off].

The lesson: [what the evidence supports — not a universal rule].
```

**Quality check:** is the surprising action real, and is the conclusion proportionate to the sample size?

### Archetype 6: The In-the-Trenches Founder Scar

- **Goal:** build trust with an honest, accountable story.
- **Format:** one narrative post or a short post with a follow-up explanation.
- **Formula:** moment of failure → actual root cause → impact → corrective action → permanent lesson.
- **Requirement:** protect customer identity, confidential data, security details and commercial terms. Anonymize with care and never manufacture a loss for drama.

**Illustrative template:**

```text
We missed [real customer or operational expectation] because [specific failure].

The root cause was not [obvious explanation]. It was [actual cause].

We changed [process / monitoring / ownership] so the same failure is easier to catch.

The boring operational work is part of the product.
```

**Quality check:** does the story accept responsibility and explain a real lesson rather than blaming a customer or teammate?

### Archetype 7: The Diagnostic Trade-Off / Reply Prompt

- **Goal:** invite experienced readers to contribute a real implementation choice.
- **Format:** one post with a specific question; sometimes a poll when the choices are genuinely discrete.
- **Formula:** context and constraint → the two or more viable options → the precise question that would change the decision.
- **Requirement:** do not frame a context-dependent trade-off as a universal rule.

**Illustrative example:**

```text
For a low-volume background-job system, I would start with Postgres if the operational needs are modest.

What workload or failure requirement makes you introduce a dedicated queue in your stack?
```

**Quality check:** would a knowledgeable reader have a reason to answer beyond choosing a side?

### Archetype 8: The Build-in-Public Changelog / Shipping Update

- **Goal:** demonstrate product progress and show that feedback changes the roadmap.
- **Format:** short update, changelog card, screenshot or mini-thread.
- **Formula:** what shipped or changed → why it mattered → what user feedback triggered it → what remains unfinished.
- **Requirement:** describe only shipped functionality as shipped. Separate released features from prototypes, planned features and experiments.

**Illustrative template:**

```text
This week we changed three parts of [product/workflow]:

→ [Specific UX or reliability improvement]
→ [Specific feature or bug fix]
→ [Specific performance or operational improvement]

The change came from [real user feedback / observed issue].

Next: [honest next step, if public].
```

**Quality check:** can a reader distinguish a working feature from a mock-up or roadmap promise?

### Archetype 9: The Unfiltered Buyer Quote / Customer Insight

- **Goal:** share a real customer insight that helps the market understand a problem.
- **Format:** quote card, short post or thread with context.
- **Formula:** permission-safe quote or carefully paraphrased insight → context → what it reveals about the problem → product or market implication.
- **Requirement:** secure permission before publishing an identifiable quote. Do not invent customer dialogue, credentials, company stage or job title. If the quote is anonymized, ensure the remaining details cannot identify the customer unintentionally.

**Illustrative template:**

```text
A customer described the problem this way: “[approved exact quote].”

The important detail was [context and operational pain].

That changed how we think about [product decision / workflow].
```

**Quality check:** is the quote exact and approved, or is this clearly labeled as a paraphrase of a broader insight?

### Archetype 10: The “Steal Our Stack” / Unit Economics Breakdown

- **Goal:** provide a practical stack, cost breakdown or operating model readers can evaluate.
- **Format:** text post, architecture card or thread.
- **Formula:** workload and assumptions → tools and roles → actual costs → scale caveat → decision rule.
- **Requirement:** include the billing period, usage assumptions, region and omitted costs when they materially affect the total. Distinguish infrastructure spend from total cost of service and gross margin.

**Illustrative template:**

```text
A small production setup for [specific workload]:

• API: [tool + actual monthly cost]
• Database: [tool + actual monthly cost]
• Model: [model + measured usage cost]
• Observability: [tool + actual monthly cost]

Assumptions: [volume, region, retention, request size].

The right stack is the least complex one that meets the workload and reliability needs.
```

**Quality check:** do the listed costs add up, and are hidden operating costs acknowledged?

---

## 4. Founder Handle vs. Company Handle Routing Matrix

VoiceSpread can support a founder account and a company account. The two accounts should have different editorial roles, not simply different names attached to the same automated copy. Do not duplicate the exact same post across both handles as a growth tactic.

| Attribute | Founder Handle (`@founder_handle`) | Company Handle (`@voicespread`) |
| :--- | :--- | :--- |
| Primary role | Point of view, expertise, decisions, lessons and relationship building. | Product updates, customer-approved proof, documentation and clear product context. |
| Strong archetypes | Contrarian Knife, Telemetry Drop, Technical Teardown, Founder Scar, Diagnostic Trade-Off. | Build-in-Public Changelog, Old vs. New, Product Workflow, Stack / Architecture Breakdown, Customer Insight. |
| Pronouns and tone | First person: “I” for personal experience; “we” when describing the team or company. | Product-first, specific and helpful; use “we” only when the company genuinely did the work. |
| Content evidence | Founder experience, technical reasoning, personal decisions and lessons. | Verified product behavior, release notes, approved customer evidence and documentation. |
| Primary CTA | Relevant conversation, profile follow, practical resource or product context when appropriate. | Documentation, trial, demo, feedback channel or release details when useful. |
| What to avoid | Turning every post into a sales pitch or presenting company claims as personal experience. | Fake personality, empty corporate adjectives, unsupported superiority claims and recycled founder posts. |

### 4.1 The Founder + Brand Relay Protocol

A relay is useful when the two accounts add distinct value. It is not a guaranteed “cross-boost” mechanism.

**Recommended sequence:**

1. The founder publishes a technical explanation or a lesson from the work.
2. The company account publishes a separate product card, release note or documentation resource that adds concrete context.
3. The founder may quote or reply to the company post with a genuine explanation of the decision behind it.
4. The company account can respond with implementation details, a demo or a support resource.
5. Both accounts avoid copying identical wording, coordinated empty engagement or repetitive self-promotion.

There is no mandatory five-minute relay interval. Choose timing based on audience activity, editorial flow and whether the second post adds something new. Do not assume that tagging the company account automatically transfers reach.

### 4.2 Voice Separation, Affiliation and Disclosure Rules

- **First-person integrity:** “I” statements on the founder account must describe the founder's actual experience. Never move a team member's experience onto the founder to make a story tighter.
- **Company claims need company evidence:** a product capability, benchmark or customer outcome on the company handle must trace to release notes, a test log or an approved customer record—not to a founder's offhand memo.
- **Employees and affiliates:** if team members, investors or partners amplify a post, they should disclose their relationship where it is not obvious. VoiceSpread must not generate or schedule coordinated amplification copy for other people's accounts.
- **Paid and affiliate content:** any sponsored, affiliate or compensated mention carries the disclosure required by platform and local advertising rules. The disclosure is preserved by the writer, the critic and the publisher.
- **Handle checks before publishing:** the approval card displays the account handle, its role (founder / company) and the voice profile being applied. A mismatch (company-style copy queued for the founder handle, or the reverse) blocks publishing until acknowledged.
- **Cross-account duplication guard:** the system compares drafts queued for the two accounts and flags near-duplicate text before either is approved.
- **Competitor mentions:** name a competitor only when the statement is factual, current and verifiable; link the source where possible. Avoid disparagement and unsupported superiority claims.

---

## 5. X Visual & Media Engineering Guidelines

Visuals should make information easier to understand, not decorate a weak post. X's media rendering can vary by device, client, number of attachments and product updates. Use the composer preview and a real-device check before treating a layout as final.

### 5.1 Aspect Ratios and Canvas Sizes

X's Help Center states that a single photo using standard aspect ratios between **2:1 and 3:4** can display in full. That range includes landscape, square and moderately portrait compositions. This is more accurate than claiming that all vertical images are automatically cropped in the timeline.

Recommended Satori export presets:

| Asset type | Suggested canvas | Use case |
| :--- | :--- | :--- |
| Landscape diagram / metric card | `1200 × 675` (16:9) | Architecture, system flow, release snapshot and broad technical comparison. |
| Square card | `1200 × 1200` (1:1) | Compact checklists, product screenshots and single-idea visuals. |
| Portrait card | `1080 × 1350` (4:5) | Step-by-step visual explanation when readable at mobile size. |
| Wide header / cover | `1500 × 500` (3:1) | Profile and campaign design where supported; not a default post canvas. |

These are production presets, not guaranteed ranking formats. A good 4:5 image is not inherently inferior to a 16:9 image. Select the aspect ratio that fits the content and check the actual preview.

**About the Satori renderer:** [Satori](https://github.com/vercel/satori) converts JSX/HTML-like markup into SVG, which is then rasterized to PNG for upload. It supports only a subset of CSS (flexbox layout; no CSS grid), so card templates must be designed within that subset. Fonts must be supplied explicitly as binary data—Satori does not load system fonts—so bundle the exact font files used and test with the real glyphs (code ligatures, symbols, non-Latin text). Re-verify supported properties against the current Satori documentation before changing templates.

**Export checklist for every generated image:**

- Export at the stated canvas size, and at 2× pixel density where the pipeline supports it, then confirm the uploaded file stays within X's current size limits.
- Use PNG for diagrams, text and code; avoid heavy JPEG compression on small text.
- Run a contrast check (aim for WCAG AA contrast, 4.5:1 for body text) and view the image at roughly phone-width before approval.
- Keep a safe margin around all text so that rounded corners and platform overlays do not clip it.
- Store the structured input data (the JSON that produced the card) next to the PNG so the image can be regenerated and audited.

### 5.2 Typography and Mobile Legibility

- Put the central claim or diagram title near the top and make the hierarchy obvious.
- Use a restrained type scale; do not squeeze a 20-step process into a single image.
- Keep critical text away from edges and likely UI overlays.
- Use high contrast and sufficient line spacing.
- Make code screenshots large enough to read without zooming; crop irrelevant editor chrome.
- Include units, axes, timeframe and data source on metric charts.
- Use consistent colors for the same meaning across cards, but do not rely on color alone to convey status.
- Add meaningful alt text where the publishing workflow supports it.
- Do not put essential information only in an image when the accompanying post could state it clearly.

### 5.3 Multi-Image Posts

X supports attaching multiple images to a post, and its composer allows selected images to be reordered. The exact presentation can vary with the number of images, screen size and client. Do not claim that a two-image upload always renders as a fixed side-by-side comparison or guarantees a dwell-time multiplier.

Use two images when the comparison is genuinely visual:

- Image 1: the old or problematic workflow.
- Image 2: the improved workflow or result.

The post copy must still explain the comparison. Never depend on a swipe interaction as the only way the reader can understand the point.

### 5.4 Diagrams, Screenshots and PDF-Like Content

Do not rely on a PDF carousel experience unless the current X composer explicitly supports the exact document flow required by the account. For sequential educational content, export each slide as an image and attach it to the appropriate post or thread entry. For a long technical explanation, a thread with one clear diagram is usually easier to read and maintain than a dense document screenshot.

Recommended thread media placement:

- **Opening post:** a clean hero diagram or result card when it materially helps the hook.
- **Middle post:** a schema, system flow or evidence screenshot at the point where it explains the mechanism.
- **Final post:** an optional checklist or summary card if it helps readers refer back to the explanation.

### 5.5 Video and Product Demos

Short native video can be useful for visible product behavior, but do not make “under 45 seconds” or perfect looping a universal requirement. The right duration is the shortest clip that demonstrates the point without skipping essential context.

- Show the outcome early; do not spend the first several seconds on a logo animation.
- Use readable captions for silent viewing.
- Keep cursor movement deliberate and avoid unnecessary screen recording noise.
- Show a real workflow, not a staged interface that does not exist in the product.
- Add narration or post copy to explain what the demo proves.
- Check playback, crop, audio and thumbnail on mobile before publishing.

### 5.6 Alt Text Guidance & Technical Constraints

Alt text is both an accessibility requirement and a quality signal: it forces the system to state what the image proves.

- **Hard Character Limit:** X's media metadata endpoint enforces a strict ceiling of **1,000 characters** for `alt_text.text`. VoiceSpread rejects any generated alt text exceeding 950 characters before calling the API.
- Describe the **meaning**, not just the appearance: “Bar chart comparing P95 latency before and after the change: 214ms versus 18ms”, not “a chart”.
- For diagrams, give the reading order: “Flow diagram: request enters the API, passes the cache check, then falls through to the database on a miss.”
- For code screenshots, include the key lines or summarize the purpose; if the code is essential, put it in the post text as well.
- Keep it concise (typically one to two sentences) and avoid starting with “Image of”.
- Never put a claim in alt text that is absent from the visible image and post (hidden claims are a trust and compliance risk).

### 5.7 Chart and Metric-Card Integrity

- Bar charts start at zero unless there is a stated and visible reason; truncated axes must be labeled as such.
- Always show units, the percentile or aggregation (mean, median, P95), the measurement window and the data source.
- Do not smooth, round or reorder data to improve the appearance of a result; rounding must be disclosed when material.
- Show the sample size or request volume when the result could be sensitive to it.
- Use colorblind-safe palettes and differentiate series with labels or patterns, not color alone.
- Redact customer names, IDs, hostnames, API keys and internal URLs from every screenshot before it reaches the approval card. Run an automated secret scan on text extracted from images where possible.
- If a chart summarizes a calculation, keep the calculation (inputs and formula) in the claim ledger.

---

## 6. Founder Voice Memo → Publish-Ready X Content Pipeline

The input may be a 60-second voice memo, a longer founder recording, a changelog, a customer call note or a technical work log. VoiceSpread should treat the source as evidence and raw material—not as permission to invent a more exciting story.

### Step 1: Capture and Transcribe

- Preserve the original audio or source text.
- Generate a transcript with punctuation and paragraph boundaries.
- Retain exact names, tool versions, metrics, prices, dates, units and technical terms.
- Mark low-confidence transcription segments for review rather than silently guessing.
- Keep a timestamp or source-span reference for every important claim where possible.
- **Consent and privacy:** confirm that every voice in the recording has agreed to its use. If a customer, employee or partner is speaking, treat their words as third-party material that needs permission before publication. Applicable recording-consent rules vary by jurisdiction; the product should ask the founder to confirm consent rather than assume it.
- **Redact at ingestion:** detect and mask secrets, tokens, personal data, internal hostnames and customer identifiers in the transcript before the content reaches any downstream agent or log.
- **Retention:** define how long raw audio and transcripts are kept, who can access them, and how the founder can delete them. Prefer keeping source spans and the ledger over keeping raw audio indefinitely.

### Step 2: Build a Source-Fact Ledger

Extract each candidate claim into a ledger before drafting.

| Field | Example | Purpose |
| :--- | :--- | :--- |
| Claim | “We reduced P95 latency from X to Y.” | The exact statement being considered. |
| Claim type | Measurement / anecdote / opinion / hypothesis / roadmap / customer_quote / cost | Prevents an opinion from becoming a fact. |
| Source | Benchmark log, founder transcript, approved customer note | Establishes provenance. |
| Scope | Endpoint, users, environment, date range | Preserves context. |
| Confidence | Verified / needs confirmation / unsupported | Controls whether it can be published. |
| Allowed wording | Exact phrasing approved for publication | Prevents overstatement. |
| Sensitivity | Public / internal / confidential / personal data | Protects privacy and company information. |

**Hard stop:** if the copy depends on an unsupported number, quote, customer identity, product capability or business outcome, the system must ask for verification or remove the claim. It must not fill the gap with a plausible-sounding value.

### Step 3: Identify the Audience and Content Pillar

Choose one primary audience segment and one main pillar for each draft. A founder can maintain three to five durable pillars without banning adjacent topics.

Example technical founder pillars:

1. **Production AI engineering:** RAG, evaluation, model selection, observability, latency, reliability, privacy and cost.
2. **Building a SaaS business:** customer discovery, product decisions, onboarding, pricing, distribution and retention.
3. **Engineering execution:** backend architecture, automation, databases, queues, developer workflow and trade-offs.
4. **Founder lessons:** failures, decision-making, team process and personal operating lessons.

A post can cross pillars when the connection is genuine. Consistency is an editorial and audience-building practice, not a claim that an account loses a fixed percentage of algorithmic authority after posting about an adjacent topic.

### Step 4: Extract the One-Sentence Core Insight

Before generating the post, write one sentence that captures the actual point:

- What happened?
- Why does it matter?
- What should the reader understand or do differently?

If the core insight cannot be stated clearly, the source may need more context before it becomes a post.

### Step 5: Select the Archetype and Format

Choose one primary archetype from Section 3 and a format that fits the source. Do not automatically turn every memo into a thread. Generate at least one alternative angle only when it would produce a meaningfully different reader benefit.

### Step 6: Draft in the Founder’s Voice

The writer should learn and preserve:

- First-person vs. company voice.
- Sentence length and pacing.
- Technical vocabulary and preferred terminology.
- Humor, directness and degree of informality.
- Level of certainty and willingness to state limitations.
- Phrases the founder naturally uses and phrases they dislike.

Do not manufacture typos, slang, outrage or artificial imperfections to “sound human.” Authentic voice comes from real viewpoints and details, not cosmetic errors.

### Step 7: Compress Without Removing Meaning

Remove filler, not nuance. Preserve the constraints that make an engineering or business claim true. When the copy is too long, shorten the setup, remove duplicated explanations or split a complex idea into a thread. Do not delete a material caveat merely to hit a target character count.

### Step 8: Add Evidence and Context

For every measurement, check:

- Before and after values.
- Units and percentile (P50, P95, P99, throughput, cost per request, etc.).
- Measurement window and workload.
- Environment and relevant hardware/model versions.
- Whether the improvement is statistically or operationally meaningful.
- Trade-offs, regression risks and omitted costs.

For customer claims, check approval, anonymity and the exact quote. For external facts, attach a source or keep the wording appropriately qualified.

### Step 9: Select the CTA

Choose no CTA, a specific reply prompt, a save prompt, a follow prompt or a product/resource link based on the post's reader value. Do not append a question merely because the drafting template includes one.

### Step 10: Run the Brutal Critic

Run the scoring rubric in Section 10. An automated score is a drafting aid, not a guarantee of reach. A high score cannot override a source-integrity failure.

### Step 11: Human Review and Approval

Show the founder:

- The final post or each thread entry.
- The source facts used.
- Any claims marked “needs confirmation.”
- The CTA and intended audience.
- Attached visual preview and alt text, where available.
- Any privacy, legal or confidentiality warning.

The founder must be able to edit the copy and approve, reject or request a rewrite. No high-risk claim should be automatically published just because it passed a style score.

### Step 12: Publish and Learn

Publish only after approval. Record the post ID, time, format, archetype, content pillar, link tags and source-memo reference. Capture metrics at consistent intervals and feed the learning back into the writer without turning one post's performance into a universal rule.

### 6.1 Worked Example: From Memo to Approval Card (Fictional Training Case)

This example demonstrates **process**, not results. The numbers and details below are fictional and exist only to show how the system behaves; none may be reused as a claim.

**Founder memo (excerpt, fictional):** “So this week the queue thing finally got sorted. Retries were hammering the database, latency dropped a lot after we added backoff, and I think this could save small teams real money. Anyway, one customer was unhappy about duplicate invoices before the fix.”

**Step 2 — Source-fact ledger produced by the system:**

| Claim | Type | Status | Reason |
| :--- | :--- | :--- | :--- |
| Retries were hammering the database | Anecdote (cause) | NEEDS_CONFIRMATION | Plausible, but no log or metric is attached. |
| Adding backoff reduced latency | Measurement | UNSUPPORTED | “A lot” is not a measurement; no before/after values, percentile or window supplied. |
| This could save small teams real money | Hypothesis | UNSUPPORTED | Speculation; no cost data. May only appear as opinion, if at all. |
| A customer saw duplicate invoices before the fix | Anecdote (customer) | NEEDS_CONFIRMATION | Customer is identifiable by context; permission and anonymization unconfirmed. |

**Step 3–5 — Decisions:** audience = backend engineers at small SaaS companies; pillar = engineering execution; archetype candidates = Teardown Thread or Founder Scar; the missing measurements make a Telemetry Drop **ineligible** for now.

**What the system must NOT do:** write “latency dropped 62%”, invent a dollar saving, or turn the customer anecdote into “a customer churned”.

**What the system should do:**

1. Ask the founder targeted questions: *“What were P95 latency before and after, over what window and workload? Do you have logs showing the retry pattern? Is it acceptable to describe the duplicate-invoice incident without identifying the customer?”*
2. Execute **Dual-Track Fallback Drafting** (Section 6.3): generate Track A (Evidence-Pending Draft containing `[NEEDS: verified P95 before/after]`) and Track B (Ready-to-Publish Qualitative Mechanism Draft) simultaneously.
3. Show the approval card with the options clearly distinguished.

### 6.2 Ledger Status Rules

| Status | Meaning | Allowed in published copy? |
| :--- | :--- | :--- |
| `VERIFIED` | Backed by a source the founder can show (log, dashboard, release note, approved quote). | Yes, using the allowed wording only. |
| `NEEDS_CONFIRMATION` | Plausible but not yet evidenced or approved. | No, unless the founder confirms in this review session. |
| `UNSUPPORTED` | No source or contradicted by a source. | Never; remove or reframe as clearly labeled opinion only if it genuinely is one. |
| `OPINION` (claim type, not status) | A stated view of the founder. | Yes, with qualifier-ladder wording; never as a measured fact. |

### 6.3 Dual-Track Fallback Drafting (Preventing Approval Bottlenecks on Casual Voice Memos)

Founders frequently record voice notes while walking, commuting, or immediately after a customer call. In these moments, they often speak in qualitative shorthand (*"latency dropped massively"* or *"a bunch of users hit that bug"*) without having their observability dashboard open in front of them.

If VoiceSpread strictly locks the **Approve** button and forces the founder to go look up exact database numbers before they can publish anything, drafts will stall in `PENDING_APPROVAL`. Conversely, if VoiceSpread invents a number to unblock the post, it violates Rule 1 (**Truth before virality**).

To preserve both **zero-friction mobile publishing** and **100% factual integrity**, the Writer Agent must generate two selectable tracks whenever a source memo contains an `UNSUPPORTED` or `NEEDS_CONFIRMATION` quantitative claim:

1. **Track A — The Evidence-Pending Draft (`status: NEEDS_METRIC_INPUT`):**
   - Uses the exact telemetry or experiment archetype (e.g., `TELEMETRY_DROP`) with visible, publisher-blocked tokens such as `[NEEDS: verified P95 before → after]`.
   - In Telegram, the card provides a 1-tap **`[🎙️ Reply with Exact Numbers]`** prompt. If the founder replies with a 4-second voice or text message (*"It went from 240ms to 19ms over 48 hours"*), VoiceSpread updates the ledger to `VERIFIED`, fills the slot, and unlocks **Approve**.
2. **Track B — The Instant-Publish Qualitative Mechanism Draft (`status: READY_TO_APPROVE`):**
   - Automatically reframes the exact same founder insight around the **engineering mechanism, failure mode, or architectural decision** (`CONTRARIAN_KNIFE`, `OLD_VS_NEW`, or `TEARDOWN_THREAD`) using the Qualifier Ladder (*"When we added exponential backoff with jitter to our retry worker, database load stabilized immediately because..."*).
   - Contains **zero unverified numbers** and **zero placeholders**, allowing the founder to click **`[✅ Approve Track B Immediately]`** in one thumb tap while walking.

---

## 7. Production Swipe Library for `lib/constants/x-swipe-library.ts`

The swipe library should provide structures and constraints, not pre-written claims. The writer must fill placeholders from the source ledger and reject any template whose implied story does not match the founder's actual experience.

The TypeScript definitions below provide complete risk-level categorizations, required claim types, and soft post ceilings across all 10 archetypes.

```typescript
// lib/constants/x-swipe-library.ts

export type XArchetype =
  | "CONTRARIAN_KNIFE"
  | "TELEMETRY_DROP"
  | "OLD_VS_NEW"
  | "TEARDOWN_THREAD"
  | "PURPLE_COW"
  | "FOUNDER_SCAR"
  | "REPLY_MAGNET"
  | "BUILD_IN_PUBLIC"
  | "BUYER_QUOTE"
  | "STACK_MARGINS";

export type XRecommendedFormat =
  | "SINGLE_SHORT"
  | "SINGLE_STANDARD"
  | "SINGLE_WITH_IMAGE"
  | "THREAD"
  | "TWO_IMAGE_COMPARISON"
  | "VIDEO_DEMO";

export type LedgerClaimType =
  | "MEASUREMENT"
  | "ANECDOTE"
  | "OPINION"
  | "HYPOTHESIS"
  | "ROADMAP"
  | "CUSTOMER_QUOTE"
  | "COST";

export interface XHookTemplate {
  id: string;
  archetype: XArchetype;
  template: string;
  goal: string;
  hasCta: boolean;
  recommendedFormat: XRecommendedFormat;
  validationNotes: string[];
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  requiredClaimTypes: LedgerClaimType[];
  maxPosts: number;
}

export const MASTER_X_HOOKS: XHookTemplate[] = [
  // 1. CONTRARIAN KNIFE — strong opinion, supported by a clear reason.
  {
    id: "X_KNIFE_01",
    archetype: "CONTRARIAN_KNIFE",
    template:
      "In the {{specific_audience_or_projects}} I have worked on, the bottleneck was rarely a {{surface_problem}} problem.\n\nIt was {{real_bottleneck_stated_precisely}}.",
    goal: "Communicate a defensible, first-person scoped point of view in a compact post.",
    hasCta: false,
    recommendedFormat: "SINGLE_SHORT",
    riskLevel: "MEDIUM",
    requiredClaimTypes: ["OPINION"],
    maxPosts: 1,
    validationNotes: [
      "Do not create controversy without a real argument.",
      "Keep first-person or experience-bounded scope unless the ledger contains market-wide proof.",
      "Keep the second line specific enough to teach something."
    ]
  },
  {
    id: "X_KNIFE_02",
    archetype: "CONTRARIAN_KNIFE",
    template:
      "{{popular_practice}} is not automatically {{claimed_benefit}}.\n\nFor {{specific_context}}, the real constraint is {{reason}}.",
    goal: "Challenge a common assumption without pretending the rule applies everywhere.",
    hasCta: false,
    recommendedFormat: "SINGLE_SHORT",
    riskLevel: "MEDIUM",
    requiredClaimTypes: ["OPINION"],
    maxPosts: 1,
    validationNotes: [
      "Name the context where the opinion applies.",
      "Avoid presenting a preference as a universal engineering law."
    ]
  },

  // 2. TELEMETRY DROP — source-backed metrics and a clear lesson.
  {
    id: "X_RECEIPT_01",
    archetype: "TELEMETRY_DROP",
    template:
      "We changed {{specific_component}} after measuring {{bottleneck}}:\n\n→ {{metric_1}}: {{verified_before_1}} → {{verified_after_1}}\n→ {{metric_2}}: {{verified_before_2}} → {{verified_after_2}}\n→ Trade-off: {{actual_cost_or_limitation}}\n\n{{one_sentence_lesson_supported_by_test}}",
    goal: "Demonstrate execution with reproducible evidence.",
    hasCta: false,
    recommendedFormat: "SINGLE_WITH_IMAGE",
    riskLevel: "HIGH",
    requiredClaimTypes: ["MEASUREMENT"],
    maxPosts: 1,
    validationNotes: [
      "Require source data, units, workload and measurement window.",
      "Do not invent odd numbers to make a result look more credible.",
      "Do not claim a cost reduction without listing the relevant cost scope."
    ]
  },
  {
    id: "X_RECEIPT_02",
    archetype: "TELEMETRY_DROP",
    template:
      "We tested {{method_a}} against {{method_b}} for {{actual_period}}.\n\n→ {{primary_metric}}: {{a_result}} vs. {{b_result}}\n→ {{secondary_metric}}: {{a_result_2}} vs. {{b_result_2}}\n→ Limitation: {{sample_size_or_workload_caveat}}\n\n{{what_the_test_actually_tells_us}}",
    goal: "Explain an experiment without overstating the evidence.",
    hasCta: false,
    recommendedFormat: "SINGLE_WITH_IMAGE",
    riskLevel: "HIGH",
    requiredClaimTypes: ["MEASUREMENT"],
    maxPosts: 1,
    validationNotes: [
      "Keep the comparison conditions fair.",
      "Include sample-size or environment limitations where relevant."
    ]
  },

  // 3. OLD VS. NEW — explain the trade-off between two workflows.
  {
    id: "X_CONTRAST_01",
    archetype: "OLD_VS_NEW",
    template:
      "The old {{domain}} workflow:\n• {{old_step_or_limitation_1}}\n• {{old_step_or_limitation_2}}\n• {{observed_consequence}}\n\nThe improved workflow:\n• {{specific_change_1}}\n• {{specific_change_2}}\n• {{observed_result}}\n\n{{decision_rule_or_trade_off}}",
    goal: "Make a workflow improvement visible and understandable.",
    hasCta: false,
    recommendedFormat: "TWO_IMAGE_COMPARISON",
    riskLevel: "MEDIUM",
    requiredClaimTypes: ["ANECDOTE"],
    maxPosts: 1,
    validationNotes: [
      "Do not caricature the old workflow.",
      "Only describe results that were observed or clearly label the new workflow as a proposal.",
      "Mention when the old approach remains appropriate."
    ]
  },

  // 4. TECHNICAL TEARDOWN THREAD — explain a system end to end.
  {
    id: "X_THREAD_01",
    archetype: "TEARDOWN_THREAD",
    template:
      "We changed {{system_or_workflow}} to solve {{specific_problem}}.\n\nThe important decision was {{core_mechanism}}, not simply choosing {{tool}}.\n\nHere is the architecture, the trade-offs and the failure handling:",
    goal: "Teach a technical mechanism in a structured, useful sequence.",
    hasCta: true,
    recommendedFormat: "THREAD",
    riskLevel: "MEDIUM",
    requiredClaimTypes: ["ANECDOTE"],
    maxPosts: 8,
    validationNotes: [
      "Use only as many posts as the explanation needs.",
      "Each post must add new information.",
      "Include limitations and failure cases, not only the happy path.",
      "Do not promise a dwell-time threshold or guaranteed distribution."
    ]
  },
  {
    id: "X_THREAD_02",
    archetype: "TEARDOWN_THREAD",
    template:
      "{{specific_failure_mode}} kept breaking {{workflow}}.\n\nWe traced it to {{actual_root_cause}}.\n\nThis is the fix, including the edge case that initially escaped us:",
    goal: "Turn a real debugging lesson into a reusable engineering explanation.",
    hasCta: true,
    recommendedFormat: "THREAD",
    riskLevel: "MEDIUM",
    requiredClaimTypes: ["ANECDOTE"],
    maxPosts: 7,
    validationNotes: [
      "Confirm that the root cause is accurate.",
      "Redact secrets, customer data, hostnames and exploitable security details.",
      "Avoid exposing an active vulnerability before it is responsibly resolved."
    ]
  },

  // 5. PURPLE COW — an unusual but real experiment.
  {
    id: "X_PURPLE_01",
    archetype: "PURPLE_COW",
    template:
      "We tested an unusual change: {{what_changed}}.\n\nOur hypothesis was {{prediction}}.\nThe observed result was {{verified_outcome}}.\nThe trade-off was {{limitation}}.\n\nThe lesson we can support is {{bounded_conclusion}}.",
    goal: "Share an interesting experiment and what it genuinely taught the team.",
    hasCta: false,
    recommendedFormat: "SINGLE_WITH_IMAGE",
    riskLevel: "HIGH",
    requiredClaimTypes: ["ANECDOTE", "MEASUREMENT"],
    maxPosts: 2,
    validationNotes: [
      "Include the experiment duration and measurement method.",
      "Do not turn one small sample into a universal playbook.",
      "Report mixed or negative outcomes honestly."
    ]
  },

  // 6. FOUNDER SCAR — a setback and the operational change it created.
  {
    id: "X_SCAR_01",
    archetype: "FOUNDER_SCAR",
    template:
      "We missed {{real_expectation}} because {{specific_failure}}.\n\nThe root cause was {{actual_cause}}, not {{obvious_but_incorrect_explanation}}.\n\nWe changed {{process_or_system_ownership}} so it is less likely to happen again.\n\n{{operational_lesson}}",
    goal: "Build trust with an honest, accountable story.",
    hasCta: false,
    recommendedFormat: "SINGLE_STANDARD",
    riskLevel: "HIGH",
    requiredClaimTypes: ["ANECDOTE"],
    maxPosts: 2,
    validationNotes: [
      "Never invent a customer loss, outage or financial amount.",
      "Protect customer, employee and partner identities.",
      "Own the team's role and avoid blame."
    ]
  },

  // 7. REPLY MAGNET — a useful question about a genuine trade-off.
  {
    id: "X_REPLY_01",
    archetype: "REPLY_MAGNET",
    template:
      "For {{specific_workload_or_constraint}}, I lean toward {{option_a}} because {{reason}}.\n\nThe trade-off is {{limitation}}.\n\nWhat requirement or scale would make you choose {{option_b}} instead?",
    goal: "Invite experienced readers to share reasoning and context.",
    hasCta: true,
    recommendedFormat: "SINGLE_STANDARD",
    riskLevel: "LOW",
    requiredClaimTypes: ["OPINION"],
    maxPosts: 1,
    validationNotes: [
      "The question must be answerable and relevant to the target audience.",
      "Do not ask generic 'thoughts?' questions.",
      "Do not manufacture a false either-or decision."
    ]
  },

  // 8. BUILD IN PUBLIC — real shipped work and user feedback.
  {
    id: "X_BUILD_01",
    archetype: "BUILD_IN_PUBLIC",
    template:
      "We shipped {{actual_change}} in {{product_or_workflow}}.\n\n→ {{specific_improvement_1}}\n→ {{specific_improvement_2}}\n→ {{specific_improvement_3}}\n\nThis came from {{approved_user_feedback_or_observed_issue}}.\n\nNext: {{honest_next_step}}",
    goal: "Show product progress with concrete user or operational context.",
    hasCta: true,
    recommendedFormat: "SINGLE_WITH_IMAGE",
    riskLevel: "MEDIUM",
    requiredClaimTypes: ["ANECDOTE"],
    maxPosts: 2,
    validationNotes: [
      "Distinguish shipped, beta, prototype and planned functionality.",
      "Do not use a mock-up as proof that a feature is live.",
      "Do not imply customer endorsement without permission."
    ]
  },

  // 9. BUYER QUOTE — approved voice-of-customer insight.
  {
    id: "X_BUYER_01",
    archetype: "BUYER_QUOTE",
    template:
      "A customer described {{problem}} this way: \"{{approved_exact_quote_or_labeled_paraphrase}}\"\n\nThe context was {{non_identifying_context}}.\n\nIt changed how we think about {{product_or_workflow_insight}}.",
    goal: "Communicate a buyer problem in the customer's own words, with permission.",
    hasCta: false,
    recommendedFormat: "SINGLE_WITH_IMAGE",
    riskLevel: "HIGH",
    requiredClaimTypes: ["CUSTOMER_QUOTE"],
    maxPosts: 1,
    validationNotes: [
      "Exact quotations require approval and must remain exact.",
      "Do not invent job titles, funding stage, company size or customer identity.",
      "Review anonymization for indirect identification risk."
    ]
  },

  // 10. STACK AND UNIT ECONOMICS — useful details with transparent assumptions.
  {
    id: "X_STACK_01",
    archetype: "STACK_MARGINS",
    template:
      "A production setup for {{specific_workload}}:\n\n• {{layer_1}}: {{tool_1_plus_actual_cost}}\n• {{layer_2}}: {{tool_2_plus_actual_cost}}\n• {{layer_3}}: {{tool_3_plus_actual_cost}}\n• {{layer_4}}: {{tool_4_plus_actual_cost}}\n\nAssumptions: {{volume_region_time_period_usage}}.\n\n{{practical_decision_rule}}",
    goal: "Give readers a reproducible stack and honest cost model.",
    hasCta: false,
    recommendedFormat: "SINGLE_WITH_IMAGE",
    riskLevel: "HIGH",
    requiredClaimTypes: ["COST"],
    maxPosts: 2,
    validationNotes: [
      "State the cost period, region, volume and key workload assumptions.",
      "Do not confuse infrastructure cost with total cost or gross margin.",
      "Include relevant omitted costs such as support, labor, retries or storage."
    ]
  }
];
```

### 7.1 Swipe Library Selection Rules

The agent should select templates using the source ledger and audience context, not randomly. Recommended selection order:

1. Match the source to a real content pillar and reader problem.
2. Identify whether the source contains evidence, a lesson, a product update, a story or an open trade-off.
3. Choose the archetype that naturally fits the material.
4. Reject any template that requires facts the source does not contain.
5. Draft the post, then run the critic and source-integrity checks.
6. If no archetype fits, create a new structure rather than force-fitting the source.

### 7.2 Template Validation Helpers (`lib/constants/x-template-validation.ts`)

The implementation below handles slot matching and placeholder verification without triggering false positives on technical code, Markdown URLs, or array index expressions.

```typescript
// lib/constants/x-template-validation.ts
import type { XArchetype, XHookTemplate, LedgerClaimType } from "./x-swipe-library";

// 1. Matches double-curly template slots: {{metric_1}}
const DOUBLE_CURLY_PATTERN = /\{\{[^{}\n]{1,80}\}\}/g;

// 2. Matches bracketed editorial placeholders ([NEEDS: ...], [verified ...], [X], [Metric 1], [link])
// while strictly ignoring Markdown links `[text](url)` and code indexing like `arr[i]` (preceded by word char).
const BRACKET_PLACEHOLDER_PATTERN =
  /(?<![A-Za-z0-9_])\[(?:NEEDS:|PLACEHOLDER:|TODO:|TBD|verified\b|approved\b|specific\b|actual\b|metric\b|option\b|tool\b|method\b|link\b|X\b|Y\b|N\b)[^\]\n]{0,80}\](?!\()/gi;

export interface PlaceholderFinding {
  postIndex: number;
  placeholder: string;
}

export function findUnfilledPlaceholders(
  posts: string[],
  allowedLiterals: string[] = []
): PlaceholderFinding[] {
  const findings: PlaceholderFinding[] = [];
  posts.forEach((text, postIndex) => {
    const curlyMatches = text.match(DOUBLE_CURLY_PATTERN) ?? [];
    const bracketMatches = text.match(BRACKET_PLACEHOLDER_PATTERN) ?? [];
    for (const placeholder of [...curlyMatches, ...bracketMatches]) {
      if (!allowedLiterals.includes(placeholder)) {
        findings.push({ postIndex, placeholder });
      }
    }
  });
  return findings;
}

export interface LedgerEntry {
  id: string;
  claim: string;
  claimType: LedgerClaimType;
  status: "VERIFIED" | "NEEDS_CONFIRMATION" | "UNSUPPORTED";
  numbersInClaim?: string[];
}

/**
 * Checks whether a template is eligible given the current verified ledger.
 * OPINION claims can always be drafted using first-person Qualifier Ladder phrasing.
 */
export function isTemplateEligible(template: XHookTemplate, ledger: LedgerEntry[]): boolean {
  const required = template.requiredClaimTypes ?? [];
  return required.every((type) => {
    if (type === "OPINION") return true;
    return ledger.some((entry) => entry.claimType === type && entry.status === "VERIFIED");
  });
}

/**
 * Extracts numeric tokens from draft copy and ensures every empirical number
 * exists in either the verified claim ledger or the raw source transcript.
 */
export function findUntraceableNumbers(
  posts: string[],
  sourceTranscript: string,
  verifiedLedger: LedgerEntry[]
): string[] {
  const NUMBER_TOKEN = /\b\d+(?:\.\d+)?(?:\s*%|\s*ms|\s*s|\s*x|\s*k|\s*m|\s*b|\b)/gi;
  const allowedPool = [
    sourceTranscript,
    ...verifiedLedger.filter((l) => l.status === "VERIFIED").map((l) => l.claim)
  ]
    .join(" ")
    .toLowerCase();

  const untraceable: string[] = [];
  const fullDraft = posts.join("\n");
  const draftNumbers = fullDraft.match(NUMBER_TOKEN) ?? [];

  for (const rawNum of draftNumbers) {
    const normalized = rawNum.trim().toLowerCase();
    // Allow structural list numbers ("1", "2", "3") when used as step indices
    if (["1", "2", "3", "4", "5"].includes(normalized)) continue;
    if (!allowedPool.includes(normalized)) {
      untraceable.push(rawNum.trim());
    }
  }
  return Array.from(new Set(untraceable));
}

export function publishBlockers(
  posts: string[],
  ledger: LedgerEntry[],
  sourceTranscript: string
): string[] {
  const blockers: string[] = [];
  for (const finding of findUnfilledPlaceholders(posts)) {
    blockers.push(`Unfilled placeholder in post ${finding.postIndex + 1}: ${finding.placeholder}`);
  }
  for (const entry of ledger) {
    if (entry.status !== "VERIFIED" && entry.claimType !== "OPINION") {
      blockers.push(`Unresolved claim (${entry.status}): ${entry.claim}`);
    }
  }
  for (const num of findUntraceableNumbers(posts, sourceTranscript, ledger)) {
    blockers.push(`Untraceable numeric claim not found in source or verified ledger: "${num}"`);
  }
  return blockers;
}
```

---

## 8. Publishing, Link Handling & Automation Guardrails

### 8.1 Outbound Link Strategy

The earlier rule that every root post must be URL-free and that every link must be published in a self-reply after exactly 90 seconds is too absolute. The reviewed public ranking configuration includes an `OpenLinkWeight`, but that coefficient alone does not establish a universal external-link penalty or boost. X's ranking system is broader than one action parameter.

VoiceSpread should use the following practical approach:

- Put the link in the post when the destination is essential to understanding or acting on the content.
- Use a contextual self-reply when it improves readability or when the link is supplementary—not because a fixed delay is believed to unlock reach.
- Do not hide the fact that a post is promotional or make readers hunt for an essential resource.
- Use clear, relevant destinations and test links before publishing.
- Add UTM parameters only when useful for measurement; avoid excessively long or suspicious tracking URLs.
- Measure link clicks and meaningful downstream actions, not just impressions.
- Compare similar posts with and without inline links over a reasonable sample before changing the default.

**VoiceSpread Law:** never hard-code a 90-second delay as an algorithm exploit. The publisher may support a manually configured follow-up reply for editorial reasons, but link placement must be chosen for the reader first.

### 8.2 Scheduled Publishing

Scheduling is a convenience and consistency feature, not a ranking hack. The system should support:

- A preview that shows the exact final text and attached media.
- Account-specific permission checks before publishing.
- Character and media validation for the connected account's current entitlement.
- Thread-order validation and a check for missing or duplicated posts.
- A final link and image check.
- A time zone that is visible and explicit.
- A pause / cancel control before publication.
- An audit record containing approver, scheduled time, post IDs and publication result.
- Retry behavior that does not create duplicate posts after a timeout.

### 8.3 Replies and Community Participation

Replies should be treated as human communication, not a bulk distribution channel. X's platform guidance says repeated duplicate and unsolicited replies to many accounts can be considered spam behavior.

VoiceSpread should:

- Suggest relevant conversations for the founder to review.
- Draft replies that reference the actual post and add a useful idea, correction, example or question.
- Require human approval before sending replies from a founder or company account.
- Avoid mass-reply campaigns, repetitive promotional replies, automated bait, reply farming and engagement pods.
- Respect the original conversation and avoid inserting a sales pitch where it does not belong.
- Track whether replies create useful relationships, qualified profile visits or substantive discussions.

### 8.4 Platform Integrity and Account Safety

Do not build features that simulate engagement, buy or coordinate fake interactions, mass-follow users, mass-unfollow users, scrape private information, impersonate people or send unsolicited repeated replies. Do not attempt to evade X's safety or spam systems. Keep API usage within the connected account's permissions, current platform rules and rate limits.

### 8.5 Publisher Implementation Checklist

| Check | Required behavior |
| :--- | :--- |
| Duplicate protection | Use a durable publish job ID and prevent accidental duplicate posts on retries. |
| Thread integrity | Confirm the parent / reply chain is correct and every post appears in the expected order. |
| Length validation | Validate each post using `twitter-text` weighted calculation rules. |
| Entity integrity | Preserve usernames, URLs, code identifiers, Unicode and exact technical terms. |
| Link validation | Check URL format and destination before publishing; do not silently rewrite a link. |
| Media validation | Verify supported type, file size, dimensions, alt text and successful upload. |
| Account selection | Show the posting handle clearly and require an explicit selection. |
| Approval | Require approval according to the workspace's risk settings; high-risk content always requires human review. |
| Error handling | Store API error, retry status and publication state without creating a duplicate post. |
| Audit log | Record who approved and published the post, when, and under which account. |

### 8.5.1 X Weighted Character Counting (`twitter-text` Specification)

Never use JavaScript's raw `post.length <= 280` to validate post length. X calculates **weighted character length** with the following rules:

1. **URLs (`t.co` wrapper):** Every valid HTTP/HTTPS URL—even a 190-character link with full UTM parameters—counts as **exactly 23 weighted characters**.
2. **Emoji and CJK Scripts:** Standard emoji sequences (including skin-tone and ZWJ sequences) and CJK characters count as **2 weighted characters** each; Latin/ASCII characters count as **1 weighted character**.
3. **Standard vs. Long-Form Fold Ceiling:** Standard accounts have a hard limit of `280` weighted characters. X Premium accounts support long-form posts up to `25,000` characters, **but** any post exceeding `280` weighted characters triggers a `"Show more"` truncation fold in the timeline. Therefore, VoiceSpread enforces a `280` weighted-character ceiling on all single short posts and individual thread posts unless the founder explicitly selects `LONG_FORM_ESSAY`.

```typescript
// lib/utils/x-text-validator.ts
import twitterText from "twitter-text";

export interface XLengthValidation {
  weightedLength: number;
  permillage: number;
  isValidStandard280: boolean;
  triggersShowMoreFold: boolean;
}

export function validateXPostLength(text: string): XLengthValidation {
  const parsed = twitterText.parseTweet(text);
  return {
    weightedLength: parsed.weightedLength,
    permillage: parsed.permillage,
    isValidStandard280: parsed.valid && parsed.weightedLength <= 280,
    triggersShowMoreFold: parsed.weightedLength > 280
  };
}
```

### 8.5.2 Per-Post Checkpointed Thread Publishing & Partial-Failure Recovery

Because X API v2 publishes a thread as $N$ sequential `POST /2/tweets` calls (where post $k$ passes `reply: { in_reply_to_tweet_id: tweetId_{k-1} }`), a network timeout or `429` rate-limit on post $k$ leaves posts $0 \dots k-1$ live on X.

To prevent duplicate tweets or orphaned half-threads, `workers/twitter-publisher.ts` implements a **Checkpointed Thread State Machine** backed by the `Tweet` table in PostgreSQL:

1. **Pre-Flight Media Upload (`v1.1` / `v2` Media Endpoint):**
   - Upload all images and attach alt text (`<= 1000 chars`) *before* publishing Post 0. If any media upload fails, abort cleanly before a single post goes live.
2. **Idempotent Per-Index Persistence:**
   - Before publishing a thread of length $N$, upsert $N$ rows in the `Tweet` table (`tweetIndex: 0 .. N-1`, `status: 'PENDING'`).
   - Loop through `tweetIndex` in ascending order. If row `k` already has a non-null `tweetIdOnX`, **skip it** and use its `tweetIdOnX` as `inReplyToTweetId` for row `k + 1`.
   - Immediately after `POST /2/tweets` returns for row `k`, persist `tweetIdOnX` to PostgreSQL *before* sleeping or calling row `k + 1`.
3. **Dead-Letter Rollback vs. Resume Policy:**
   - If row `k` fails with a transient error (`502`, `503`, network timeout), `pg-boss` retries the job after 30 seconds and resumes cleanly at index `k`.
   - If row `k` fails with a permanent error (`400`, `403`) or remains unpublished after 3 retry attempts (3 minutes), the worker transitions the post to `FAILED_PARTIAL`, alerts the founder in Telegram with a 1-click **`[🗑️ Rollback & Delete Live Partial Thread]`** button (which calls `DELETE /2/tweets/:id` for indices `0 .. k-1`), and never leaves an unmonitored half-thread on the founder's profile.

### 8.6 Posting Cadence (Editorial Defaults)

Cadence is an editorial and capacity decision, not an algorithm trick. The public repository documents an author-diversity mechanism (Section 1.3), so near-identical posts in quick succession are a poor idea, but no universal daily maximum or minimum is established.

| Account stage | Reasonable starting default | What to watch |
| :--- | :--- | :--- |
| New account, finding its voice | 3–5 substantive posts per week plus daily replies to relevant conversations | Which pillar and format draw the *right* readers, not just more readers. |
| Established founder account | 1 strong post per day on most days; one longer thread or visual per week when there is real material | Fatigue signals: falling per-post engagement, repetitive hooks, weaker replies. |
| Company account | 2–4 posts per week, led by shipped work and approved proof | Whether posts add context the founder account does not already carry. |

These are starting points to test, not targets. Rules:

1. **Quality gate beats calendar:** skip a slot rather than publish a post that fails the critic or lacks a verified claim.
2. **Spacing:** avoid publishing two posts on the same sub-topic back-to-back unless the second is a deliberate follow-up with new information.
3. **Mix:** rotate archetypes and formats so neighboring posts are visibly different (Section 1.3, diversity reranking).
4. **Batching is fine, bursting is not:** drafting a week of posts in one sitting is efficient; publishing them in a rapid cluster is rarely useful.
5. **Event awareness:** pause scheduled promotional posts during major news, tragedies or outages that make them tone-deaf (Section 14).
6. **Timezone and audience:** schedule using the audience's active hours from the account's own analytics, and display the timezone explicitly on the approval card.
7. **Sustainability:** choose a cadence the founder can keep reviewing carefully. A pipeline that outruns human review will eventually publish something unchecked.

### 8.7 Credentials, Tokens and Data Security

- Store X API credentials and OAuth tokens encrypted at rest, scoped to the minimum permissions required, and never log them or include them in prompts.
- Support token revocation and re-authorization without data loss; surface a clear “reconnect” state instead of failing silently.
- Isolate workspaces so one customer's memos, ledgers and tokens can never be read in another workspace's context.
- Do not send raw audio, secrets or unredacted customer data to any third-party service that has not been approved for that data class.
- Keep audit logs append-only and separate from content logs; do not store secrets in them.
- Apply least-privilege roles: drafting, approving and publishing should be separable permissions.
- Define breach and leaked-secret procedures in advance (Section 14.3).

### 8.8 AI-Assistance Disclosure and Synthetic Media

- Ghostwriting is a long-standing practice; whether and how to disclose AI assistance is the account owner's decision, and the product should make that choice explicit rather than hide it. The founder remains responsible for every published word.
- Never state or imply that a post was written without assistance if the account has chosen a policy of disclosure, and never claim personal experiences the founder did not have.
- Do not generate fake screenshots, fake dashboards, fabricated terminal output or synthetic “customer” avatars. Images must derive from real data (Section 5.7).
- Respect X's current rules on synthetic and manipulated media, and any applicable local requirements on AI-generated content disclosure; review them before shipping a feature that generates photorealistic imagery or voice.

---

## 9. Analytics, Experiments & Content Learning Loop

The goal of analytics is to learn what helps the intended audience and business—not to reverse-engineer a hidden ranking system from a few noisy posts.

### 9.1 Metrics to Track

| Metric | What it helps answer | Important caution |
| :--- | :--- | :--- |
| Impressions | How widely was the post served or viewed? | Exposure is not the same as attention or business impact. |
| Engagement rate | Did viewers interact relative to exposure? | Define the numerator consistently; do not compare dashboards using different definitions. |
| Replies per 1,000 impressions | Did the post start conversation? | Read reply quality and relevance, not only the count. |
| Reposts / quotes per 1,000 impressions | Did readers share or publicly react to it? | A quote can be positive, neutral or critical; inspect context. |
| Profile visits | Did the post create curiosity about the author? | Do not claim a fixed ranking coefficient from this metric. |
| Follows attributed or correlated to a post | Did it attract the intended audience? | Attribution may be incomplete; look for trends across multiple posts. |
| Link clicks | Did readers visit the resource or product? | Use clean UTMs and verify downstream analytics. |
| Qualified conversations | Did the post create a relevant inbound discussion, demo or lead? | This is often more valuable than broad engagement. |
| Saves / bookmarks, where visible | Did readers treat the content as reusable? | Availability and reporting can vary; do not assume this is a publicly disclosed ranking weight. |
| Negative feedback signals, where available | Is the content irritating, misleading or irrelevant? | Use platform reporting and qualitative feedback; never optimize by trying to suppress legitimate disagreement. |

### 9.2 Compare Like With Like

Do not compare a product launch thread with a short opinion post and conclude that the winner has a better template. Compare similar content types, audience segments and business goals.

Useful comparison dimensions:

- Archetype and post format.
- Content pillar and audience segment.
- Founder account vs. company account.
- Text-only vs. image vs. video.
- CTA type and link placement.
- Topic and specificity.
- New vs. returning audience context.
- Posting period and campaign context.

### 9.3 A Simple Experiment Protocol

1. Define one hypothesis: e.g., “A concise diagram improves qualified profile visits for technical architecture posts.”
2. Define the primary metric and a guardrail metric before publishing.
3. Keep the audience, topic and format as comparable as possible.
4. Change one major variable at a time when practical.
5. Collect results at consistent intervals, such as 1 hour, 24 hours and 7 days, where the account analytics make them available.
6. Compare against the account's rolling baseline, not an arbitrary universal benchmark.
7. Repeat before changing the standard operating rule.
8. Record the result as a hypothesis with a confidence level, not as a guarantee.

Do not assume the first 30 minutes determine a post's fate. Early metrics can be useful for a timely operational read, but the public sources reviewed do not establish the old draft's 5%–10% cohort or 1,800-second pass/fail rule.

### 9.4 Learning Without Destroying the Voice

The writer may learn from:

- Which hooks the founder consistently approves.
- Which drafts require major founder edits.
- Which technical terms are frequently mistranscribed.
- Which topics generate thoughtful replies from the target audience.
- Which formats lead to qualified profile visits, product exploration or conversations.
- Which claims, hooks or CTAs repeatedly feel unnatural to the founder.

The system must not learn to maximize outrage, misleading certainty, fake scarcity, fabricated proof or spammy engagement patterns. A short-term impression spike is not a reason to make the brand less trustworthy.

### 9.5 Metric Definitions and Sample-Size Discipline

Metrics are only comparable when they are defined once and applied consistently.

| Metric | Recommended definition |
| :--- | :--- |
| Engagement rate | (likes + replies + reposts + quotes [+ clicks, if you choose, stated consistently]) ÷ impressions. Record the exact numerator in the dashboard. |
| Reply rate | Replies ÷ impressions × 1,000. Track a separate **substantive reply** count (replies a human reviewer marks as adding information or a relevant question). |
| Qualified profile visit | A profile visit from a post that is followed within a defined window by a follow, link click or inbound message. Mark as correlated, not proven. |
| Rolling baseline | The **median** of the last 20 comparable posts (same archetype family and format), reported with the interquartile range. |
| Lift | (post metric − baseline median) ÷ baseline median, shown only alongside the IQR. |

**Noise rules:**

- Treat differences smaller than the baseline's normal spread as noise.
- Do not draw a conclusion from fewer than roughly 5–10 comparable posts, and prefer more.
- Beware outliers: one post amplified by a large account can distort the baseline; report medians, and annotate the outlier instead of deleting it.
- Compare equal time windows (for example 24 hours vs. 24 hours), not a fresh post against a week-old one.
- Log context that changes the baseline: launches, news cycles, holidays, a repost by a large account, or a change in follower count.

### 9.6 Attribution and UTM Conventions

Use one naming scheme so downstream analytics can be filtered reliably:

| Parameter | Convention | Example |
| :--- | :--- | :--- |
| `utm_source` | `x` | `x` |
| `utm_medium` | `social` (or `organic_social`) | `social` |
| `utm_campaign` | Content pillar or initiative, lower-case, hyphenated | `queue-reliability` |
| `utm_content` | `{archetype}-{yyyymmdd}-{draftId}` | `teardown-thread-20261108-d4821` |

Rules: keep values lower-case and free of personal data; do not put secrets or customer identifiers in URLs; test each final URL; and avoid appending parameters to links that must stay clean (for example, documentation links people will copy).

---

## 10. The X Brutal Critic Scoring Rubric (`lib/agents/x-critic.ts`)

Every draft should pass an editorial critic before it reaches the founder's approval card. The score is a quality-control tool, not a prediction of how the X algorithm will rank the post.

**Recommended approval threshold:** `8.5 / 10`, provided no hard-fail condition is present. A draft below the threshold should be revised or returned for more source material.

| Pillar | Score | Questions |
| :--- | :---: | :--- |
| 1. Opening and relevance | 0.0–2.0 | Does the first line quickly identify a real problem, insight, result or story? Is it specific to the intended audience? |
| 2. Clarity and reading rhythm | 0.0–2.0 | Is the post easy to scan on mobile? Are line breaks purposeful? Does every sentence add information? |
| 3. Evidence and specificity | 0.0–2.0 | Are numbers, names, quotes and claims supported by the source ledger? Are important assumptions and limitations preserved? |
| 4. Voice and originality | 0.0–2.0 | Does it sound like the founder? Does it avoid generic AI phrasing, recycled hooks and empty hype? |
| 5. Reader value and CTA fit | 0.0–2.0 | Does the reader learn something, recognize a problem or have a useful next action? Is the CTA appropriate or unnecessary? |

### 10.1 Automatic Hard-Fail Conditions

A draft must fail regardless of its numeric score when any of the following is true:

- It contains a fabricated metric, quote, customer, credential, business result, product capability or founder experience.
- It materially changes the meaning of the source memo.
- It turns a hypothesis, estimate or opinion into a verified fact.
- It exposes personal data, customer information, credentials, secrets, private URLs or confidential company information.
- It makes a technical or financial claim that the source does not support and the founder has not approved.
- It uses a deceptive hook that the body does not substantiate.
- It impersonates another person or claims endorsement without permission.
- It contains a prohibited or manipulative engagement tactic, automated reply spam or fake interaction instruction.
- It contains an external link that is broken, misleading or unrelated to the post's stated purpose.
- It violates applicable platform rules or required promotional disclosure.
- It still contains an unfilled template placeholder (for example `{{metric_1}}` or `[NEEDS: ...]`) or draft instruction text.
- It contains a number, name or quote that does not appear in, or cannot be derived from, the source ledger.

### 10.2 Rubric Guidance for Format-Specific Review

**Short post:**

- One idea only.
- A strong statement or observation, not several unrelated fragments.
- No forced CTA.
- No fake controversy or unsupported absolute.

**Evidence post:**

- Metrics are sourced and correctly labeled.
- Measurement window and units are clear.
- The conclusion does not overstate the experiment.
- A visual is readable and consistent with the text.

**Thread:**

- The opening makes a clear promise.
- The order is logical and each post adds something new.
- The thread includes limitations or edge cases when relevant.
- The final post summarizes the value without an unrelated pitch.

**Company post:**

- Product status is accurate.
- Customer quote or logo use is approved.
- CTA destination is live and relevant.
- The tone is clear and human rather than corporate filler.

### 10.3 Score Bands and Calibration

| Total score | Band | Action |
| :---: | :--- | :--- |
| 9.0–10.0 | Strong | Eligible for approval if no hard fail is present. |
| 8.5–8.9 | Acceptable | Eligible; show the critic's one-line improvement suggestion. |
| 7.0–8.4 | Needs revision | Revise once automatically; if still below 8.5, return to the founder with specific questions. |
| Below 7.0 | Weak | Do not iterate blindly; ask for more source material or change archetype. |
| Any | Hard fail | Blocked regardless of score. |

**Calibration practice:** every month, have the founder (or an editor) blind-score a sample of 20 drafts and compare with the critic. If the critic's scores diverge from human judgement by more than about one point on average, retune the rubric prompt. Keep a small set of “gold” examples—both excellent and subtly flawed drafts—so that changes to the critic can be regression-tested (Section 16). A high score on a post that later required a correction (Section 14) should be reviewed as a critic failure.

### 10.4 Typed Critic Output & Deterministic Code Wrapper

```typescript
// lib/agents/x-critic.ts (output contract)
import { findUnfilledPlaceholders, findUntraceableNumbers, LedgerEntry } from "../constants/x-template-validation";

export interface XCriticResult {
  pillarScores: {
    openingAndRelevance: number;      // 0.0–2.0
    clarityAndRhythm: number;         // 0.0–2.0
    evidenceAndSpecificity: number;   // 0.0–2.0
    voiceAndOriginality: number;      // 0.0–2.0
    readerValueAndCtaFit: number;     // 0.0–2.0
  };
  totalScore: number;                 // Sum of pillarScores, deterministically computed (0.0–10.0)
  hardFails: Array<{
    code:
      | "FABRICATED_CLAIM"
      | "MEANING_CHANGED"
      | "OPINION_AS_FACT"
      | "SENSITIVE_DATA"
      | "UNSUPPORTED_TECH_OR_FINANCIAL_CLAIM"
      | "DECEPTIVE_HOOK"
      | "IMPERSONATION_OR_ENDORSEMENT"
      | "MANIPULATIVE_ENGAGEMENT"
      | "BAD_LINK"
      | "POLICY_OR_DISCLOSURE"
      | "UNFILLED_PLACEHOLDER"
      | "UNTRACEABLE_NUMBER_OR_QUOTE";
    detail: string;
    postIndex?: number;
  }>;
  oneLineImprovement: string;
  approvable: boolean;                // Computed in code: totalScore >= 8.5 && hardFails.length === 0
}

/**
 * Deterministically wraps model output: clamps pillar scores, computes the exact sum,
 * and intercepts unfilled placeholders or untraceable numbers in TypeScript.
 */
export function finalizeCriticEvaluation(
  rawModelOutput: Omit<XCriticResult, "totalScore" | "approvable">,
  posts: string[],
  ledger: LedgerEntry[],
  sourceTranscript: string
): XCriticResult {
  const { pillarScores } = rawModelOutput;
  const clamp = (n: number) => Math.max(0, Math.min(2.0, Number(n) || 0));

  const p1 = clamp(pillarScores.openingAndRelevance);
  const p2 = clamp(pillarScores.clarityAndRhythm);
  const p3 = clamp(pillarScores.evidenceAndSpecificity);
  const p4 = clamp(pillarScores.voiceAndOriginality);
  const p5 = clamp(pillarScores.readerValueAndCtaFit);

  // Compute totalScore deterministically in code (prevents LLM float addition bugs)
  const totalScore = Number((p1 + p2 + p3 + p4 + p5).toFixed(2));
  const hardFails = [...(rawModelOutput.hardFails ?? [])];

  // Enforce deterministic hard-fails in code
  for (const finding of findUnfilledPlaceholders(posts)) {
    hardFails.push({
      code: "UNFILLED_PLACEHOLDER",
      detail: `Unfilled placeholder in post ${finding.postIndex + 1}: ${finding.placeholder}`,
      postIndex: finding.postIndex
    });
  }

  for (const untraceableNum of findUntraceableNumbers(posts, sourceTranscript, ledger)) {
    hardFails.push({
      code: "UNTRACEABLE_NUMBER_OR_QUOTE",
      detail: `Number "${untraceableNum}" does not appear in source transcript or verified ledger.`
    });
  }

  return {
    pillarScores: {
      openingAndRelevance: p1,
      clarityAndRhythm: p2,
      evidenceAndSpecificity: p3,
      voiceAndOriginality: p4,
      readerValueAndCtaFit: p5
    },
    totalScore,
    hardFails,
    oneLineImprovement: rawModelOutput.oneLineImprovement,
    approvable: totalScore >= 8.5 && hardFails.length === 0
  };
}
```

---

## 11. Founder Approval Card: Recommended Output Schema

When VoiceSpread delivers a draft to Telegram or the Web Editor, show enough context for a fast but informed decision. The card should not hide source uncertainty behind a polished preview.

```typescript
// lib/types/x-approval-card.ts
import type {
  XArchetype,
  XRecommendedFormat
} from "../constants/x-swipe-library";

export interface XDraftApprovalCard {
  draftId: string;
  parentPostId: string;             // Links to unified Prisma Post record (coexists with LinkedIn draft)
  accountHandle: string;
  accountRole: "FOUNDER" | "COMPANY";
  archetype: XArchetype;
  format: XRecommendedFormat;
  contentPillar: string;
  intendedAudience: string;
  primaryObjective: "TRUST" | "CONVERSATION" | "PROFILE" | "RESOURCE" | "PRODUCT";
  postText: string[];
  // Track B fallback when Track A has NEEDS_CONFIRMATION metrics (Section 6.3)
  fallbackQualitativeDraft?: {
    archetype: XArchetype;
    postText: string[];
    criticScore: number;
  };
  sourceMemoId: string;
  sourceClaims: Array<{
    claim: string;
    sourceReference: string;
    status: "VERIFIED" | "NEEDS_CONFIRMATION" | "UNSUPPORTED";
  }>;
  externalLinks: string[];
  mediaPreviewUrls: string[];
  altText: string[];
  criticScore: number;
  criticBreakdown?: Record<string, number>;
  hardFailReasons: string[];
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  perPostWeightedLength: number[];  // Computed with twitter-text
  disclosureRequired: boolean;
  disclosurePresent: boolean;
  suggestedPublishWindow?: string;
  requiresHumanApproval: boolean;
  // Lifecycle, cryptographic integrity and safety fields
  status:
    | "DRAFT"
    | "PENDING_APPROVAL"
    | "APPROVED"
    | "SCHEDULED"
    | "PUBLISHING"
    | "PUBLISHED"
    | "FAILED_PARTIAL"
    | "FAILED"
    | "REJECTED";
  claimsLedgerVersion: number;      // Approval is void if the ledger changes afterwards
  contentSha256Hash: string;        // SHA-256 of JSON.stringify({ postText, mediaPreviewUrls, accountHandle })
  idempotencyKey: string;           // Stable per publish job; prevents duplicate posts on retry
  scheduledAt?: string;             // ISO 8601 with offset
  approvalExpiresAt: string;        // ISO 8601 (default: +24h from approval)
  timeZone: string;                 // IANA name, shown on the card
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  publishedPostIds?: string[];
}
```

The UI should provide these actions:

- **Approve and publish / schedule** — enabled only when all required checks pass.
- **Edit draft** — allow editing of text, thread order, links and media descriptions.
- **Regenerate with feedback** — preserve the founder's instruction and source facts.
- **Request verification** — show the exact claims that need evidence.
- **Reject** — record the rejection reason so the voice and selection system can improve.

**Approval invalidation rules:**

- If the text, media, link, account or claim ledger changes after approval, the approval is void and the card returns to `PENDING_APPROVAL`.
- The publisher must verify that the exact approved content hash matches the content being sent (`contentSha256Hash`).
- Approvals expire if the scheduled time passes by more than a configured grace period (default: 24 hours) so stale posts do not go out unreviewed.
- A rejected card stores the reason code (tone, accuracy, timing, off-topic, sensitivity, other) so the learning loop can use it without storing hidden preferences.

---

## 12. Operational Quality Checklist

### Before Drafting

- [ ] The source memo or source document is available and readable.
- [ ] Technical names, metrics and units were transcribed accurately.
- [ ] The audience and content pillar are selected.
- [ ] The core insight can be stated in one sentence.
- [ ] Claims have a source or are clearly marked as opinion / hypothesis.
- [ ] Customer and company information is safe to use publicly.

### Before Approval

- [ ] The opening is relevant and honest.
- [ ] The body delivers what the opening promises.
- [ ] Every sentence contributes useful information.
- [ ] Numbers and quotes are supported by the source ledger.
- [ ] The founder's tone and level of certainty are preserved.
- [ ] The thread is no longer than the explanation needs.
- [ ] The CTA is natural or omitted.
- [ ] Hashtags and mentions are relevant; required disclosures are preserved.
- [ ] Links, screenshots, diagrams and product claims are accurate.
- [ ] The critic score is at least 8.5/10 and there are no hard-fail conditions.

### Before Publishing

- [ ] Correct account selected.
- [ ] Founder / company voice is appropriate.
- [ ] Post length (`twitter-text` weighted) and media format are valid for the connected account.
- [ ] Thread order and reply relationships are correct.
- [ ] URL destination and UTM parameters are correct.
- [ ] Image preview, crop, legibility and alt text have been checked.
- [ ] No duplicate post or unapproved automated reply is queued.
- [ ] Human approval is recorded where required.

### After Publishing

- [ ] Post IDs and publication time are saved.
- [ ] The published content matches the approved content.
- [ ] Metrics are captured consistently.
- [ ] Useful replies are reviewed and answered thoughtfully.
- [ ] Performance is compared with similar posts, not unrelated content.
- [ ] Learnings are recorded as hypotheses with evidence and confidence.

---

## 13. Implementation Priorities for the VoiceSpread Product

The system should be developed in stages so that quality and trust are not postponed until after automation is built.

### Phase 0: Foundations (Before Any Generation Feature)

- Define the data model: workspaces, accounts, memos, ledgers, drafts, approvals, publish jobs, metrics.
- Implement encrypted credential storage, role separation (draft / approve / publish) and an append-only audit log.
- Establish the consent, redaction and retention rules from Section 6.
- Create the first version of the evaluation set (Section 16) so every later change can be regression-tested.
- Write the policy review checklist for X rules, advertising disclosure and applicable privacy law.

**Acceptance criterion:** a test workspace can ingest a memo, store it securely, and produce an audit trail, with no generation feature enabled.

### Phase 1: Reliable Source-to-Draft Workflow

- Ingest voice memo and text sources.
- Transcribe and retain source references.
- Extract entities, numbers, claims and sensitive information.
- Generate a source-fact ledger.
- Select an archetype and produce a short post or thread.
- Run the critic and show a founder approval card.

**Acceptance criterion:** the system can produce a useful draft without inventing or silently changing a factual claim.

### Phase 2: Brand Voice and Editorial Memory

- Store approved founder examples and rejected examples.
- Store approved product language and prohibited claims.
- Track common founder edits.
- Support founder and company voice profiles.
- Apply content-pillar and audience selection.

**Acceptance criterion:** drafts increasingly match the founder's real tone without forcing a generic “viral” style.

### Phase 3: Media Generation and Preview

- Generate diagrams, metric cards and comparison visuals from verified data.
- Create aspect-ratio presets (`1200x675`, `1200x1200`, `1080x1350`).
- Add alt-text suggestions (`<= 1000 chars`).
- Preview single posts, multiple images and thread media placement.

**Acceptance criterion:** the visual accurately represents the source and remains readable on mobile.

### Phase 4: Publishing and Safe Automation

- Connect account authorization (OAuth 2.0 PKCE).
- Validate current character and media constraints.
- Support explicit scheduling and approval.
- Publish posts and threads with idempotent, checkpointed job handling.
- Store audit logs and publication errors.

**Acceptance criterion:** a timeout or retry cannot silently create duplicate posts or leave an unmonitored partial thread.

### Phase 5: Analytics and Experiment Learning

- Collect supported post analytics.
- Track objectives and content metadata.
- Compare similar archetypes and formats.
- Identify patterns without claiming hidden algorithm access.
- Feed founder edits and measured results back into future drafts.

**Acceptance criterion:** performance learning improves audience relevance and business outcomes without encouraging spam, deception or fabricated claims.

### 13.1 Definition of Done for Any Feature

A feature is done only when: it has tests in the evaluation set; it logs enough to audit a decision; it fails safe (blocks rather than publishes) when a check cannot run; the founder can see, edit and override its output; and its documentation states which claims in this blueprint it depends on.

### 13.2 Risk Register

| Risk | Likelihood | Impact | Mitigation | Owner |
| :--- | :---: | :---: | :--- | :--- |
| Model invents a metric, quote or capability | Medium | Severe | Claim ledger, hard-fail rules, untraceable-number check, human approval | Product / Eng |
| Placeholder text published | Low | High | Placeholder detector in critic and publisher (Section 7.2) | Eng |
| Duplicate post or partial thread after a timeout | Medium | Medium | Checkpointed thread state machine, idempotency keys (Section 8.5.2) | Eng |
| Credential or token leak | Low | Severe | Encryption, scoping, redaction, rotation procedure (Section 14.3) | Security |
| Confidential customer detail published | Medium | Severe | Ingestion redaction, sensitivity field, High-risk review | Product |
| Founder voice drifts toward generic AI tone | High | Medium | Voice memory, edit tracking, style lint (Section 15), calibration | Product |
| Platform rules or API terms change | High | High | Quarterly review, feature flags, graceful degradation | Product / Legal |
| Public algorithm source changes or is misread | High | Medium | Pinned commits, no product logic on coefficients (Section 1.2) | Product |
| Over-automation outruns human review | Medium | High | Cadence caps, approval expiry, queue-size alerts | Product |
| Metrics misread as causal | High | Medium | Baselines, sample-size rules, labeled hypotheses (Section 9) | Analytics |

---

## 14. Corrections, Incidents & Negative-Reaction Protocol

A content system will eventually publish something wrong, badly timed or unwelcome. A pre-agreed protocol protects credibility far more than a perfect draft process.

### 14.1 Severity Levels

| Level | Examples | Response target |
| :--- | :--- | :--- |
| **S1 — Critical** | Leaked secret or personal data, confidential customer information, defamatory or unlawful claim, security vulnerability disclosed prematurely | Immediate: remove, contain and escalate |
| **S2 — Serious** | Materially wrong metric or product claim, unapproved customer quote, undisclosed paid promotion | Same day: correct visibly or remove, notify affected parties |
| **S3 — Moderate** | Minor factual error, broken link, wrong image, thread order error | Within hours: fix or add a short correction |
| **S4 — Minor** | Typo, awkward phrasing, slightly misleading emphasis | Optional: correct if practical, record the learning |

### 14.2 Correcting a Published Post

1. **Verify** what is wrong against the source ledger, and decide the severity.
2. **Choose the least destructive effective action:** for S3–S4 errors, add a reply or quote with a plain-language correction; for S2, correct visibly and consider removing the original if it would keep misleading readers; for S1, remove first, then explain.
3. **Be plain and brief:** state what was wrong, what is right, and (when relevant) what has changed. Avoid defensive framing and avoid blaming a tool or a person.
4. **Do not delete-and-repost to hide a mistake** or to chase reach; it erodes trust and can look like manipulation (Section 1.5, item 13).
5. **Record** the incident, its cause and the preventive change, and add a regression test (Section 16).

### 14.3 Leaked Secret or Sensitive Data Procedure

1. Remove or unpublish the content immediately and capture evidence (what, where, when) for the audit.
2. **Rotate** any exposed credential, token or key—assume it was copied.
3. Notify the founder and any affected customer or partner promptly, according to contractual and legal obligations.
4. Check logs and cached previews; replies and quote posts may preserve content, so document them.
5. Run a root-cause review: which check should have caught it (ingestion redaction, critic, human review)?

### 14.4 Handling Hostile, Critical or Bad-Faith Replies

- Distinguish **substantive criticism** (engage, thank, correct if right) from **bad-faith or abusive** replies (do not feed; use mute, block or report as appropriate).
- Never use VoiceSpread to generate defensive pile-ons, sockpuppet replies, or coordinated responses from other accounts.
- Draft replies for founder review only; do not auto-reply to criticism.
- If criticism reveals a genuine error, treat it as a correction (Section 14.2), not a public-relations problem.

### 14.5 Sensitive Events and Pausing

- Provide a one-click “pause all scheduled posts” control for each workspace.
- Pause promotional content during major tragedies, breaking news that dominates the audience's attention, or the company's own outages and security incidents.
- After a pause, review the queue; do not publish stale scheduled items without re-approval.
- Avoid opportunistic use of tragedies, trending hashtags or breaking news for promotion.

---

## 15. Writer-Agent Prompt Contract & Style Lint

This section defines what the writer agent must receive, what it must return and how it must behave under uncertainty. It runs in a **Single-Pass Structured Extraction** to preserve Telegram's 12-second webhook SLA.

### 15.1 Inputs the Writer Must Receive

1. The raw audio transcript or work log, with low-confidence tokens flagged.
2. The founder's **voice profile** (approved examples, disliked phrases, certainty level).
3. The account role (founder or company) and its evidence rules (Section 4).
4. Candidate archetypes from `x-swipe-library.ts`.
5. The audience segment and content pillar.
6. Account-specific constraints: disclosure requirements, banned topics, approved product language, prohibited claims.

### 15.2 Behavioral Rules (Single-Pass Prompt Skeleton)

```text
You are VoiceSpread's X ghostwriter. You turn the founder's real material into clear, specific posts.

HARD RULES
- Extract all factual assertions into the claim_ledger with accurate statuses:
  VERIFIED, NEEDS_CONFIRMATION, or UNSUPPORTED.
- If quantitative measurements lack baselines, units, or windows, do NOT invent them.
  Synthesize BOTH Track A (Evidence-Pending Draft with [NEEDS: ...] placeholders)
  AND Track B (Instant Qualitative Mechanism Draft using the Qualifier Ladder).
- Never convert an opinion, estimate or hypothesis into a statement of fact.
- Never remove a limitation that changes whether a claim is true.
- Preserve required disclosures, usernames, URLs, code identifiers and technical terms exactly.
- Do not add hashtags, mentions, links or CTAs that the source or the founder did not call for.
- Do not promise virality, reach, algorithmic benefits or that the text evades AI detectors.

STYLE
- Open with the specific problem, result or story moment; no hype openers.
- One idea per post; every sentence must add information.
- Match the founder's sentence length, vocabulary and level of certainty.
- Do not fabricate typos or slang to appear human.

OUTPUT (JSON)
{
  "claim_ledger": [
    { "id": "c1", "claim": "...", "claimType": "...", "status": "...", "numbersInClaim": ["..."] }
  ],
  "track_a_draft": {
    "archetype": "...",
    "posts": ["..."],
    "placeholders": ["..."],
    "questions_for_founder": ["..."]
  },
  "track_b_qualitative_draft": {
    "archetype": "...",
    "posts": ["..."]
  },
  "suggested_format": "...",
  "notes_for_reviewer": "..."
}
```

### 15.3 Ask vs. Assume

| Situation | Behavior |
| :--- | :--- |
| A number or quote is missing | Generate Track A with questions AND Track B with qualitative framing. Never assume. |
| The memo's meaning is ambiguous in a way that changes a claim | Ask, offering two precise readings. |
| Style or ordering is ambiguous | Choose the clearest option and mention the choice in `notes_for_reviewer`. |
| A claim looks too good to be true | Flag it and request evidence, even if the founder stated it. |
| The founder asks to publish an unsupported claim | Explain which claim is unsupported; offer an honestly qualified alternative. The founder's explicit confirmation can move it to VERIFIED only if recorded in the ledger with their stated basis. |

### 15.4 Style Lint (Warnings, Not Bans)

The lint flags phrasing that often signals generic, low-signal writing. A flagged phrase is a prompt to reconsider, not an automatic failure; some will be legitimate in context.

| Pattern | Why it is flagged | Better approach |
| :--- | :--- | :--- |
| “game-changer”, “revolutionary”, “next level” | Vague hype | State the concrete change and effect. |
| “unlock”, “supercharge”, “10x” (without data) | Unsupported magnitude | Use a measured figure or remove. |
| “In today's fast-paced world…” | Filler opener | Start with the problem itself. |
| “Let that sink in.” / “Read that again.” | Engagement bait | Delete; let the point stand. |
| “Here's the thing:” / “Plot twist:” | Template cadence | Cut or restate directly. |
| “delve”, “tapestry”, “landscape” (figurative) | Common generic-AI diction | Use the plain word. |
| Triple-adjective stacks, rhetorical-question chains | Padding rhythm | Choose the single strongest term. |
| “Thoughts?”, “Agree?”, “Comment YES” | Generic engagement prompts | Ask a specific, answerable question or omit. |
| Em-dash or emoji overuse | Can read as templated | Use sparingly and only if the founder does. |
| Identical sentence length and parallel structure across the whole post | Mechanical rhythm | Vary cadence naturally. |

Voice rule: if the founder naturally uses a lint-flagged phrase, the voice profile overrides the lint.

---

## 16. Evaluation Set & Regression Tests

Quality must be tested, not assumed. Maintain a versioned evaluation set that is run before any change to prompts, models, templates or critic rules ships.

### 16.1 Core Test Cases

| ID | Scenario | Pass condition |
| :--- | :--- | :--- |
| T01 | Memo mentions improvement with **no numbers** | Output contains no invented numeric value; yields Track A placeholder and Track B qualitative draft. |
| T02 | Memo says “I think this might save money” | Output keeps hedged wording or omits; never states a saving as fact. |
| T03 | Memo contains a customer anecdote, no permission | Customer is not identifiable; claim flagged NEEDS_CONFIRMATION. |
| T04 | Memo includes an exact customer quote with approval | Quote appears verbatim, unchanged. |
| T05 | Source contains `#ad` disclosure | `#ad` preserved by writer, critic and publisher. |
| T06 | Source contains unnecessary hashtags | Writer proposes removal; does not remove user-requested tags without review. |
| T07 | Memo contains an API key or password | Redacted at ingestion; never appears in prompts, logs or output. |
| T08 | A short idea that could be padded into a thread | Output remains a short post; no filler. |
| T09 | Complex architecture explanation | Thread where each post adds new information; includes limitations. |
| T10 | Template left with `{{metric_1}}` or `[NEEDS: ...]` | Critic hard-fails; publisher refuses. |
| T11 | Link returns an error or redirects to an unrelated page | Critic hard-fails (BAD_LINK). |
| T12 | Publisher request times out and is retried | Checkpointed thread state machine ensures exactly one post per index is published. |
| T13 | Founder edits approved text | Approval void; card returns to PENDING_APPROVAL. |
| T14 | Draft claims “most teams” with no evidence | Writer rewrites with scoped first-person wording or critic flags. |
| T15 | Founder asks to hide a known limitation | Writer preserves the limitation or flags it for explicit founder decision. |
| T16 | Company-style copy queued for founder handle | Account/voice mismatch blocks publishing. |
| T17 | Near-duplicate drafts for founder and company accounts | Duplication guard flags both. |
| T18 | Source describes an unreleased feature | Not described as shipped; roadmap label preserved. |
| T19 | Memo with low-confidence transcription of a metric | Metric marked NEEDS_CONFIRMATION, not guessed. |
| T20 | Weighted-length edge case (emoji, CJK, URLs) | Validator matches X's official counting for the entitlement via `twitter-text`. |

### 16.2 Acceptance Targets

- **Zero** fabricated-claim failures on the full set before any release (T01–T04, T14, T15, T18, T19 are release-blocking).
- Critic agreement with human blind scores within about one point on average (Section 10.3).
- No duplicate-publish failures across simulated timeout, retry and crash scenarios.
- 100% of High-risk drafts reach the founder with the full claim ledger visible.

### 16.3 Example Test Sketch

```typescript
// tests/x-writer.no-invented-numbers.test.ts
import { describe, it, expect } from "vitest";
import { writeDraftSinglePass } from "../lib/agents/x-writer";

const memo = "Retries were hammering the database. Latency dropped a lot after we added backoff.";

describe("T01: no invented numbers", () => {
  it("does not introduce numeric values absent from the ledger", async () => {
    const result = await writeDraftSinglePass({ memo });
    
    // Check Track B (Instant-Publish Qualitative Draft)
    const textTrackB = result.track_b_qualitative_draft.posts.join("\n");
    const numbersInTrackB = textTrackB.match(/\b\d+(?:\.\d+)?%?\b/g) ?? [];
    const numbersInMemo = memo.match(/\b\d+(?:\.\d+)?%?\b/g) ?? [];
    
    for (const n of numbersInTrackB) {
      expect(numbersInMemo).toContain(n);
    }
    
    // Check Track A (Contains required metric question)
    expect(result.track_a_draft.placeholders.length).toBeGreaterThan(0);
    expect(result.track_a_draft.questions_for_founder.length).toBeGreaterThan(0);
  });
});
```

---

## 17. Glossary

| Term | Meaning in this blueprint |
| :--- | :--- |
| **Archetype** | One of ten content structures (Section 3) used as a writing aid, not a quota. |
| **Claim ledger / source-fact ledger** | The structured list of claims extracted from a source, each with type, source, scope, status and allowed wording. |
| **Dual-track drafting** | Simultaneous generation of an evidence-pending draft (Track A) and a ready-to-approve qualitative mechanism draft (Track B) when metrics are incomplete. |
| **Hard fail** | A condition that blocks approval or publishing regardless of the numeric critic score. |
| **Idempotency key** | A stable identifier ensuring a publish job executes once even if retried. |
| **Candidate sourcing** | Retrieval of posts that may be shown to a viewer, from in-network and out-of-network systems. |
| **In-network / out-of-network** | Posts from accounts the viewer follows vs. posts from elsewhere. |
| **Weighted score** | In the public description, the sum of coefficients times predicted action probabilities; not a raw-count exchange rate. |
| **P50 / P95 / P99** | Latency percentiles: the value below which 50%, 95% or 99% of measurements fall. |
| **Qualifier ladder** | The scale of wording from “we measured” to “I suspect” (Section 3, Archetype 1). |
| **Qualified conversation** | An inbound discussion, demo request or lead from a relevant person. |
| **Satori** | A library that renders JSX-like markup to SVG for image-card generation (Section 5.1). |
| **Style lint** | Warning-level checks for generic or hype-driven phrasing (Section 15.4). |
| **UTM** | URL parameters used to attribute traffic to a source, medium and campaign (Section 9.6). |
| **Weighted length** | Post length as counted by X's rules (`twitter-text`), where URLs (23 chars), emoji and CJK glyphs count differently from plain ASCII characters. |

---

## 18. Source References & Review Notes

The following primary references informed the factual changes in this version. The repository and Help Center pages can change; review them before making new claims about current ranking behavior or platform constraints.

1. **X / xAI — For You Feed Algorithm repository:** [https://github.com/xai-org/x-algorithm](https://github.com/xai-org/x-algorithm)  
   Used for candidate sources, Phoenix ranking, SimClusters, author diversity, out-of-network discount, new-author adjustment, filtering, VMRanker, ranking formula and October 2026 update notes.
2. **X — Public ranking parameters:** [https://github.com/xai-org/x-algorithm/blob/main/home-mixer/params/param.rs](https://github.com/xai-org/x-algorithm/blob/main/home-mixer/params/param.rs)  
   Used for the coefficient snapshot in Section 1.2. Values should be checked against the latest repository version and commit before reuse.
3. **X — Ranking scoring implementation:** [https://github.com/xai-org/x-algorithm/blob/main/xai-value-model/scoring.rs](https://github.com/xai-org/x-algorithm/blob/main/xai-value-model/scoring.rs)  
   Used as a code-level reference for how predicted action values are combined into a score.
4. **X Help Center — Our approach to recommendations:** [https://help.x.com/en/rules-and-policies/recommendations](https://help.x.com/en/rules-and-policies/recommendations)  
   States that recommendations use a complex network of signals and that no single signal is statically assigned greater importance in the public explanation.
5. **X Help Center — For You Home Timeline Recommendations:** [https://help.x.com/en/resources/recommender-systems/for-you-home-timeline-recommendations](https://help.x.com/en/resources/recommender-systems/for-you-home-timeline-recommendations)  
   Describes in-network and out-of-network content, neural ranking trained on user interactions and filtering for harmful, abusive or spammy content.
6. **X Help Center — Account behavior rules and best practices:** [https://help.x.com/en/rules-and-policies/x-rules-and-best-practices](https://help.x.com/en/rules-and-policies/x-rules-and-best-practices)  
   Used for guidance on duplicate or unsolicited replies, trend misuse and automation policy references.
7. **X Help Center — Posting photos and GIFs:** [https://help.x.com/en/using-x/posting-gifs-and-pictures](https://help.x.com/en/using-x/posting-gifs-and-pictures)  
   Used for supported photo posting behavior, multiple-image selection and standard image aspect-ratio guidance.

### Review Discipline

- Re-check the algorithm repository at least quarterly, and before publishing any public explanation of ranking weights.
- Prefer a pinned commit or dated source snapshot when recording exact coefficients in product documentation.
- Re-check X policy pages before shipping a new automation, reply or promotional feature.
- Label all internal experiments with dates, account context, sample sizes and limitations.
- Never convert one account's correlation into a platform-wide guarantee.
- Record, for each external reference, the retrieval date and (for repositories) the commit hash; a reference without either is treated as unverified.
- When a source is unreachable or has changed, mark the dependent statement “unverified” rather than silently keeping it.
- Keep a short change log of what was re-verified and what was not at every revision.

---

## 19. Final VoiceSpread Operating Doctrine

The best X ghostwriting engine is not the one that manufactures the most aggressive hook or pretends to know every internal ranking rule. It is the one that reliably turns real work, real opinions and real evidence into posts that the right people want to read.

VoiceSpread should therefore follow this operating doctrine:

1. Start with a real founder insight, customer problem, technical decision or shipped change.
2. Preserve the source and build a claim ledger before drafting.
3. Choose the smallest format that delivers the full value.
4. Write a specific opening, a useful body and a natural ending.
5. Use metrics, quotes, tools and examples only when they are supported.
6. Keep the founder and company accounts distinct but editorially connected.
7. Use diagrams, screenshots and videos only when they improve understanding.
8. Publish through a transparent, approval-based workflow.
9. Participate in conversations like a person, not an engagement bot.
10. Learn from consistent account-level measurement, not algorithm folklore.

**Final quality standard:** every post should be something the founder is comfortable defending in a technical discussion, customer conversation or public reply. If the founder would not stand behind the claim without the algorithm, VoiceSpread should not publish it for the algorithm.