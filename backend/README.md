# CleanTO Backend (30% Milestone → Phase 3)

Flask REST API and persistence layer connecting the AI verification pipeline, SQLite database, human validator workflow, and local smart contract ledger.

> **Phase 3 Planning:** See [PHASE3_INTEGRATION_PLAN.md](file:///docs/PHASE3_INTEGRATION_PLAN.md) and [PHASE3_WORK_DISTRIBUTION.md](file:///docs/PHASE3_WORK_DISTRIBUTION.md) for upcoming DPoS, IPFS, GPS, and Redemption changes.

---

## 1. Setup & Installation

Navigate to the `backend` folder and install dependencies:

```bash
cd backend
pip install -r requirements.txt
```

---

## 2. Run the Backend Server

```bash
python app.py
```
The server will start at: `http://localhost:5000` (or `http://127.0.0.1:5000`).

---

## 3. Run Automated Tests

Run the self-contained automated test suite validating all milestone contracts and workflows:

```bash
python test_api.py
```

---

## 4. API Endpoints Contract

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/submit` | `POST` | Upload multipart `before` and `after` images. Runs AI checks, routes to auto-pass + blockchain reward, flagged review, or duplicate/location failure. |
| `/submissions/<id>` | `GET` | Retrieve complete details of a submission (scores, verdict, blockchain tx hash). |
| `/submissions` | `GET` | List recent submissions. |
| `/validator/queue` | `GET` | List all submissions currently awaiting human reviewer verdict (`flagged_review`). |
| `/validator/review` | `POST` | Review a flagged submission (`approve` or `reject`). Triggers blockchain reward on approval. |
| `/users/<id>/balance` | `GET` | Get real CleanTO balance and verified cleanup count (smart contract / database mirror). |
| `/health` | `GET` | Health check endpoint. |

---

## 5. Developer CLI Testing Tool (`dev_test.py`)

Test the complete flow without opening the frontend:

```bash
# 1. Test auto-pass submission and reward
python dev_test.py submit-pass usr_demo

# 2. Test duplicate detection
python dev_test.py submit-dup usr_demo

# 3. Check validator queue
python dev_test.py queue

# 4. Review a flagged submission (approve / reject)
python dev_test.py review <submission_id> approve

# 5. Check user balance
python dev_test.py balance usr_demo
```

---

## 6. Database Schema (SQLite: `cleanto.db`)

* **`User`**:
  * `id` (TEXT PRIMARY KEY)
  * `name` (TEXT)
  * `balance` (REAL)
  * `cleanup_count` (INTEGER)
* **`Submission`**:
  * `id` (TEXT PRIMARY KEY)
  * `user_id` (TEXT)
  * `before_path` (TEXT)
  * `after_path` (TEXT)
  * `verdict` (TEXT) — `pass`, `fail_duplicate`, `fail_location_mismatch`, `flagged_review`, `approved_by_validator`, `rejected_by_validator`
  * `similarity_score` (REAL)
  * `cleanup_score` (REAL)
  * `tx_hash` (TEXT)
  * `reward_amount` (REAL)
  * `created_at` (TIMESTAMP)
  * `updated_at` (TIMESTAMP)

---

## 7. Phase 3 Planned Extensions

The Phase 2/30% endpoints above remain backward-compatible and are extended in Phase 3 with:

| Area | Planned Change | Contract / Notes |
| :--- | :--- | :--- |
| **IPFS Storage** | Replace local `uploads/` disk storage with real IPFS upload/pinning | `POST /submit` response adds `"before_cid": string, "after_cid": string` |
| **GPS Cross-Check** | Check distance between before/after GPS coordinates alongside AI scene similarity | Flags large unexplained location jumps |
| **Multi-Validator DPoS** | Randomly assign $N$ validators (e.g., 3) and aggregate majority/threshold consensus | `GET /validator/queue` adds `assigned_validators`, `votes`; `POST /validator/review` adds `consensus_status` (`pending \| approved \| rejected`) |
| **Slashing Trigger** | Penalize validators when an approved submission is later proven fraudulent | Internal `POST /blockchain/slash` (`{ "validator_id", "submission_id" }`) + reputation update |
| **Redemption** | Real offer catalog and CleanTO balance deduction | `GET /redeem/offers`, `POST /redeem` (`{ "user_id", "offer_id" }` → `{ "success", "new_balance" }`) |
| **Threshold Re-Tuning** | Re-tune `pass` / `flagged_review` / `fail` bands | Coordinated with AI Engineer once fine-tuned YOLOv8/TACO `cleanup_score` lands |
