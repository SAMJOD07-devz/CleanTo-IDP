# CleanTO — Complete Project Implementation & Review Report

> **Project Name:** CleanTO (Decentralized Proof-of-Cleanup Protocol)  
> **Team:** Saumya GauravKumar Pandya · Vaibhav Bisaria · Harshit Mishra  
> **Guide:** Prof. Geetha S. — Department/School: SCOPE  
> **Repository:** `SAMJOD07-devz/CleanTo-IDP`  
> **Branch:** `develop2`  
> **Status:** 30% Milestone Integrated & Verified — Entering Phase 3 (see [PROJECT_STATUS_REPORT.md](file:///docs/PROJECT_STATUS_REPORT.md))  

---

## 1. Executive Summary

**CleanTO** is an end-to-end civic infrastructure platform that transforms physical municipal waste cleanup into cryptographic, verifiable on-chain environmental impact. By pairing computer vision with decentralized consensus, the system prevents "greenwashing" and fraudulent bounty claims through multi-layer verification:

1. **AI-Powered Deduplication & Delta Audit:** Employs perceptual hashing (pHash/dHash) and neural embeddings (CLIP) to catch image reuse and check location consistency, alongside a `cleanup_score` heuristic (to be replaced by a fine-tuned YOLOv8/TACO model in Phase 3).
2. **Validator Review (Single-Reviewer Live → DPoS in Phase 3):** Submissions with borderline AI confidence are routed to `flagged_review` for human review; Phase 3 expands this to randomized multi-validator DPoS consensus with staking and slashing.
3. **On-Chain Token Minting:** Approved cleanups trigger smart contract-backed `recordCleanup` calls to credit non-speculative CleanTO reward points.
4. **Phase 3 Additions (Planned):** Real IPFS storage (replacing local disk uploads), GPS distance cross-checks, fine-tuned YOLOv8/TACO scoring, full DPoS staking/slashing, and backend-wired redemption endpoints.

---

## 2. End-to-End Architecture Overview

```mermaid
graph TD
    User([Citizen Contributor]) -->|1. Upload Before / After Photos| FE[React 18 + Vite Frontend :3000]
    FE -->|2. POST /submit| Flask[Flask REST API :5000]
    
    subgraph AI Service Engine
        Flask -->|3. check_duplicate & cleanup_score| AI[ai-service/duplicate_detector.py]
        AI -->|pHash + dHash + CLIP| Dup[Deduplication & Location Check]
        AI -->|Object-Count Heuristic → YOLOv8/TACO in Phase 3| Delta[Cleanup Score Evaluator]
        Dup --> Hashes[(submission_hashes.json)]
    end

    subgraph Consensus & Database
        Flask --> DB[(SQLite: cleanto.db)]
        Flask -->|Borderline Cases: flagged_review| DPoS[Validator Queue / Phase 3 DPoS]
    end

    subgraph Blockchain Layer
        Flask -->|4. recordCleanup| NodeSvc[Contract Microservice :8546]
        NodeSvc -->|Ethers.js / Hardhat| Contract[CleanTOReward / CleanTORewards]
    end

    Contract -->|5. Credit CleanTO Points| Wallet[User Balance]
```

---

## 3. Comprehensive Implementation History (From Start to Present)

### Phase 1 — Blockchain & Smart Contract Foundation
- **CleanTO Reward Contracts (`CleanTOReward.sol`, `CleanTORewards.sol`):** On-chain utility reward ledger with `recordCleanup` and balance view functions (`getBalance` / `balanceOf`).
- **Contract Service (`blockchain/scripts/contract_service.js`):** Lightweight Node.js microservice running on port `8546` that exposes HTTP endpoints for checking balances and recording cleanups on the local Hardhat testnet.
- **Python Bridge (`blockchain/blockchain_bridge.py`, `backend/blockchain_service.py`):** Connects Flask backend approvals to the contract microservice.

### Phase 2 — Multi-Modal AI Verification Service
- **Perceptual Deduplication & Scoring (`ai-service/duplicate_detector.py`):**
  - **pHash & dHash:** Fast Hamming-distance screening (detects re-uploaded, cropped, or compressed images).
  - **Neural Embeddings (CLIP):** Cosine similarity for near-duplicate screening and basic before/after location consistency.
  - **Cleanup Score (`compute_cleanup_score`):** Currently uses a pretrained object-count heuristic (scheduled for replacement by a fine-tuned YOLOv8/TACO model in Phase 3).
  - **Dynamic Hash Registry (`submission_hashes.json`):** Persistent audit log containing hashes, filenames, and ISO UTC timestamps (`submission_time`).

### Phase 3 (Current 30% Backend & Validator Flow) — Backend API & Data Integrity Layer
- **Flask REST API (`backend/app.py`):** Endpoints for `/submit`, `/submissions`, `/submissions/<id>`, `/validator/queue`, `/validator/review`, `/users/<id>/balance`, `/uploads/<filename>`, and `/health`.
- **Database Architecture (`backend/db.py`):** SQLite schema (`cleanto.db`) covering `users` and `submissions` with automatic column migration checks.
- **Single-Reviewer Validator Flow:** Borderline submissions (`flagged_review`) are queued for human review; approval triggers on-chain `recordCleanup` and credits user balance. *(Multi-validator DPoS consensus, staking, slashing, IPFS storage, and GPS checks are scoped for Phase 3 — see [docs/PROJECT_STATUS_REPORT.md](file:///docs/PROJECT_STATUS_REPORT.md)).*

### Phase 4 (30% Frontend) — Frontend Web Application
- **Stack:** React 18, Vite, Tailwind CSS, Framer Motion, Three.js / React Three Fiber, Lucide Icons, React Router.
- **Design System:** "Audited Ledger" aesthetic featuring warm civic tones (Cream `#F7F5F0`, Charcoal `#171717`, Coral Orange `#E84C32`, Olive `#4D5737`).
- **Pages & Modules:**
  - **Landing Page (`LandingPage.jsx`):** Interactive hero with real before/after proof comparison, live counters, 5-step verification workflow, and recent audited ledger entries.
  - **Submit Page (`SubmitPage.jsx`):** Before/after photo upload wired to `POST /submit`.
  - **Validator Dashboard (`ValidatorPage.jsx`):** Live queue wired to `GET /validator/queue` and `POST /validator/review` (to be expanded for multi-validator DPoS in Phase 3).
  - **User Dashboard (`DashboardPage.jsx`):** Real CleanTO balance and submission history via `GET /users/<id>/balance` and `GET /submissions`.
  - **Redemption Page (`RedeemPage.jsx`) & About Page (`AboutPage.jsx`):** UI currently using mock offer data (backend wiring planned for Phase 3).
  - **Dev Drawer (`DevDrawer.jsx`) & 3D Intro (`IntroScene.jsx`):** Debugging tools and interactive WebGL intro sequence.

---

## 4. What Was Built for THIS Specific Review

This milestone focused on **backend-frontend harmonization, automated testing, real photographic evidence, landing page elevation, and an interactive 3D WebGL introduction experience**:

### A. Backend & AI Service Harmonization
1. **SQLite Migration Bug Resolution:** Fixed an operational SQLite error in [`backend/db.py`](file:///backend/db.py) where `ALTER TABLE ADD COLUMN updated_at` failed on pre-existing columns. Added an explicit `PRAGMA table_info()` guard.
2. **Idempotent Automated Test Suite:** Fixed unique constraint collisions in [`backend/test_api.py`](file:///backend/test_api.py) by generating dynamic UUID test users, ensuring clean runs on repeated test executions.
3. **Python Environment Fix:** Configured Windows User PATH and [`.vscode/settings.json`](file:///.vscode/settings.json) to eliminate IDE interpreter warnings.
4. **All Test Suites Passing:**
   - `py ai-service/test_duplicate_detector.py` -> **6/6 Tests Passing**
   - `py backend/test_api.py` -> **6/6 Tests Passing**

### B. ISO Timestamps in AI Submission Hashes
1. Enhanced [`ai-service/submission_hashes.json`](file:///ai-service/submission_hashes.json) to store full ISO UTC timestamps (`submission_time`) for all historical submissions.
2. Updated [`ai-service/duplicate_detector.py`](file:///ai-service/duplicate_detector.py) to dynamically attach timestamps on hash generation and return them in duplicate query matches.

### C. Landing Page Visual Polish Pass (`LandingPage.jsx`)
1. **Real Waste Cleanup Imagery:** Replaced generic nature/plant photos with real before-and-after littered site imagery (`cleanup_before.jpg` vs `cleanup_after.jpg`) with an interactive Before/After toggle and split view.
2. **Typography Polish:** Redesigned the hero heading into a balanced 2-line institutional headline:
   > *"Turn Physical Waste into Verifiable On-Chain Impact."*
3. **Elevated 3-Stat Evidence Card:**
   - Circular progress ring displaying **88% AI Delta Reduction**.
   - Verified Unique badge for **0.02 pHash Match**.
   - Coral orange accent badge for **+45.0 CleanTO Reward Issued**.
4. **Trust Signals:** Integrated line icons for GPS UTC locks, pHash deduplication, and DPoS stake security.
5. **Component Styling:** Replaced generic drop shadows with layered elevation tokens (`shadow-[0_12px_36px_rgba(23,23,23,0.08)]`).

### D. Interactive 3D Intro Animation (`IntroScene.jsx`)
Built an interactive 3D WebGL simulation powered by **Three.js** and **React Three Fiber**:
1. **Civic Dustbin Model:**
   - Polished aluminum upper rim with an open hollow aperture where flying debris funnels.
   - Architectural vertical slats, weighted pedestal base, and CleanTO signature coral accent band.
   - Front embossed recycling badge.
   - Hinged hooded canopy lid that starts open and snaps shut with an authoritative thud upon capture.
   - Swirling green interior energy vortex.
2. **Cinematic Impact Shockwave:**
   - 3D expanding concentric shockwave ring synchronized with lid snap.
   - Camera micro-shake effect during capture impact.
   - Radial lens bloom vignette transition.
3. **Tapered Warp Streaks:**
   - Procedural cone geometries with glowing heads (`emissiveIntensity: 3.5`) that taper back to needle points and stretch during acceleration.
4. **Atmospheric Space & Depth:**
   - Volumetric exponential space fog (`fogExp2`) preventing flat black voids.
   - 350-particle drifting starfield with subtle rotation and multi-light rim illumination.
5. **Hero Overlay & Legibility:**
   - Headline: *"From scattered waste to verified impact."*
   - Radial dark backdrop scrim ensuring 100% text legibility over moving 3D objects.
   - Orbital clearance radius pushing debris outward so it frames the headline instead of occluding it.
   - Action button: `Begin Cleanup Sequence →`.
6. **Smart Refresh Tracking:**
   - In-memory lifecycle in [`App.jsx`](file:///frontend/src/App.jsx) guarantees the 3D Intro **plays on every browser refresh (F5)**, while preserving instant SPA routing between internal pages.
   - One-click replay button added to the **Dev Drawer** (`Ctrl+Shift+D`).

### E. Git & Branch Hygiene
- All changes cleanly committed to commit `3d12a5b`.
- Pushed strictly to **`develop2`** on GitHub:
  ```bash
  git push origin develop2
  # 88c2747..3d12a5b  develop2 -> develop2
  ```

---

## 5. Live Service Status & Verification Matrix

| Component | Port / Command | Status | Verification Check |
| :--- | :--- | :--- | :--- |
| **Flask Backend API** | `http://127.0.0.1:5000` | **Running** (Daemon) | `py app.py` |
| **Blockchain Service** | `http://localhost:8546` | **Running** (Daemon) | `node scripts/contract_service.js serve 8546` |
| **Frontend Dev Server** | `http://localhost:3000` | **Running** (Daemon) | `npm run dev` (Vite 6) |
| **Backend Test Suite** | `py backend/test_api.py` | **Passed (6/6)** | 100% passing tests with isolated UUIDs |
| **AI Deduplication Suite**| `py ai-service/test_duplicate_detector.py`| **Passed (6/6)** | pHash, CLIP, and timestamps verified |
| **Production Build** | `npm run build` | **Passed (0 Errors)**| 2,651 modules transformed cleanly |

---

## 6. How to Run and Demo the Application

1. **Open the App in Browser:**
   Visit **[http://localhost:3000](http://localhost:3000)**.
2. **Experience the 3D Intro:**
   - Watch the floating procedural plastic bottles, cups, and bags orbit in 3D deep space.
   - Click **`Begin Cleanup Sequence`** to initiate the warp jump, funneling debris into the civic bin with lid slam, shockwave, and flash.
   - Refresh the page (**F5**) anytime to replay the intro, or press **`Ctrl+Shift+D`** to open the Dev Drawer and click **Replay 3D Intro**.
3. **Explore the Polished Landing Page:**
   - Toggle the Before/After photo comparison slider on the hero audit evidence placard.
   - Review the live impact stats, 5-step consensus process, and public ledger table.
4. **Test the API & AI Service:**
   ```powershell
   # Run Backend API tests
   py backend/test_api.py

   # Run AI Deduplication tests
   py ai-service/test_duplicate_detector.py
   ```
