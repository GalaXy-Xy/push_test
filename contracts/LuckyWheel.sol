// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

contract LuckyWheel is ReentrancyGuard, Ownable, Pausable {
    // 抽奖费用
    uint256 public constant SPIN_FEE = 0.01 ether;
    
    // 奖励等级定义
    enum PrizeLevel {
        NONE,      // 未中奖 (69%)
        THIRD,     // 三等奖 (20%) - 0.01 ETH
        SECOND,    // 二等奖 (10%) - 0.02 ETH  
        FIRST      // 一等奖 (1%) - 0.05 ETH
    }
    
    // 奖励金额映射
    mapping(PrizeLevel => uint256) public prizeAmounts;
    
    // 抽奖记录结构
    struct SpinRecord {
        address player;
        uint256 timestamp;
        PrizeLevel prize;
        uint256 amount;
        uint256 blockNumber;
    }
    
    // 用户统计
    struct UserStats {
        uint256 totalSpins;
        uint256 totalWinnings;
        uint256 lastSpinTime;
    }
    
    // 状态变量
    mapping(address => UserStats) public userStats;
    mapping(address => SpinRecord[]) public userHistory;
    SpinRecord[] public globalHistory;
    
    // 事件
    event WheelSpun(
        address indexed player,
        PrizeLevel prize,
        uint256 amount,
        uint256 timestamp
    );
    
    event PrizeClaimed(
        address indexed player,
        uint256 amount,
        uint256 timestamp
    );
    
    constructor() {
        // 设置奖励金额
        prizeAmounts[PrizeLevel.FIRST] = 0.05 ether;
        prizeAmounts[PrizeLevel.SECOND] = 0.02 ether;
        prizeAmounts[PrizeLevel.THIRD] = 0.01 ether;
        prizeAmounts[PrizeLevel.NONE] = 0;
    }
    
    /**
     * @dev 执行轮盘抽奖
     */
    function spinWheel() external payable nonReentrant whenNotPaused {
        require(msg.value == SPIN_FEE, "Incorrect spin fee");
        require(address(this).balance >= 0.05 ether, "Insufficient contract balance");
        
        // 生成随机数
        PrizeLevel prize = _generateRandomPrize();
        uint256 prizeAmount = prizeAmounts[prize];
        
        // 更新用户统计
        userStats[msg.sender].totalSpins++;
        userStats[msg.sender].totalWinnings += prizeAmount;
        userStats[msg.sender].lastSpinTime = block.timestamp;
        
        // 记录抽奖历史
        SpinRecord memory record = SpinRecord({
            player: msg.sender,
            timestamp: block.timestamp,
            prize: prize,
            amount: prizeAmount,
            blockNumber: block.number
        });
        
        userHistory[msg.sender].push(record);
        globalHistory.push(record);
        
        // 发放奖励
        if (prizeAmount > 0) {
            payable(msg.sender).transfer(prizeAmount);
            emit PrizeClaimed(msg.sender, prizeAmount, block.timestamp);
        }
        
        emit WheelSpun(msg.sender, prize, prizeAmount, block.timestamp);
    }
    
    /**
     * @dev 生成随机奖励等级
     */
    function _generateRandomPrize() private view returns (PrizeLevel) {
        uint256 randomNumber = uint256(keccak256(abi.encodePacked(
            block.timestamp,
            block.difficulty,
            msg.sender,
            block.number
        ))) % 100;
        
        if (randomNumber < 1) {
            return PrizeLevel.FIRST;    // 1%
        } else if (randomNumber < 11) {
            return PrizeLevel.SECOND;   // 10%
        } else if (randomNumber < 31) {
            return PrizeLevel.THIRD;    // 20%
        } else {
            return PrizeLevel.NONE;     // 69%
        }
    }
    
    /**
     * @dev 获取用户抽奖历史
     */
    function getUserHistory(address user) external view returns (SpinRecord[] memory) {
        return userHistory[user];
    }
    
    /**
     * @dev 获取全局抽奖历史
     */
    function getGlobalHistory() external view returns (SpinRecord[] memory) {
        return globalHistory;
    }
    
    /**
     * @dev 获取用户统计信息
     */
    function getUserStats(address user) external view returns (UserStats memory) {
        return userStats[user];
    }
    
    /**
     * @dev 获取合约余额
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    /**
     * @dev 获取总抽奖次数
     */
    function getTotalSpins() external view returns (uint256) {
        return globalHistory.length;
    }
    
    /**
     * @dev 获取排行榜数据（前N名）
     */
    function getLeaderboard(uint256 count) external view returns (address[] memory, uint256[] memory) {
        require(count > 0 && count <= 100, "Invalid count");
        
        // 这里简化实现，实际应该维护一个排序的排行榜
        // 为了演示，返回空数组
        address[] memory addresses = new address[](0);
        uint256[] memory winnings = new uint256[](0);
        return (addresses, winnings);
    }
    
    /**
     * @dev 管理员提取合约余额
     */
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No balance to withdraw");
        payable(owner()).transfer(balance);
    }
    
    /**
     * @dev 向合约充值（用于测试）
     */
    function fundContract() external payable onlyOwner {
        require(msg.value > 0, "Must send ETH");
    }
    
    /**
     * @dev 暂停合约
     */
    function pause() external onlyOwner {
        _pause();
    }
    
    /**
     * @dev 恢复合约
     */
    function unpause() external onlyOwner {
        _unpause();
    }
    
    // 接收ETH
    receive() external payable {}
}
