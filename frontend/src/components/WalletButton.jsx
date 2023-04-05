import React from 'react';
import { Wallet, LogOut, AlertTriangle } from 'lucide-react';

const WalletButton = ({ 
  isConnected, 
  account, 
  formatAddress, 
  connectWallet, 
  disconnect, 
  isCorrectNetwork, 
  switchNetwork,
  isLoading,
  error 
}) => {
  if (error) {
    return (
      <div className="flex items-center space-x-2 text-red-400">
        <AlertTriangle className="w-5 h-5" />
        <span className="text-sm">{error}</span>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <button
        onClick={connectWallet}
        disabled={isLoading}
        className="btn-primary flex items-center space-x-2"
      >
        <Wallet className="w-5 h-5" />
        <span>{isLoading ? 'Connecting...' : 'Connect Wallet'}</span>
      </button>
    );
  }

  if (!isCorrectNetwork) {
    return (
      <button
        onClick={switchNetwork}
        className="btn-primary flex items-center space-x-2 bg-orange-500 hover:bg-orange-600"
      >
        <AlertTriangle className="w-5 h-5" />
        <span>Switch to Sepolia</span>
      </button>
    );
  }

  return (
    <div className="flex items-center space-x-3">
      <div className="flex items-center space-x-2 bg-white/10 px-3 py-2 rounded-lg">
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
        <span className="text-sm font-medium">{formatAddress(account)}</span>
      </div>
      <button
        onClick={disconnect}
        className="btn-secondary flex items-center space-x-2"
      >
        <LogOut className="w-4 h-4" />
        <span>Disconnect</span>
      </button>
    </div>
  );
};

export default WalletButton;
