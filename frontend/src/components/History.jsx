import React, { useState } from 'react';
import { History as HistoryIcon, Clock, Gift, Trophy, Star, X } from 'lucide-react';

const History = ({ userHistory, globalHistory, formatAddress }) => {
  const [activeTab, setActiveTab] = useState('user');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // 获取奖品图标
  const getPrizeIcon = (prize) => {
    switch (prize) {
      case 3: return <Gift className="w-4 h-4 text-green-400" />;
      case 2: return <Trophy className="w-4 h-4 text-red-400" />;
      case 1: return <Star className="w-4 h-4 text-yellow-400" />;
      default: return <X className="w-4 h-4 text-gray-400" />;
    }
  };

  // 获取奖品名称
  const getPrizeName = (prize) => {
    switch (prize) {
      case 3: return 'First Prize';
      case 2: return 'Second Prize';
      case 1: return 'Third Prize';
      default: return 'No Prize';
    }
  };

  // 获取奖品颜色
  const getPrizeColor = (prize) => {
    switch (prize) {
      case 3: return 'text-green-400';
      case 2: return 'text-red-400';
      case 1: return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  // 格式化时间
  const formatTime = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  // 获取当前显示的历史记录
  const getCurrentHistory = () => {
    const history = activeTab === 'user' ? userHistory : globalHistory;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return history.slice(startIndex, endIndex);
  };

  // 获取总页数
  const getTotalPages = () => {
    const history = activeTab === 'user' ? userHistory : globalHistory;
    return Math.ceil(history.length / itemsPerPage);
  };

  // 切换页面
  const goToPage = (page) => {
    setCurrentPage(page);
  };

  // 切换标签页时重置页码
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const currentHistory = getCurrentHistory();
  const totalPages = getTotalPages();

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-gold mb-6 flex items-center space-x-2">
        <HistoryIcon className="w-6 h-6" />
        <span>Spin History</span>
      </h2>

      {/* 标签页 */}
      <div className="flex space-x-1 mb-6 bg-white/10 rounded-lg p-1">
        <button
          onClick={() => handleTabChange('user')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
            activeTab === 'user'
              ? 'bg-white/20 text-white'
              : 'text-gray-300 hover:text-white'
          }`}
        >
          My History ({userHistory?.length || 0})
        </button>
        <button
          onClick={() => handleTabChange('global')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
            activeTab === 'global'
              ? 'bg-white/20 text-white'
              : 'text-gray-300 hover:text-white'
          }`}
        >
          Global History ({globalHistory?.length || 0})
        </button>
      </div>

      {/* 历史记录列表 */}
      {currentHistory.length === 0 ? (
        <div className="text-center py-8">
          <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-400">
            {activeTab === 'user' ? 'No spins yet' : 'No global spins yet'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {currentHistory.map((record, index) => (
            <div
              key={`${record.player}-${record.timestamp}-${index}`}
              className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-all duration-200"
            >
              <div className="flex items-center space-x-4">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10">
                  {getPrizeIcon(record.prize)}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className={`font-medium ${getPrizeColor(record.prize)}`}>
                      {getPrizeName(record.prize)}
                    </span>
                    {record.amount && parseFloat(record.amount) > 0 && (
                      <span className="text-green-400 font-bold">
                        +{record.amount} ETH
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-400">
                    {formatTime(record.timestamp)}
                  </div>
                  {activeTab === 'global' && (
                    <div className="text-sm text-gray-500">
                      {formatAddress(record.player)}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-sm text-gray-400">
                  Block #{record.blockNumber}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2 mt-6">
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-2 rounded-md bg-white/10 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/20 transition-all duration-200"
          >
            Previous
          </button>
          
          {[...Array(totalPages)].map((_, index) => {
            const page = index + 1;
            const isCurrentPage = page === currentPage;
            const isNearCurrent = Math.abs(page - currentPage) <= 2;
            const isFirstOrLast = page === 1 || page === totalPages;
            
            if (!isNearCurrent && !isFirstOrLast) {
              if (page === 2 || page === totalPages - 1) {
                return <span key={page} className="px-2 text-gray-400">...</span>;
              }
              return null;
            }
            
            return (
              <button
                key={page}
                onClick={() => goToPage(page)}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                  isCurrentPage
                    ? 'bg-white/20 text-white'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                {page}
              </button>
            );
          })}
          
          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-2 rounded-md bg-white/10 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/20 transition-all duration-200"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default History;
