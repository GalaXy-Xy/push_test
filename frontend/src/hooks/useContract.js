import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

// 合约ABI - 这里需要根据实际部署的合约地址和ABI进行更新
const CONTRACT_ABI = [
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
];

// 合约地址 - 需要根据实际部署地址更新
const CONTRACT_ADDRESS = '0x0000000000000000000000000000000000000000'; // 占位符

export const useContract = (provider, signer, account) => {
  const [contract, setContract] = useState(null);
  const [contractBalance, setContractBalance] = useState('0');
  const [totalSpins, setTotalSpins] = useState(0);
  const [spinFee, setSpinFee] = useState('0');
  const [prizeAmounts, setPrizeAmounts] = useState({
    first: '0',
    second: '0',
    third: '0'
  });
  const [userStats, setUserStats] = useState({
    totalSpins: 0,
    totalWinnings: '0',
    lastSpinTime: 0
  });
  const [userHistory, setUserHistory] = useState([]);
  const [globalHistory, setGlobalHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // 初始化合约
  useEffect(() => {
    if (provider && signer) {
      const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      setContract(contractInstance);
    }
  }, [provider, signer]);

  // 加载合约数据
  const loadContractData = useCallback(async () => {
    if (!contract) return;

    try {
      setIsLoading(true);
      setError(null);

      // 并行加载所有数据
      const [
        balance,
        spins,
        fee,
        firstPrize,
        secondPrize,
        thirdPrize
      ] = await Promise.all([
        contract.getContractBalance(),
        contract.getTotalSpins(),
        contract.SPIN_FEE(),
        contract.prizeAmounts(3), // FIRST
        contract.prizeAmounts(2), // SECOND
        contract.prizeAmounts(1)  // THIRD
      ]);

      setContractBalance(ethers.utils.formatEther(balance));
      setTotalSpins(spins.toNumber());
      setSpinFee(ethers.utils.formatEther(fee));
      setPrizeAmounts({
        first: ethers.utils.formatEther(firstPrize),
        second: ethers.utils.formatEther(secondPrize),
        third: ethers.utils.formatEther(thirdPrize)
      });

    } catch (err) {
      console.error('Error loading contract data:', err);
      setError('Failed to load contract data');
    } finally {
      setIsLoading(false);
    }
  }, [contract]);

  // 加载用户数据
  const loadUserData = useCallback(async () => {
    if (!contract || !account) return;

    try {
      const [stats, history] = await Promise.all([
        contract.getUserStats(account),
        contract.getUserHistory(account)
      ]);

      setUserStats({
        totalSpins: stats.totalSpins.toNumber(),
        totalWinnings: ethers.utils.formatEther(stats.totalWinnings),
        lastSpinTime: stats.lastSpinTime.toNumber()
      });

      // 转换历史记录格式
      const formattedHistory = history.map(record => ({
        player: record.player,
        timestamp: record.timestamp.toNumber(),
        prize: record.prize,
        amount: ethers.utils.formatEther(record.amount),
        blockNumber: record.blockNumber.toNumber()
      }));

      setUserHistory(formattedHistory);

    } catch (err) {
      console.error('Error loading user data:', err);
      setError('Failed to load user data');
    }
  }, [contract, account]);

  // 加载全局历史
  const loadGlobalHistory = useCallback(async () => {
    if (!contract) return;

    try {
      const history = await contract.getGlobalHistory();
      
      const formattedHistory = history.map(record => ({
        player: record.player,
        timestamp: record.timestamp.toNumber(),
        prize: record.prize,
        amount: ethers.utils.formatEther(record.amount),
        blockNumber: record.blockNumber.toNumber()
      }));

      setGlobalHistory(formattedHistory);

    } catch (err) {
      console.error('Error loading global history:', err);
      setError('Failed to load global history');
    }
  }, [contract]);

  // 执行抽奖
  const spinWheel = async () => {
    if (!contract || !account) {
      throw new Error('Contract or account not available');
    }

    try {
      setIsLoading(true);
      setError(null);

      const tx = await contract.spinWheel({
        value: ethers.utils.parseEther('0.01')
      });

      // 等待交易确认
      const receipt = await tx.wait();
      
      // 重新加载数据
      await Promise.all([
        loadContractData(),
        loadUserData(),
        loadGlobalHistory()
      ]);

      return receipt;

    } catch (err) {
      console.error('Error spinning wheel:', err);
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // 监听合约事件
  useEffect(() => {
    if (!contract) return;

    const handleWheelSpun = (player, prize, amount, timestamp) => {
      console.log('Wheel spun:', { player, prize, amount, timestamp });
      // 重新加载数据
      loadContractData();
      loadUserData();
      loadGlobalHistory();
    };

    const handlePrizeClaimed = (player, amount, timestamp) => {
      console.log('Prize claimed:', { player, amount, timestamp });
    };

    contract.on('WheelSpun', handleWheelSpun);
    contract.on('PrizeClaimed', handlePrizeClaimed);

    return () => {
      contract.off('WheelSpun', handleWheelSpun);
      contract.off('PrizeClaimed', handlePrizeClaimed);
    };
  }, [contract, loadContractData, loadUserData, loadGlobalHistory]);

  // 初始化时加载数据
  useEffect(() => {
    loadContractData();
    if (account) {
      loadUserData();
    }
    loadGlobalHistory();
  }, [loadContractData, loadUserData, loadGlobalHistory, account]);

  return {
    contract,
    contractBalance,
    totalSpins,
    spinFee,
    prizeAmounts,
    userStats,
    userHistory,
    globalHistory,
    isLoading,
    error,
    spinWheel,
    loadContractData,
    loadUserData,
    loadGlobalHistory,
  };
};
