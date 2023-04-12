import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { useWeb3 } from './hooks/useWeb3';
import { useContract } from './hooks/useContract';
import WalletButton from './components/WalletButton';
import LuckyWheel from './components/LuckyWheel';
import Leaderboard from './components/Leaderboard';
import History from './components/History';
import { Home, Trophy, History as HistoryIcon, Settings } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  
  const {
    account,
    provider,
    signer,
    isConnected,
    isCorrectNetwork,
    balance,
    isLoading: web3Loading,
    error: web3Error,
    connectWallet,
    switchNetwork,
    disconnect,
    formatAddress,
    hasEnoughETH,
    updateBalance
  } = useWeb3();

  const {
    contract,
    contractBalance,
    totalSpins,
    spinFee,
    prizeAmounts,
    userStats,
    userHistory,
    globalHistory,
    isLoading: contractLoading,
    error: contractError,
    spinWheel,
    loadContractData,
    loadUserData,
    loadGlobalHistory
  } = useContract(provider, signer, account);

  // 处理抽奖
  const handleSpinWheel = async () => {
    try {
      await spinWheel();
      // 更新余额
      await updateBalance();
    } catch (error) {
      console.error('Spin wheel error:', error);
    }
  };

  // 获取当前错误
  const getCurrentError = () => {
    return web3Error || contractError;
  };

  // 获取当前加载状态
  const getCurrentLoading = () => {
    return web3Loading || contractLoading;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'rgba(0, 0, 0, 0.8)',
            color: '#fff',
            border: '1px solid rgba(255, 255, 255, 0.2)',
          },
        }}
      />
      
      {/* 导航栏 */}
      <nav className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">L</span>
              </div>
              <h1 className="text-xl font-bold text-gold">Lucky Wheel DApp</h1>
            </div>

            {/* 导航菜单 */}
            <div className="hidden md:flex items-center space-x-1">
              <button
                onClick={() => setActiveTab('home')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === 'home'
                    ? 'bg-white/20 text-white'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Home className="w-4 h-4 inline mr-2" />
                Home
              </button>
              <button
                onClick={() => setActiveTab('leaderboard')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === 'leaderboard'
                    ? 'bg-white/20 text-white'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Trophy className="w-4 h-4 inline mr-2" />
                Leaderboard
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === 'history'
                    ? 'bg-white/20 text-white'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <HistoryIcon className="w-4 h-4 inline mr-2" />
                History
              </button>
            </div>

            {/* 钱包按钮 */}
            <WalletButton
              isConnected={isConnected}
              account={account}
              formatAddress={formatAddress}
              connectWallet={connectWallet}
              disconnect={disconnect}
              isCorrectNetwork={isCorrectNetwork}
              switchNetwork={switchNetwork}
              isLoading={getCurrentLoading()}
              error={getCurrentError()}
            />
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'home' && (
          <div className="space-y-8">
            {/* 欢迎信息 */}
            <div className="text-center">
              <h2 className="text-4xl font-bold text-gold mb-4">
                Welcome to Lucky Wheel DApp
              </h2>
              <p className="text-xl text-gray-300 mb-8">
                Spin the wheel and win prizes on Ethereum Sepolia testnet!
              </p>
            </div>

            {/* 连接提示 */}
            {!isConnected && (
              <div className="card text-center py-12">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🎰</span>
                </div>
                <h3 className="text-2xl font-bold text-gold mb-4">
                  Connect Your Wallet
                </h3>
                <p className="text-gray-300 mb-6">
                  Connect your MetaMask wallet to start spinning and winning prizes!
                </p>
                <button
                  onClick={connectWallet}
                  disabled={getCurrentLoading()}
                  className="btn-primary"
                >
                  {getCurrentLoading() ? 'Connecting...' : 'Connect Wallet'}
                </button>
              </div>
            )}

            {/* 网络提示 */}
            {isConnected && !isCorrectNetwork && (
              <div className="card text-center py-12 bg-orange-500/20 border border-orange-500/30">
                <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">⚠️</span>
                </div>
                <h3 className="text-2xl font-bold text-orange-400 mb-4">
                  Wrong Network
                </h3>
                <p className="text-gray-300 mb-6">
                  Please switch to Sepolia testnet to use this DApp.
                </p>
                <button
                  onClick={switchNetwork}
                  className="btn-primary bg-orange-500 hover:bg-orange-600"
                >
                  Switch to Sepolia
                </button>
              </div>
            )}

            {/* 余额不足提示 */}
            {isConnected && isCorrectNetwork && !hasEnoughETH && (
              <div className="card text-center py-12 bg-red-500/20 border border-red-500/30">
                <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">💰</span>
                </div>
                <h3 className="text-2xl font-bold text-red-400 mb-4">
                  Insufficient Balance
                </h3>
                <p className="text-gray-300 mb-2">
                  You need at least 0.01 ETH to spin the wheel.
                </p>
                <p className="text-gray-400 mb-6">
                  Current balance: {parseFloat(balance).toFixed(4)} ETH
                </p>
                <a
                  href="https://sepoliafaucet.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary bg-red-500 hover:bg-red-600"
                >
                  Get Test ETH
                </a>
              </div>
            )}

            {/* 轮盘组件 */}
            {isConnected && isCorrectNetwork && hasEnoughETH && (
              <LuckyWheel
                isConnected={isConnected}
                hasEnoughETH={hasEnoughETH}
                spinWheel={handleSpinWheel}
                isLoading={getCurrentLoading()}
                userStats={userStats}
                prizeAmounts={prizeAmounts}
              />
            )}

            {/* 合约信息 */}
            {isConnected && isCorrectNetwork && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card text-center">
                  <h3 className="text-lg font-bold text-gold mb-2">Contract Balance</h3>
                  <p className="text-2xl font-bold">{contractBalance} ETH</p>
                </div>
                <div className="card text-center">
                  <h3 className="text-lg font-bold text-gold mb-2">Total Spins</h3>
                  <p className="text-2xl font-bold">{totalSpins}</p>
                </div>
                <div className="card text-center">
                  <h3 className="text-lg font-bold text-gold mb-2">Spin Fee</h3>
                  <p className="text-2xl font-bold">{spinFee} ETH</p>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-4xl font-bold text-gold mb-4">
                Leaderboard
              </h2>
              <p className="text-xl text-gray-300">
                Top players by total winnings
              </p>
            </div>
            <Leaderboard
              globalHistory={globalHistory}
              userStats={userStats}
              formatAddress={formatAddress}
            />
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-4xl font-bold text-gold mb-4">
                Spin History
              </h2>
              <p className="text-xl text-gray-300">
                View your spins and global activity
              </p>
            </div>
            <History
              userHistory={userHistory}
              globalHistory={globalHistory}
              formatAddress={formatAddress}
            />
          </div>
        )}
      </main>

      {/* 页脚 */}
      <footer className="bg-white/5 backdrop-blur-lg border-t border-white/20 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-400">
            <p className="mb-2">
              Lucky Wheel DApp - Built on Ethereum Sepolia Testnet
            </p>
            <p className="text-sm">
              Use at your own risk. This is a testnet application.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
