import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Trophy, Star, X } from 'lucide-react';

const LuckyWheel = ({ 
  isConnected, 
  hasEnoughETH, 
  spinWheel, 
  isLoading, 
  userStats,
  prizeAmounts 
}) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [rotation, setRotation] = useState(0);

  // 奖品配置
  const prizes = [
    { id: 0, name: 'No Prize', color: '#6B7280', icon: X, probability: 69 },
    { id: 1, name: 'Third Prize', color: '#F59E0B', icon: Star, probability: 20, amount: prizeAmounts.third },
    { id: 2, name: 'Second Prize', color: '#EF4444', icon: Trophy, probability: 10, amount: prizeAmounts.second },
    { id: 3, name: 'First Prize', color: '#10B981', icon: Gift, probability: 1, amount: prizeAmounts.first }
  ];

  // 处理抽奖
  const handleSpin = async () => {
    if (!isConnected || !hasEnoughETH || isLoading || isSpinning) return;

    try {
      setIsSpinning(true);
      setResult(null);

      // 开始旋转动画
      const spinDuration = 3000; // 3秒
      const randomRotation = Math.random() * 360 + 1440; // 至少转4圈
      setRotation(prev => prev + randomRotation);

      // 等待动画完成
      await new Promise(resolve => setTimeout(resolve, spinDuration));

      // 执行智能合约调用
      const receipt = await spinWheel();
      
      // 模拟结果（实际应该从合约事件中获取）
      const randomPrize = Math.random() * 100;
      let selectedPrize;
      
      if (randomPrize < 1) {
        selectedPrize = prizes[3]; // First Prize
      } else if (randomPrize < 11) {
        selectedPrize = prizes[2]; // Second Prize
      } else if (randomPrize < 31) {
        selectedPrize = prizes[1]; // Third Prize
      } else {
        selectedPrize = prizes[0]; // No Prize
      }

      setResult(selectedPrize);

    } catch (error) {
      console.error('Spin error:', error);
      setResult({ id: -1, name: 'Error', message: error.message });
    } finally {
      setIsSpinning(false);
    }
  };

  // 关闭结果弹窗
  const closeResult = () => {
    setResult(null);
  };

  // 计算轮盘角度
  const getWheelStyle = () => {
    return {
      transform: `rotate(${rotation}deg)`,
      transition: isSpinning ? 'transform 3s cubic-bezier(0.23, 1, 0.32, 1)' : 'none'
    };
  };

  // 计算每个扇形的角度
  const getSectorAngle = (index) => {
    return (360 / prizes.length) * index;
  };

  // 计算扇形路径
  const getSectorPath = (index) => {
    const angle = getSectorAngle(index);
    const nextAngle = getSectorAngle(index + 1);
    const radius = 120;
    const centerX = 150;
    const centerY = 150;
    
    const startAngle = (angle * Math.PI) / 180;
    const endAngle = (nextAngle * Math.PI) / 180;
    
    const x1 = centerX + radius * Math.cos(startAngle);
    const y1 = centerY + radius * Math.sin(startAngle);
    const x2 = centerX + radius * Math.cos(endAngle);
    const y2 = centerY + radius * Math.sin(endAngle);
    
    const largeArcFlag = nextAngle - angle <= 180 ? 0 : 1;
    
    return `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
  };

  return (
    <div className="flex flex-col items-center space-y-8">
      {/* 轮盘 */}
      <div className="relative">
        <div className="relative w-80 h-80">
          {/* 轮盘背景 */}
          <div className="absolute inset-0 rounded-full bg-white/20 backdrop-blur-sm border-4 border-white/30 shadow-2xl"></div>
          
          {/* 轮盘扇形 */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 300">
            {prizes.map((prize, index) => (
              <path
                key={prize.id}
                d={getSectorPath(index)}
                fill={prize.color}
                stroke="white"
                strokeWidth="2"
                className="hover:opacity-80 transition-opacity"
              />
            ))}
          </svg>
          
          {/* 旋转的轮盘 */}
          <div 
            className="absolute inset-0 rounded-full"
            style={getWheelStyle()}
          >
            <svg className="w-full h-full" viewBox="0 0 300 300">
              {prizes.map((prize, index) => {
                const Icon = prize.icon;
                const angle = getSectorAngle(index) + (360 / prizes.length) / 2;
                const iconX = 150 + 80 * Math.cos((angle * Math.PI) / 180);
                const iconY = 150 + 80 * Math.sin((angle * Math.PI) / 180);
                
                return (
                  <g key={prize.id}>
                    <path
                      d={getSectorPath(index)}
                      fill={prize.color}
                      stroke="white"
                      strokeWidth="2"
                    />
                    <foreignObject x={iconX - 15} y={iconY - 15} width="30" height="30">
                      <div className="flex items-center justify-center w-full h-full">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                    </foreignObject>
                  </g>
                );
              })}
            </svg>
          </div>
          
          {/* 中心指针 */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2">
            <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-white"></div>
          </div>
        </div>
      </div>

      {/* 抽奖按钮 */}
      <motion.button
        onClick={handleSpin}
        disabled={!isConnected || !hasEnoughETH || isLoading || isSpinning}
        className={`px-8 py-4 rounded-full text-xl font-bold shadow-2xl transform transition-all duration-200 ${
          !isConnected || !hasEnoughETH || isLoading || isSpinning
            ? 'bg-gray-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 hover:scale-105 active:scale-95'
        }`}
        whileHover={{ scale: !isConnected || !hasEnoughETH || isLoading || isSpinning ? 1 : 1.05 }}
        whileTap={{ scale: !isConnected || !hasEnoughETH || isLoading || isSpinning ? 1 : 0.95 }}
      >
        {isSpinning ? 'Spinning...' : 'Spin the Wheel!'}
      </motion.button>

      {/* 用户统计 */}
      {userStats && (
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="card p-4">
            <div className="text-2xl font-bold text-gold">{userStats.totalSpins}</div>
            <div className="text-sm text-gray-300">Total Spins</div>
          </div>
          <div className="card p-4">
            <div className="text-2xl font-bold text-gold">{userStats.totalWinnings} ETH</div>
            <div className="text-sm text-gray-300">Total Winnings</div>
          </div>
          <div className="card p-4">
            <div className="text-2xl font-bold text-gold">
              {userStats.totalSpins > 0 ? (parseFloat(userStats.totalWinnings) / userStats.totalSpins).toFixed(4) : '0'} ETH
            </div>
            <div className="text-sm text-gray-300">Avg per Spin</div>
          </div>
        </div>
      )}

      {/* 结果弹窗 */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={closeResult}
          >
            <motion.div
              className="card max-w-md mx-4 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              {result.id === -1 ? (
                // 错误状态
                <div className="space-y-4">
                  <X className="w-16 h-16 text-red-500 mx-auto" />
                  <h3 className="text-2xl font-bold text-red-500">Error</h3>
                  <p className="text-gray-300">{result.message}</p>
                </div>
              ) : (
                // 正常结果
                <div className="space-y-4">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
                    result.id === 0 ? 'bg-gray-500' : 'bg-gradient-to-r from-yellow-400 to-orange-500'
                  }`}>
                    <result.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gold">{result.name}</h3>
                  {result.amount && result.amount !== '0' && (
                    <p className="text-xl text-green-400">+{result.amount} ETH</p>
                  )}
                  <p className="text-gray-300">
                    {result.id === 0 ? 'Better luck next time!' : 'Congratulations!'}
                  </p>
                </div>
              )}
              <button
                onClick={closeResult}
                className="btn-primary mt-6"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LuckyWheel;
