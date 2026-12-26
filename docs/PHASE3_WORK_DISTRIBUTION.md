# CleanTO — Work Distribution (Phase 3)

> **Focus:** Task Ownership for the Next Development Phase  
> **Team:** Saumya GauravKumar Pandya · Vaibhav Bisaria · Harshit Mishra  
> **Guide:** Prof. Geetha S. — Department/School: SCOPE  

---

## 1. Purpose

This document assigns Phase 3 tasks across the three engineers, building directly on each person's existing ownership from the 20%/30% milestones. Continue owning your existing modules — these are additions, not a reassignment.

---

## 2. Backend Engineer

### New tasks this phase
- Build **multi-validator assignment logic**: randomly assign $N$ validators (e.g., 3) to each flagged submission instead of routing to a single reviewer.
- Implement **consensus aggregation**: a submission is approved/rejected based on majority or threshold agreement among assigned validators, not a single decision.
- Implement the **slashing trigger**: when a submission a validator approved is later proven fraudulent, call the blockchain layer's slash function and update that validator's reputation score.
- Build **redemption endpoints**: `GET /redeem/offers` (list available offers), `POST /redeem` (redeem CleanTO for an offer, deduct balance, record the redemption).
- Replace local file storage in the submission pipeline with **real IPFS upload calls** (via a pinning service API or local IPFS node), storing the returned CID instead of a local file path.
- Add a **GPS distance check** between before/after coordinates as an additional signal alongside the AI's scene-similarity check, flagging large unexplained location jumps.

### Carried over from Phase 2
- Maintain and bugfix the existing `/submit`, `/submissions/{id}`, `/validator/queue`, `/validator/review`, and `/users/{id}/balance` endpoints as other modules integrate against them.

---

## 3. Frontend & Blockchain Engineer

### New tasks this phase
- Extend the **smart contract** with `stake()`, `slash()`, and a multi-validator consensus recording function — or, if simpler, keep consensus logic off-chain in the backend and have the contract only record the final outcome plus stake/slash state changes.
- Update the **Validator Dashboard** to show all validators assigned to a submission, each one's individual vote, and the current consensus status — not just a single approve/reject button.
- Wire the **Redemption page** to the new real backend endpoints (`GET /redeem/offers`, `POST /redeem`), replacing the mock offer data used at 20%/30%.
- Support **IPFS-hosted URLs/CIDs** in the frontend's image display components, since images will no longer be served from local backend storage.

### Carried over / stretch goals
- Continue refining the 3D intro animation only if the above functional work is on track — do not let it take priority over the DPoS/redemption work this phase.
- Maintain the existing landing, dashboard, and submit page functionality as other modules change underneath them.

---

## 4. AI Engineer

### New tasks this phase
- **Fine-tune YOLOv8** on the TACO litter dataset to produce a real `cleanup_score`, replacing the current pretrained-object-count placeholder heuristic.
- **Evaluate** the fine-tuned model's accuracy and document a short evaluation report (precision/recall or similar) for the project report.
- Improve the **location-consistency check's robustness** — consider combining CLIP similarity with simpler structural checks (e.g., background feature matching) to reduce false negatives on genuine submissions.
- **Re-tune** the `pass` / `flagged_review` / `fail` threshold bands now that a real `cleanup_score` is available, since the placeholder heuristic's thresholds will not directly transfer.

### Carried over from Phase 2
- Maintain the existing duplicate-detection and verdict function as the backend's multi-validator and GPS-check logic builds around it.

---

## 5. Shared Responsibilities This Phase

- All three agree on the updated interface contract (see [PHASE3_INTEGRATION_PLAN.md](file:///docs/PHASE3_INTEGRATION_PLAN.md)) before starting implementation — the multi-validator and redemption endpoints are new surface area that all three touch.
- All three participate in end-to-end testing once DPoS, IPFS, and the fine-tuned model are integrated — this is the most integration-risk-heavy phase so far.
- All three keep [PROJECT_STATUS_REPORT.md](file:///docs/PROJECT_STATUS_REPORT.md)'s "Current Status Snapshot" table updated as tasks complete, so the next review's claims stay accurate.
