# CleanTO — Project Status Report (Phase 3 Entry Point)

> **Project:** CleanTO — Work Completed vs. Work Remaining  
> **Team:** Saumya GauravKumar Pandya · Vaibhav Bisaria · Harshit Mishra  
> **Guide:** Prof. Geetha S. — Department/School: SCOPE  

---

## 1. Purpose

This report summarizes what has been built across the 20% and 30% milestones, and scopes the remaining work for **Phase 3** — the push toward the next review. It is meant to be read alongside [PHASE3_WORK_DISTRIBUTION.md](file:///docs/PHASE3_WORK_DISTRIBUTION.md) and [PHASE3_INTEGRATION_PLAN.md](file:///docs/PHASE3_INTEGRATION_PLAN.md).

---

## 2. Completed — 20% Milestone

- **AI:** Duplicate/near-duplicate image detection using pretrained perceptual hashing (pHash) and CLIP embedding similarity, tested on sample genuine/duplicate/edited-duplicate image pairs.
- **Backend:** `POST /submit` and `GET /submissions/{id}` endpoints, SQLite database with `User` and `Submission` tables, CORS enabled.
- **Frontend:** Full multipage UI shell (landing page with hero/stats/how-it-works, submit page, dashboard, validator dashboard, redemption page, about page) — only the submit flow was functionally wired at this stage, using a mock toggle for demo purposes.
- **Blockchain:** Minimal smart contract on a local testnet with a `recordCleanup` function, manually callable and demoable.

---

## 3. Completed — 30% Milestone

- All mock/demo toggles removed from user-facing UI; frontend calls the real backend, and backend calls the real AI function end-to-end.
- AI verdict extended beyond `pass`/`fail`/`duplicate`: added a location-consistency check (CLIP similarity between before/after images) and a rough numeric `cleanup_score` using a pretrained object-count heuristic.
- Introduced a single-reviewer validator step: borderline submissions route to a `"flagged_review"` state; one reviewer can approve/reject via a real endpoint (`GET /validator/queue`, `POST /validator/review`).
- Blockchain contract wired into the real approval flow: an approved submission triggers `recordCleanup`, and the dashboard displays the real resulting CleanTO balance via `GET /users/{id}/balance`.
- Frontend visual polish pass completed (hero imagery, stat card hierarchy, CTA consistency, icon standardization, depth/shadows).
- 3D plastic-to-bin intro animation built and refined (debris field, click-to-warp sequence, bin impact, warp rings, tapered glow trails).

---

## 4. Current Status Snapshot

> [!NOTE]
> All three engineers keep this table updated as Phase 3 tasks complete so review claims stay accurate.

| Component | Status | Notes |
| :--- | :--- | :--- |
| Duplicate detection (pHash + CLIP) | Working | Pretrained, no training required |
| Location-consistency check | Working (basic) | CLIP similarity only; no GPS cross-check yet |
| Cleanup magnitude scoring | Placeholder heuristic | Pretrained object-count proxy; not yet the fine-tuned TACO/YOLOv8 model |
| Backend submission pipeline | Working | `/submit`, `/submissions/{id}` live |
| Single-reviewer validator flow | Working | One reviewer only — not yet multi-validator DPoS |
| Blockchain `recordCleanup` + balance read | Working (local testnet) | Not yet connected to staking/slashing |
| Full DPoS (staking, slashing, randomized multi-validator) | Not started | Planned for Phase 3 |
| IPFS storage | Not started — using local file storage | Planned for Phase 3 |
| Fine-tuned litter-scoring model (YOLOv8 + TACO) | Not started | Planned for Phase 3 |
| Redemption module | Frontend UI only, mock data | Backend wiring planned for Phase 3 |
| GPS-spoofing cross-checks | Not started | Planned for Phase 3 (basic distance/sanity checks) |

---

## 5. Remaining Work — Phase 3 Scope

Phase 3 is about closing the gap between the current working prototype and a fuller, more fraud-resistant system, without yet attempting the full production-scale design from the original PRD (IPFS pinning at scale, multi-city validator pools, etc. remain later-phase items).

1. **Full DPoS consensus:** Randomized assignment of multiple validators per flagged submission, on-chain or backend-tracked staking, and slashing logic triggered on proven fraud.
2. **Real IPFS integration:** Replace local file storage with real IPFS integration for before/after images and evidence.
3. **Fine-tuned YOLOv8:** Fine-tune YOLOv8 on the TACO litter dataset to replace the current placeholder cleanup-scoring heuristic with a real trained model.
4. **GPS-based cross-checks:** Add distance between before/after coordinates and basic spoofing sanity checks alongside the existing scene-similarity check.
5. **Redemption wiring:** Wire the redemption page to real backend endpoints (list offers, redeem CleanTO, deduct balance) instead of mock data.
6. **Multi-validator dashboard:** Update the validator dashboard to reflect multi-validator assignment and consensus status, not just a single reviewer's decision.
7. **End-to-end regression testing:** Test across all three fraud paths (genuine, duplicate, staged/location-mismatched) plus consensus, slashing, and redemption after the above changes.

---

## 6. Risks and Dependencies

- **Full DPoS logic** is the most complex remaining piece — it touches backend (assignment/consensus), blockchain (staking/slashing contract functions), and frontend (validator UI) simultaneously, so it carries the highest integration risk this phase.
- **Fine-tuning YOLOv8 on TACO** requires GPU time and dataset preparation — should start early in the phase rather than being left to the end.
- **IPFS integration** depends on a reliable pinning service or local IPFS node being available during development and on presentation day.
- As in previous phases, **deferred items should be stated explicitly** in the review rather than implied as complete — this has worked well for credibility in Review II and should continue.
