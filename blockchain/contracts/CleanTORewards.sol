// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title CleanTORewards
 * @notice CleanTO Phase 3 - Warm Editorial Civic-Finance Ledger with DPoS Staking, Slashing & Redemption
 * @dev Records approved environmental cleanups, manages validator collateral stakes and slashing,
 *      records backend-computed multi-validator consensus outcomes, and handles utility redemptions.
 *      Restricts state-changing operations to an authorized recorder address (backend authority).
 */
contract CleanTORewards {
    string public constant name = "CleanTO Utility Reward";
    string public constant symbol = "CleanTO";

    uint256 public constant INITIAL_REPUTATION = 100;
    uint256 public constant REPUTATION_SLASH_PENALTY = 25;

    // Authorized recorder / contract administrator
    address public owner;
    address public authorizedRecorder;

    // Total CleanTO issued across all verified cleanups
    uint256 public totalIssued;

    // Balances of verified contributors & validators
    mapping(address => uint256) private _balances;

    // Count of verified cleanups per user
    mapping(address => uint256) public cleanupCount;

    // DPoS validator state
    struct ValidatorInfo {
        uint256 stakedAmount;
        uint256 reputation;
        uint256 slashCount;
        bool isRegistered;
    }

    mapping(address => ValidatorInfo) public validators;

    // Finalized consensus outcomes recorded on-chain (submissionId => recorded/approved)
    mapping(string => bool) public recordedSubmissions;
    mapping(string => bool) public submissionApproved;

    // Emitted whenever a verified cleanup is recorded
    event CleanupRewardRecorded(
        address indexed user,
        uint256 score,
        uint256 rewardAmount,
        uint256 newBalance,
        uint256 timestamp
    );

    event RecorderUpdated(address indexed previousRecorder, address indexed newRecorder);

    event ValidatorStaked(
        address indexed validator,
        uint256 amount,
        uint256 totalStaked,
        uint256 reputation,
        uint256 timestamp
    );

    event ValidatorUnstaked(
        address indexed validator,
        uint256 amount,
        uint256 remainingStaked,
        uint256 timestamp
    );

    event ValidatorSlashed(
        address indexed validator,
        uint256 forfeitedAmount,
        string submissionId,
        uint256 newReputation,
        uint256 timestamp
    );

    event ConsensusOutcomeRecorded(
        string submissionId,
        address indexed contributor,
        bool approved,
        uint256 rewardAmount,
        uint256 timestamp
    );

    event PointsRedeemed(
        address indexed user,
        uint256 amount,
        string offerId,
        uint256 newBalance,
        uint256 timestamp
    );

    modifier onlyAuthorized() {
        require(
            msg.sender == owner || msg.sender == authorizedRecorder,
            "CleanTORewards: caller is not authorized to record cleanups"
        );
        _;
    }

    constructor() {
        owner = msg.sender;
        authorizedRecorder = msg.sender;
    }

    /**
     * @notice Allows owner to designate an authorized backend recorder address.
     * @param newRecorder Address of the authorized backend service.
     */
    function setAuthorizedRecorder(address newRecorder) external {
        require(msg.sender == owner, "CleanTORewards: only owner can set recorder");
        require(newRecorder != address(0), "CleanTORewards: invalid recorder address");
        address prev = authorizedRecorder;
        authorizedRecorder = newRecorder;
        emit RecorderUpdated(prev, newRecorder);
    }

    /**
     * @notice Records an approved cleanup and credits CleanTO utility points.
     * @param user The recipient contributor address.
     * @param score Verification score (e.g. 1-100) from the AI pipeline.
     */
    function recordCleanup(address user, uint256 score) external onlyAuthorized returns (uint256 rewardAmount) {
        require(user != address(0), "CleanTORewards: cannot reward the zero address");
        require(score > 0, "CleanTORewards: score must be greater than zero");

        // Conversion formula: 1 CleanTO point per verification score point
        rewardAmount = score;

        _balances[user] += rewardAmount;
        cleanupCount[user] += 1;
        totalIssued += rewardAmount;

        emit CleanupRewardRecorded(
            user,
            score,
            rewardAmount,
            _balances[user],
            block.timestamp
        );

        return rewardAmount;
    }

    /**
     * @notice Locks a validator's CleanTO balance as DPoS collateral when taking on a review.
     * @param validator Address of the validator.
     * @param amount Amount of CleanTO to lock as stake.
     */
    function stake(address validator, uint256 amount) external onlyAuthorized {
        require(validator != address(0), "CleanTORewards: invalid validator address");
        require(amount > 0, "CleanTORewards: stake amount must be greater than zero");
        require(_balances[validator] >= amount, "CleanTORewards: insufficient balance to stake");

        _balances[validator] -= amount;

        ValidatorInfo storage info = validators[validator];
        if (!info.isRegistered) {
            info.reputation = INITIAL_REPUTATION;
            info.isRegistered = true;
        }
        info.stakedAmount += amount;

        emit ValidatorStaked(
            validator,
            amount,
            info.stakedAmount,
            info.reputation,
            block.timestamp
        );
    }

    /**
     * @notice Releases a validator's locked CleanTO stake back to their balance.
     * @param validator Address of the validator.
     * @param amount Amount of CleanTO to unstake.
     */
    function unstake(address validator, uint256 amount) external onlyAuthorized {
        require(validator != address(0), "CleanTORewards: invalid validator address");
        require(amount > 0, "CleanTORewards: unstake amount must be greater than zero");
        ValidatorInfo storage info = validators[validator];
        require(info.stakedAmount >= amount, "CleanTORewards: insufficient staked balance");

        info.stakedAmount -= amount;
        _balances[validator] += amount;

        emit ValidatorUnstaked(validator, amount, info.stakedAmount, block.timestamp);
    }

    /**
     * @notice Forfeits a validator's stake and reduces their reputation when fraud is proven.
     * @param validator Address of the validator who approved the fraudulent submission.
     * @param slashAmount Amount of stake to forfeit (capped at current stakedAmount; 0 slashes full stake).
     * @param submissionId Identifier of the fraudulent submission.
     */
    function slash(
        address validator,
        uint256 slashAmount,
        string calldata submissionId
    ) external onlyAuthorized {
        require(validator != address(0), "CleanTORewards: invalid validator address");
        ValidatorInfo storage info = validators[validator];
        require(info.stakedAmount > 0, "CleanTORewards: no active stake to slash");

        uint256 forfeited = (slashAmount == 0 || slashAmount > info.stakedAmount)
            ? info.stakedAmount
            : slashAmount;

        info.stakedAmount -= forfeited;
        info.slashCount += 1;

        if (!info.isRegistered) {
            info.reputation = INITIAL_REPUTATION;
            info.isRegistered = true;
        }
        if (info.reputation > REPUTATION_SLASH_PENALTY) {
            info.reputation -= REPUTATION_SLASH_PENALTY;
        } else {
            info.reputation = 0;
        }

        emit ValidatorSlashed(
            validator,
            forfeited,
            submissionId,
            info.reputation,
            block.timestamp
        );
    }

    /**
     * @notice Records the backend-computed multi-validator consensus outcome on-chain.
     * @param submissionId Unique submission identifier.
     * @param contributor Recipient contributor address.
     * @param score Cleanup score used for reward calculation if approved.
     * @param approved True if consensus approved the submission, false if rejected.
     */
    function recordConsensusOutcome(
        string calldata submissionId,
        address contributor,
        uint256 score,
        bool approved
    ) external onlyAuthorized returns (uint256 rewardAmount) {
        require(bytes(submissionId).length > 0, "CleanTORewards: invalid submissionId");
        require(!recordedSubmissions[submissionId], "CleanTORewards: consensus already recorded");

        recordedSubmissions[submissionId] = true;
        submissionApproved[submissionId] = approved;

        if (approved && contributor != address(0) && score > 0) {
            rewardAmount = score;
            _balances[contributor] += rewardAmount;
            cleanupCount[contributor] += 1;
            totalIssued += rewardAmount;

            emit CleanupRewardRecorded(
                contributor,
                score,
                rewardAmount,
                _balances[contributor],
                block.timestamp
            );
        }

        emit ConsensusOutcomeRecorded(
            submissionId,
            contributor,
            approved,
            rewardAmount,
            block.timestamp
        );

        return rewardAmount;
    }

    /**
     * @notice Debits CleanTO points when a user redeems a partner offer.
     * @param user Address of the redeeming user.
     * @param amount CleanTO cost of the offer.
     * @param offerId Identifier of the redeemed offer.
     */
    function redeemPoints(
        address user,
        uint256 amount,
        string calldata offerId
    ) external onlyAuthorized returns (uint256 newBalance) {
        require(user != address(0), "CleanTORewards: invalid user address");
        require(amount > 0, "CleanTORewards: redeem amount must be greater than zero");
        require(_balances[user] >= amount, "CleanTORewards: insufficient balance to redeem");

        _balances[user] -= amount;

        emit PointsRedeemed(user, amount, offerId, _balances[user], block.timestamp);
        return _balances[user];
    }

    /**
     * @notice Returns the CleanTO utility balance of a user.
     * @param user The address of the contributor.
     */
    function balanceOf(address user) external view returns (uint256) {
        return _balances[user];
    }

    /**
     * @notice Returns a validator's DPoS staking and reputation state.
     * @param validator The address of the validator.
     */
    function getValidator(address validator)
        external
        view
        returns (
            uint256 stakedAmount,
            uint256 reputation,
            uint256 slashCount,
            bool isRegistered
        )
    {
        ValidatorInfo memory info = validators[validator];
        return (info.stakedAmount, info.reputation, info.slashCount, info.isRegistered);
    }
}
