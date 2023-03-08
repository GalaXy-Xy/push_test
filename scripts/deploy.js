const hre = require("hardhat");

async function main() {
  console.log("Deploying LuckyWheel contract...");
  
  // 获取合约工厂
  const LuckyWheel = await hre.ethers.getContractFactory("LuckyWheel");
  
  // 部署合约
  const luckyWheel = await LuckyWheel.deploy();
  await luckyWheel.deployed();
  
  console.log("LuckyWheel deployed to:", luckyWheel.address);
  
  // 为合约充值一些ETH用于测试
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());
  
  // 向合约充值1 ETH用于测试
  const fundTx = await luckyWheel.fundContract({
    value: hre.ethers.utils.parseEther("1.0")
  });
  await fundTx.wait();
  
  console.log("Contract funded with 1 ETH");
  console.log("Contract balance:", hre.ethers.utils.formatEther(await luckyWheel.getContractBalance()));
  
  // 保存合约地址到文件
  const fs = require('fs');
  const contractInfo = {
    address: luckyWheel.address,
    network: hre.network.name,
    deployer: deployer.address,
    timestamp: new Date().toISOString()
  };
  
  fs.writeFileSync(
    './deployment-info.json',
    JSON.stringify(contractInfo, null, 2)
  );
  
  console.log("Deployment info saved to deployment-info.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
