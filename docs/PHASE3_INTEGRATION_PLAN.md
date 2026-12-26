# CleanTO — Integration Plan (Phase 3)

> **Focus:** Connecting DPoS, IPFS, and the Fine-Tuned Model  
> **Team:** Saumya GauravKumar Pandya · Vaibhav Bisaria · Harshit Mishra  
> **Guide:** Prof. Geetha S. — Department/School: SCOPE  

---

## 1. Purpose

Phase 3 connects three new, more complex pieces — **full DPoS consensus**, **IPFS storage**, and the **fine-tuned litter-scoring model** — into the already-working pipeline from Phase 2. This is the highest integration-risk phase so far, since each piece touches more than one engineer's area. This document fixes the updated contracts and the order of integration before implementation starts.

---

## 2. Updated Interface Contract

These additions extend (not replace) the Phase 2 contract. Existing endpoints keep their Phase 2 shape unless noted.

| Endpoint / Function | Change | Shape |
| :--- | :--- | :--- |
| `POST /submit` | Now stores images via IPFS instead of local disk | Response adds: `"before_cid": string, "after_cid": string` |
| `GET /validator/queue` | Now returns multiple assigned validators per submission | Adds: `"assigned_validators": [string], "votes": [{"validator_id": string, "decision": string}]` |
| `POST /validator/review` | Unchanged request shape; now contributes to a consensus rather than a final decision | Response adds: `"consensus_status": "pending" \| "approved" \| "rejected"` |
| `POST /blockchain/slash` *(internal)* | **New** — called by backend when fraud is proven on an already-approved submission | `{ "validator_id": string, "submission_id": string }` |
| `GET /redeem/offers` | **New** | Returns: `[{ "offer_id": string, "partner_name": string, "cleanup_cost": number, "category": string }]` |
| `POST /redeem` | **New** | Request: `{ "user_id": string, "offer_id": string }`<br>Response: `{ "success": boolean, "new_balance": number }` |
| `cleanup_score` *(within `/submit` response)* | Now produced by the fine-tuned YOLOv8/TACO model instead of the placeholder heuristic | Same field name and type — threshold values will need re-tuning (see Section 4) |

---

## 3. Integration Order — Why It Matters This Phase

Unlike Phase 2, these three additions are interdependent enough that order matters. Build and test in roughly this sequence:

1. **IPFS integration first (Backend):** This changes how every submission's images are referenced, so it should land before multi-validator UI work depends on image URLs.
2. **Fine-tuned model swap (AI), in parallel with step 1:** Independent of IPFS, but its new score range must be shared with Backend before thresholds are re-tuned.
3. **Multi-validator assignment and consensus (Backend + Frontend/Blockchain):** Build once IPFS image references are stable, so the validator dashboard can display real image CIDs from the start rather than being retrofitted.
4. **Staking and slashing (Frontend/Blockchain contract + Backend trigger):** Build last, since it depends on the consensus outcome from step 3 being reliable first.
5. **Redemption module (Backend + Frontend):** Independent of the above; can be built in parallel by whoever has capacity once their primary task is stable.

---

## 4. Threshold Re-Tuning Note

The current `pass` / `flagged_review` / `fail` threshold bands were tuned against the Phase 2 placeholder heuristic's score range. Once the fine-tuned YOLOv8/TACO model is swapped in, its score distribution will likely differ — the AI engineer should re-test against the existing sample image set (plus any new TACO-derived test cases) and share updated threshold values with the backend engineer before the multi-validator flow is finalized, since `flagged_review` volume directly affects how much validator review load the system generates.

---

## 5. End-to-End Testing Plan

Once all three additions are merged into `develop`, run this test matrix before considering Phase 3 complete:

| Test Case | Expected Outcome |
| :--- | :--- |
| Genuine, unique before/after pair | Auto-pass, CleanTO issued, image CIDs retrievable from IPFS |
| Exact duplicate image resubmission | `fail_duplicate`, no reward issued |
| Lightly edited duplicate (cropped/recompressed) | `fail_duplicate` (perceptual hash should still catch it) |
| Mismatched location before/after pair | `fail_location_mismatch` or `flagged_review` depending on severity |
| Borderline cleanup score | `flagged_review`, routed to multiple randomly assigned validators |
| Majority validator approval on a flagged case | `consensus_status: approved`, CleanTO issued, recorded on-chain |
| A validator's approved submission later proven fraudulent | Slashing triggered, validator reputation reduced, reflected in their eligibility for future assignments |
| Redemption with sufficient balance | Balance deducted, redemption recorded, offer marked redeemed |
| Redemption with insufficient balance | Rejected with a clear error, no balance change |

---

## 6. Communication Cadence This Phase

- **Start of phase:** Short sync to confirm the updated interface contract in Section 2 before anyone starts implementation.
- **Mid-phase checkpoint:** Once IPFS and the fine-tuned model are both ready, re-confirm thresholds (Section 4) before multi-validator work finalizes.
- **End-of-phase test session:** Run the full end-to-end test matrix (Section 5) together before the phase is considered done, rather than each person testing their own piece in isolation.
