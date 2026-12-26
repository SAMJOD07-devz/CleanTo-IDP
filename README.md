# CleanTO

**CleanTO** is an AI-powered waste cleanup verification and blockchain reward platform (IDP Project — SCOPE). It transforms physical municipal and community waste cleanups into verifiable on-chain impact using perceptual deduplication, computer vision scoring, validator consensus, and non-speculative CleanTO reward points.

- **Team:** Saumya GauravKumar Pandya · Vaibhav Bisaria · Harshit Mishra
- **Guide:** Prof. Geetha S. (Department/School: SCOPE)
- **Current Milestone:** 30% Milestone Complete — Entering **Phase 3** (DPoS, IPFS, & Fine-Tuned YOLOv8/TACO Integration)

---

## Repository Structure

```text
CleanTO/
├── ai-service/    # AI verification: pHash + CLIP duplicate detection, location consistency, cleanup scoring
├── backend/       # Flask REST API, SQLite persistence, validator queue, blockchain bridge client
├── blockchain/    # Hardhat EVM smart contracts (CleanTOReward/CleanTORewards) & contract HTTP service
├── frontend/      # React 18 + Vite + Tailwind + Three.js 3D intro web client
├── docs/          # Phase 3 planning & status documentation
└── README.md
```

---

## Documentation Index

- **Phase 3 Planning & Status:**
  - [Project Status Report (Phase 3 Entry Point)](file:///docs/PROJECT_STATUS_REPORT.md) — Completed (20%/30%), Current Status Snapshot, Phase 3 Scope, and Risks
  - [Phase 3 Integration Plan](file:///docs/PHASE3_INTEGRATION_PLAN.md) — Updated interface contracts, integration order, threshold re-tuning, and E2E test matrix
  - [Phase 3 Work Distribution](file:///docs/PHASE3_WORK_DISTRIBUTION.md) — Task ownership across Backend, Frontend & Blockchain, and AI engineers
  - [Project Implementation & Review Report](file:///PROJECT_IMPLEMENTATION_REVIEW.md) — Detailed technical walkthrough and 30% milestone review summary
- **Module Guides:**
  - [AI Service README](file:///ai-service/README.md)
  - [Backend README](file:///backend/README.md)
  - [Blockchain README](file:///blockchain/README.md)
  - [Frontend README](file:///frontend/README.md)

---

## Quickstart (Local Development)

Run each service in a separate terminal:

1. **Blockchain Contract Service (`:8546`):**
   ```bash
   cd blockchain
   npm install
   node scripts/contract_service.js serve 8546
   ```

2. **Flask Backend API (`:5000`):**
   ```bash
   cd backend
   pip install -r requirements.txt
   python app.py
   ```

3. **Frontend Web App (`:3000`):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Running Automated Tests

```bash
# AI deduplication & scoring tests
python ai-service/test_duplicate_detector.py

# Backend API integration tests
python backend/test_api.py
```
