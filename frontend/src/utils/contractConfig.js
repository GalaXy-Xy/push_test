// 合约配置
export const CONTRACT_CONFIG = {
  // 合约地址 - 需要根据实际部署地址更新
  ADDRESS: '0x0000000000000000000000000000000000000000',
  
  // 合约ABI
  ABI: [
    "function spinWheel() external payable",
    "function getUserStats(address user) external view returns (tuple(uint256 totalSpins, uint256 totalWinnings, uint256 lastSpinTime))",
    "function getUserHistory(address user) external view returns (tuple(address player, uint256 timestamp, uint8 prize, uint256 amount, uint256 blockNumber)[])",
    "function getGlobalHistory() external view returns (tuple(address player, uint256 timestamp, uint8 prize, uint256 amount, uint256 blockNumber)[])",
    "function getContractBalance() external view returns (uint256)",
    "function getTotalSpins() external view returns (uint256)",
    "function SPIN_FEE() external view returns (uint256)",
    "function prizeAmounts(uint8) external view returns (uint256)",
    "event WheelSpun(address indexed player, uint8 prize, uint256 amount, uint256 timestamp)",
    "event PrizeClaimed(address indexed player, uint256 amount, uint256 timestamp)"
  ],
  
  // 网络配置
  NETWORK: {
    chainId: '0xaa36a7', // 11155111 in hex (Sepolia)
    chainName: 'Sepolia Test Network',
    rpcUrls: ['https://sepolia.infura.io/v3/YOUR_INFURA_KEY'],
    nativeCurrency: {
      name: 'SepoliaETH',
      symbol: 'ETH',
      decimals: 18,
    },
    blockExplorerUrls: ['https://sepolia.etherscan.io/'],
  },
  
  // 抽奖配置
  SPIN_CONFIG: {
    FEE: '0.01', // ETH
    MIN_BALANCE: '0.01', // 最小余额要求
  },
  
  // 奖品配置
  PRIZES: {
    FIRST: { probability: 1, amount: '0.05' },
    SECOND: { probability: 10, amount: '0.02' },
    THIRD: { probability: 20, amount: '0.01' },
    NONE: { probability: 69, amount: '0' }
  }
};

// 获取合约地址
export const getContractAddress = () => {
  // 在生产环境中，这里应该从环境变量或配置文件读取
  return CONTRACT_CONFIG.ADDRESS;
};

// 获取合约ABI
export const getContractABI = () => {
  return CONTRACT_CONFIG.ABI;
};

// 获取网络配置
export const getNetworkConfig = () => {
  return CONTRACT_CONFIG.NETWORK;
};

// 验证网络
export const isCorrectNetwork = (chainId) => {
  return chainId === CONTRACT_CONFIG.NETWORK.chainId;
};

// 获取抽奖费用
export const getSpinFee = () => {
  return CONTRACT_CONFIG.SPIN_CONFIG.FEE;
};

// 检查最小余额
export const hasMinimumBalance = (balance) => {
  return parseFloat(balance) >= parseFloat(CONTRACT_CONFIG.SPIN_CONFIG.MIN_BALANCE);
};
