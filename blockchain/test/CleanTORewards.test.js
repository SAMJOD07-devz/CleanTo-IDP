const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CleanTORewards Contract", function () {
  let CleanTORewards;
  let contract;
  let owner;
  let recorder;
  let contributor;
  let unauthorizedUser;

  beforeEach(async function () {
    [owner, recorder, contributor, unauthorizedUser] = await ethers.getSigners();
    CleanTORewards = await ethers.getContractFactory("CleanTORewards");
    contract = await CleanTORewards.deploy();
    await contract.waitForDeployment();
  });

  it("should deploy with owner as initial recorder", async function () {
    expect(await contract.owner()).to.equal(owner.address);
    expect(await contract.authorizedRecorder()).to.equal(owner.address);
    expect(await contract.balanceOf(contributor.address)).to.equal(0);
  });

  it("should record a cleanup and credit CleanTO balance when called by owner", async function () {
    const score = 88;
    const tx = await contract.recordCleanup(contributor.address, score);
    await tx.wait();

    expect(await contract.balanceOf(contributor.address)).to.equal(score);
    expect(await contract.cleanupCount(contributor.address)).to.equal(1);
    expect(await contract.totalIssued()).to.equal(score);
  });

  it("should emit CleanupRewardRecorded event on recording", async function () {
    const score = 92;
    await expect(contract.recordCleanup(contributor.address, score))
      .to.emit(contract, "CleanupRewardRecorded")
      .withArgs(contributor.address, score, score, score, (val) => val > 0);
  });

  it("should revert if called by an unauthorized address", async function () {
    await expect(
      contract.connect(unauthorizedUser).recordCleanup(contributor.address, 75)
    ).to.be.revertedWith("CleanTORewards: caller is not authorized to record cleanups");
  });

  it("should revert if user is zero address", async function () {
    await expect(
      contract.recordCleanup(ethers.ZeroAddress, 75)
    ).to.be.revertedWith("CleanTORewards: cannot reward the zero address");
  });

  it("should allow owner to assign a new authorized recorder and let recorder record cleanups", async function () {
    await contract.setAuthorizedRecorder(recorder.address);
    expect(await contract.authorizedRecorder()).to.equal(recorder.address);

    const score = 95;
    await contract.connect(recorder).recordCleanup(contributor.address, score);
    expect(await contract.balanceOf(contributor.address)).to.equal(score);
  });

  // -----------------------------------------------------------------
  // Phase 3: DPoS Staking, Slashing, Consensus Recording & Redemption
  // -----------------------------------------------------------------

  it("should lock validator CleanTO via stake() and release via unstake()", async function () {
    await contract.recordCleanup(recorder.address, 100);
    expect(await contract.balanceOf(recorder.address)).to.equal(100);

    await expect(contract.stake(recorder.address, 40))
      .to.emit(contract, "ValidatorStaked")
      .withArgs(recorder.address, 40, 40, 100, (val) => val > 0);

    expect(await contract.balanceOf(recorder.address)).to.equal(60);
    const [staked, rep, slashes, registered] = await contract.getValidator(recorder.address);
    expect(staked).to.equal(40);
    expect(rep).to.equal(100);
    expect(slashes).to.equal(0);
    expect(registered).to.equal(true);

    await contract.unstake(recorder.address, 15);
    expect(await contract.balanceOf(recorder.address)).to.equal(75);
    const [stakedAfter] = await contract.getValidator(recorder.address);
    expect(stakedAfter).to.equal(25);
  });

  it("should revert stake() if validator has insufficient balance", async function () {
    await expect(
      contract.stake(recorder.address, 50)
    ).to.be.revertedWith("CleanTORewards: insufficient balance to stake");
  });

  it("should forfeit stake and reduce reputation on slash()", async function () {
    await contract.recordCleanup(recorder.address, 100);
    await contract.stake(recorder.address, 50);

    await expect(contract.slash(recorder.address, 30, "sub_fraud_01"))
      .to.emit(contract, "ValidatorSlashed")
      .withArgs(recorder.address, 30, "sub_fraud_01", 75, (val) => val > 0);

    const [staked, rep, slashes] = await contract.getValidator(recorder.address);
    expect(staked).to.equal(20);
    expect(rep).to.equal(75);
    expect(slashes).to.equal(1);

    // Passing 0 slashes remaining stake
    await contract.slash(recorder.address, 0, "sub_fraud_02");
    const [stakedFinal, repFinal, slashesFinal] = await contract.getValidator(recorder.address);
    expect(stakedFinal).to.equal(0);
    expect(repFinal).to.equal(50);
    expect(slashesFinal).to.equal(2);
  });

  it("should record backend-computed consensus outcomes and prevent duplicate recording", async function () {
    await expect(
      contract.recordConsensusOutcome("sub_cons_1", contributor.address, 82, true)
    )
      .to.emit(contract, "ConsensusOutcomeRecorded")
      .withArgs("sub_cons_1", contributor.address, true, 82, (val) => val > 0);

    expect(await contract.balanceOf(contributor.address)).to.equal(82);
    expect(await contract.submissionApproved("sub_cons_1")).to.equal(true);

    // Rejected consensus should not mint rewards
    await contract.recordConsensusOutcome("sub_cons_2", contributor.address, 82, false);
    expect(await contract.balanceOf(contributor.address)).to.equal(82);
    expect(await contract.submissionApproved("sub_cons_2")).to.equal(false);

    // Duplicate submissionId should revert
    await expect(
      contract.recordConsensusOutcome("sub_cons_1", contributor.address, 82, true)
    ).to.be.revertedWith("CleanTORewards: consensus already recorded");
  });

  it("should debit user balance on redeemPoints() and revert if insufficient", async function () {
    await contract.recordCleanup(contributor.address, 60);

    await expect(contract.redeemPoints(contributor.address, 25, "off_transit_1"))
      .to.emit(contract, "PointsRedeemed")
      .withArgs(contributor.address, 25, "off_transit_1", 35, (val) => val > 0);

    expect(await contract.balanceOf(contributor.address)).to.equal(35);

    await expect(
      contract.redeemPoints(contributor.address, 50, "off_expensive")
    ).to.be.revertedWith("CleanTORewards: insufficient balance to redeem");
  });
});
