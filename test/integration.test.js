const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("LuckyWheel Integration Tests", function () {
  let luckyWheel;
  let owner;
  let player1;
  let player2;
  let player3;
  
  const SPIN_FEE = ethers.utils.parseEther("0.01");
  const FUND_AMOUNT = ethers.utils.parseEther("2.0");

  beforeEach(async function () {
    [owner, player1, player2, player3] = await ethers.getSigners();
    
    const LuckyWheel = await ethers.getContractFactory("LuckyWheel");
    luckyWheel = await LuckyWheel.deploy();
    await luckyWheel.deployed();
    
    // 为合约充值
    await luckyWheel.fundContract({ value: FUND_AMOUNT });
  });

  describe("Multiple Player Scenarios", function () {
    it("Should handle multiple players spinning", async function () {
      // 玩家1抽奖
      await luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE });
      
      // 玩家2抽奖
      await luckyWheel.connect(player2).spinWheel({ value: SPIN_FEE });
      
      // 玩家3抽奖
      await luckyWheel.connect(player3).spinWheel({ value: SPIN_FEE });
      
      // 验证总抽奖次数
      expect(await luckyWheel.getTotalSpins()).to.equal(3);
      
      // 验证每个玩家的统计
      const stats1 = await luckyWheel.getUserStats(player1.address);
      const stats2 = await luckyWheel.getUserStats(player2.address);
      const stats3 = await luckyWheel.getUserStats(player3.address);
      
      expect(stats1.totalSpins).to.equal(1);
      expect(stats2.totalSpins).to.equal(1);
      expect(stats3.totalSpins).to.equal(1);
    });

    it("Should maintain correct user history", async function () {
      // 玩家1多次抽奖
      await luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE });
      await luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE });
      
      // 玩家2抽奖
      await luckyWheel.connect(player2).spinWheel({ value: SPIN_FEE });
      
      // 验证玩家1的历史记录
      const history1 = await luckyWheel.getUserHistory(player1.address);
      expect(history1.length).to.equal(2);
      
      // 验证玩家2的历史记录
      const history2 = await luckyWheel.getUserHistory(player2.address);
      expect(history2.length).to.equal(1);
      
      // 验证全局历史记录
      const globalHistory = await luckyWheel.getGlobalHistory();
      expect(globalHistory.length).to.equal(3);
    });

    it("Should handle contract balance correctly", async function () {
      const initialBalance = await luckyWheel.getContractBalance();
      
      // 多个玩家抽奖
      await luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE });
      await luckyWheel.connect(player2).spinWheel({ value: SPIN_FEE });
      
      const finalBalance = await luckyWheel.getContractBalance();
      
      // 合约余额应该增加（抽奖费用 - 可能的奖励）
      expect(finalBalance).to.be.gte(initialBalance.sub(SPIN_FEE.mul(2)));
    });
  });

  describe("Edge Cases", function () {
    it("Should handle rapid successive spins", async function () {
      // 快速连续抽奖
      const promises = [];
      for (let i = 0; i < 5; i++) {
        promises.push(luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE }));
      }
      
      await Promise.all(promises);
      
      const stats = await luckyWheel.getUserStats(player1.address);
      expect(stats.totalSpins).to.equal(5);
    });

    it("Should handle zero balance scenario", async function () {
      // 提取所有资金
      await luckyWheel.withdraw();
      
      // 尝试抽奖应该失败
      await expect(luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE }))
        .to.be.revertedWith("Insufficient contract balance");
    });

    it("Should handle pause and unpause correctly", async function () {
      // 暂停合约
      await luckyWheel.pause();
      
      // 抽奖应该失败
      await expect(luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE }))
        .to.be.revertedWith("Pausable: paused");
      
      // 恢复合约
      await luckyWheel.unpause();
      
      // 抽奖应该成功
      await expect(luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE }))
        .to.emit(luckyWheel, "WheelSpun");
    });
  });

  describe("Prize Distribution", function () {
    it("Should distribute prizes according to probability", async function () {
      const results = [];
      const numSpins = 100;
      
      // 执行多次抽奖
      for (let i = 0; i < numSpins; i++) {
        await luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE });
      }
      
      // 获取历史记录
      const history = await luckyWheel.getUserHistory(player1.address);
      
      // 统计奖品分布
      const prizeCounts = { 0: 0, 1: 0, 2: 0, 3: 0 };
      history.forEach(record => {
        prizeCounts[record.prize]++;
      });
      
      // 验证概率分布（允许一定误差）
      expect(prizeCounts[0]).to.be.gte(60); // 至少60%未中奖
      expect(prizeCounts[0]).to.be.lte(80); // 最多80%未中奖
      expect(prizeCounts[1]).to.be.gte(15); // 三等奖
      expect(prizeCounts[1]).to.be.lte(30);
      expect(prizeCounts[2]).to.be.gte(5);  // 二等奖
      expect(prizeCounts[2]).to.be.lte(15);
      expect(prizeCounts[3]).to.be.gte(0);  // 一等奖
      expect(prizeCounts[3]).to.be.lte(5);
    });
  });

  describe("Gas Optimization", function () {
    it("Should have reasonable gas costs", async function () {
      const tx = await luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE });
      const receipt = await tx.wait();
      
      // 验证gas使用量在合理范围内
      expect(receipt.gasUsed).to.be.lt(200000); // 应该少于200k gas
    });
  });

  describe("Event Emission", function () {
    it("Should emit correct events", async function () {
      await expect(luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE }))
        .to.emit(luckyWheel, "WheelSpun")
        .withArgs(
          player1.address,
          expect.any(Number),
          expect.any(Number),
          expect.any(Number)
        );
    });
  });
});
