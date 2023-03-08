const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("LuckyWheel", function () {
  let luckyWheel;
  let owner;
  let player1;
  let player2;
  
  const SPIN_FEE = ethers.utils.parseEther("0.01");
  const FUND_AMOUNT = ethers.utils.parseEther("1.0");

  beforeEach(async function () {
    [owner, player1, player2] = await ethers.getSigners();
    
    const LuckyWheel = await ethers.getContractFactory("LuckyWheel");
    luckyWheel = await LuckyWheel.deploy();
    await luckyWheel.deployed();
    
    // 为合约充值
    await luckyWheel.fundContract({ value: FUND_AMOUNT });
  });

  describe("Deployment", function () {
    it("Should set the correct spin fee", async function () {
      expect(await luckyWheel.SPIN_FEE()).to.equal(SPIN_FEE);
    });

    it("Should set the correct prize amounts", async function () {
      expect(await luckyWheel.prizeAmounts(0)).to.equal(0); // NONE
      expect(await luckyWheel.prizeAmounts(1)).to.equal(ethers.utils.parseEther("0.01")); // THIRD
      expect(await luckyWheel.prizeAmounts(2)).to.equal(ethers.utils.parseEther("0.02")); // SECOND
      expect(await luckyWheel.prizeAmounts(3)).to.equal(ethers.utils.parseEther("0.05")); // FIRST
    });

    it("Should set the owner correctly", async function () {
      expect(await luckyWheel.owner()).to.equal(owner.address);
    });
  });

  describe("Spinning", function () {
    it("Should allow valid spin", async function () {
      await expect(luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE }))
        .to.emit(luckyWheel, "WheelSpun");
    });

    it("Should reject spin with incorrect fee", async function () {
      await expect(luckyWheel.connect(player1).spinWheel({ value: ethers.utils.parseEther("0.005") }))
        .to.be.revertedWith("Incorrect spin fee");
    });

    it("Should reject spin when contract has insufficient balance", async function () {
      // 消耗大部分合约余额
      const withdrawTx = await luckyWheel.withdraw();
      await withdrawTx.wait();
      
      await expect(luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE }))
        .to.be.revertedWith("Insufficient contract balance");
    });

    it("Should update user stats after spin", async function () {
      await luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE });
      
      const stats = await luckyWheel.getUserStats(player1.address);
      expect(stats.totalSpins).to.equal(1);
      expect(stats.lastSpinTime).to.be.gt(0);
    });

    it("Should record spin history", async function () {
      await luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE });
      
      const userHistory = await luckyWheel.getUserHistory(player1.address);
      expect(userHistory.length).to.equal(1);
      expect(userHistory[0].player).to.equal(player1.address);
      
      const globalHistory = await luckyWheel.getGlobalHistory();
      expect(globalHistory.length).to.equal(1);
    });
  });

  describe("Prize Distribution", function () {
    it("Should distribute prizes correctly", async function () {
      const initialBalance = await player1.getBalance();
      
      await luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE });
      
      const finalBalance = await player1.getBalance();
      const balanceDiff = finalBalance.sub(initialBalance);
      
      // 由于是随机数，我们只检查余额变化是否合理
      expect(balanceDiff).to.be.gte(ethers.utils.parseEther("-0.01")); // 至少支付了费用
      expect(balanceDiff).to.be.lte(ethers.utils.parseEther("0.05")); // 最多获得一等奖
    });
  });

  describe("Access Control", function () {
    it("Should allow only owner to withdraw", async function () {
      await expect(luckyWheel.connect(player1).withdraw())
        .to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should allow only owner to pause", async function () {
      await expect(luckyWheel.connect(player1).pause())
        .to.be.revertedWith("Ownable: caller is not the owner");
    });

    it("Should allow only owner to fund contract", async function () {
      await expect(luckyWheel.connect(player1).fundContract({ value: SPIN_FEE }))
        .to.be.revertedWith("Ownable: caller is not the owner");
    });
  });

  describe("Pause Functionality", function () {
    it("Should prevent spinning when paused", async function () {
      await luckyWheel.pause();
      
      await expect(luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE }))
        .to.be.revertedWith("Pausable: paused");
    });

    it("Should allow spinning when unpaused", async function () {
      await luckyWheel.pause();
      await luckyWheel.unpause();
      
      await expect(luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE }))
        .to.emit(luckyWheel, "WheelSpun");
    });
  });

  describe("Contract Info", function () {
    it("Should return correct contract balance", async function () {
      const balance = await luckyWheel.getContractBalance();
      expect(balance).to.equal(FUND_AMOUNT);
    });

    it("Should return correct total spins", async function () {
      expect(await luckyWheel.getTotalSpins()).to.equal(0);
      
      await luckyWheel.connect(player1).spinWheel({ value: SPIN_FEE });
      expect(await luckyWheel.getTotalSpins()).to.equal(1);
    });
  });
});
