const hre = require("hardhat");

async function main() {
  console.log("Testing contract deployment and basic functionality...");
  
  // 获取合约工厂
  const LuckyWheel = await hre.ethers.getContractFactory("LuckyWheel");
  
  // 部署合约
  console.log("Deploying contract...");
  const luckyWheel = await LuckyWheel.deploy();
  await luckyWheel.deployed();
  
  console.log("LuckyWheel deployed to:", luckyWheel.address);
  
  // 获取部署者信息
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", hre.ethers.utils.formatEther(await deployer.getBalance()));
  
  // 为合约充值
  console.log("Funding contract...");
  const fundTx = await luckyWheel.fundContract({
    value: hre.ethers.utils.parseEther("1.0")
  });
  await fundTx.wait();
  
  console.log("Contract funded with 1 ETH");
  console.log("Contract balance:", hre.ethers.utils.formatEther(await luckyWheel.getContractBalance()));
  
  // 测试基本功能
  console.log("Testing basic functionality...");
  
  // 检查抽奖费用
  const spinFee = await luckyWheel.SPIN_FEE();
  console.log("Spin fee:", hre.ethers.utils.formatEther(spinFee));
  
  // 检查奖品金额
  const firstPrize = await luckyWheel.prizeAmounts(3);
  const secondPrize = await luckyWheel.prizeAmounts(2);
  const thirdPrize = await luckyWheel.prizeAmounts(1);
  
  console.log("Prize amounts:");
  console.log("  First prize:", hre.ethers.utils.formatEther(firstPrize), "ETH");
  console.log("  Second prize:", hre.ethers.utils.formatEther(secondPrize), "ETH");
  console.log("  Third prize:", hre.ethers.utils.formatEther(thirdPrize), "ETH");
  
  // 执行一次抽奖测试
  console.log("Testing spin functionality...");
  const spinTx = await luckyWheel.spinWheel({
    value: spinFee
  });
  const receipt = await spinTx.wait();
  
  console.log("Spin transaction hash:", receipt.transactionHash);
  console.log("Gas used:", receipt.gasUsed.toString());
  
  // 检查用户统计
  const userStats = await luckyWheel.getUserStats(deployer.address);
  console.log("User stats:");
  console.log("  Total spins:", userStats.totalSpins.toString());
  console.log("  Total winnings:", hre.ethers.utils.formatEther(userStats.totalWinnings), "ETH");
  
  // 检查总抽奖次数
  const totalSpins = await luckyWheel.getTotalSpins();
  console.log("Total spins:", totalSpins.toString());
  
  // 检查合约余额
  const contractBalance = await luckyWheel.getContractBalance();
  console.log("Final contract balance:", hre.ethers.utils.formatEther(contractBalance), "ETH");
  
  console.log("✅ All tests passed!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Test failed:", error);
    process.exit(1);
  });
