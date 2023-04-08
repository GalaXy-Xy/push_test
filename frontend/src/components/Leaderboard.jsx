import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Award, Crown } from 'lucide-react';

const Leaderboard = ({ globalHistory, userStats, formatAddress }) => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // 计算排行榜数据
  useEffect(() => {
    if (!globalHistory || globalHistory.length === 0) {
      setIsLoading(false);
      return;
    }

    // 按用户地址分组并计算总奖金
    const userWinnings = {};
    globalHistory.forEach(record => {
      if (!userWinnings[record.player]) {
        userWinnings[record.player] = {
          address: record.player,
          totalWinnings: 0,
          totalSpins: 0
        };
      }
      userWinnings[record.player].totalWinnings += parseFloat(record.amount);
      userWinnings[record.player].totalSpins += 1;
    });

    // 转换为数组并按总奖金排序
    const sortedUsers = Object.values(userWinnings)
      .sort((a, b) => b.totalWinnings - a.totalWinnings)
      .slice(0, 10); // 只显示前10名

    setLeaderboard(sortedUsers);
    setIsLoading(false);
  }, [globalHistory]);

  // 获取排名图标
  const getRankIcon = (index) => {
    switch (index) {
      case 0:
        return <Crown className="w-6 h-6 text-yellow-400" />;
      case 1:
        return <Medal className="w-6 h-6 text-gray-300" />;
      case 2:
        return <Award className="w-6 h-6 text-amber-600" />;
      default:
        return <Trophy className="w-5 h-5 text-gray-400" />;
    }
  };

  // 获取排名颜色
  const getRankColor = (index) => {
    switch (index) {
      case 0:
        return 'text-yellow-400';
      case 1:
        return 'text-gray-300';
      case 2:
        return 'text-amber-600';
      default:
        return 'text-gray-400';
    }
  };

  if (isLoading) {
    return (
      <div className="card">
        <h2 className="text-2xl font-bold text-gold mb-6 flex items-center space-x-2">
          <Trophy className="w-6 h-6" />
          <span>Leaderboard</span>
        </h2>
        <div className="space-y-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="h-12 bg-white/10 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (leaderboard.length === 0) {
    return (
      <div className="card">
        <h2 className="text-2xl font-bold text-gold mb-6 flex items-center space-x-2">
          <Trophy className="w-6 h-6" />
          <span>Leaderboard</span>
        </h2>
        <div className="text-center py-8">
          <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-400">No spins yet. Be the first to spin!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-gold mb-6 flex items-center space-x-2">
        <Trophy className="w-6 h-6" />
        <span>Leaderboard</span>
      </h2>
      
      <div className="space-y-3">
        {leaderboard.map((user, index) => (
          <div
            key={user.address}
            className={`flex items-center justify-between p-4 rounded-lg transition-all duration-200 ${
              userStats && user.address === userStats.address
                ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30'
                : 'bg-white/5 hover:bg-white/10'
            }`}
          >
            <div className="flex items-center space-x-4">
              <div className="flex items-center justify-center w-8 h-8">
                {getRankIcon(index)}
              </div>
              <div>
                <div className={`font-bold ${getRankColor(index)}`}>
                  #{index + 1}
                </div>
                <div className="text-sm text-gray-300">
                  {formatAddress(user.address)}
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-lg font-bold text-gold">
                {user.totalWinnings.toFixed(4)} ETH
              </div>
              <div className="text-sm text-gray-400">
                {user.totalSpins} spin{user.totalSpins !== 1 ? 's' : ''}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {leaderboard.length < 10 && (
        <div className="mt-6 text-center">
          <p className="text-gray-400 text-sm">
            Only {leaderboard.length} player{leaderboard.length !== 1 ? 's' : ''} so far
          </p>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
