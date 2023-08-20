# Lucky Wheel DApp 🎰

A decentralized lottery wheel DApp built on Ethereum Sepolia testnet. Users can connect their MetaMask wallet, pay a small fee (0.01 ETH), and spin the wheel to win prizes!

## 🌟 Features

- **Decentralized**: Built on Ethereum blockchain with smart contracts
- **Fair & Transparent**: All transactions and results are recorded on-chain
- **Interactive UI**: Beautiful spinning wheel with smooth animations
- **Real-time Stats**: Track your winnings and view leaderboards
- **History Tracking**: View personal and global spin history
- **Responsive Design**: Works on desktop and mobile devices

## 🎯 Prize Distribution

- **First Prize (1%)**: 0.05 ETH
- **Second Prize (10%)**: 0.02 ETH  
- **Third Prize (20%)**: 0.01 ETH
- **No Prize (69%)**: 0 ETH

## 🛠️ Tech Stack

### Smart Contract
- **Solidity** ^0.8.19
- **Hardhat** for development and testing
- **OpenZeppelin** for security patterns
- **Ethereum Sepolia** testnet

### Frontend
- **React** ^18.2.0
- **Vite** for fast development
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Ethers.js** for Web3 interactions

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- MetaMask wallet
- Sepolia testnet ETH

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/GalaXy-Xy/push_test.git
   cd push_test
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd frontend && npm install
   ```

3. **Set up environment variables**
   ```bash
   # Create .env file in root directory
   echo "SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY" > .env
   echo "PRIVATE_KEY=YOUR_PRIVATE_KEY" >> .env
   ```

4. **Compile and test smart contracts**
   ```bash
   npm run compile
   npm run test
   ```

5. **Deploy smart contracts**
   ```bash
   npm run deploy
   ```

6. **Start frontend development server**
   ```bash
   npm run frontend:dev
   ```

## 📁 Project Structure

```
push_test/
├── contracts/           # Smart contracts
│   └── LuckyWheel.sol   # Main lottery contract
├── scripts/             # Deployment scripts
│   ├── deploy.js        # Contract deployment
│   └── test-deployment.js # Deployment testing
├── test/                # Test files
│   ├── LuckyWheel.test.js # Unit tests
│   └── integration.test.js # Integration tests
├── frontend/            # React frontend
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── hooks/       # Custom hooks
│   │   └── utils/       # Utility functions
│   └── public/          # Static assets
└── artifacts/           # Compiled contracts
```

## 🔧 Smart Contract Details

### LuckyWheel Contract

The main contract implements a fair lottery system with the following features:

- **Reentrancy Protection**: Prevents reentrancy attacks
- **Access Control**: Owner-only functions for maintenance
- **Pausable**: Can be paused for emergency situations
- **Event Logging**: All spins and prizes are logged as events
- **User Statistics**: Track individual user performance

### Key Functions

- `spinWheel()`: Execute a lottery spin (payable)
- `getUserStats(address)`: Get user statistics
- `getUserHistory(address)`: Get user spin history
- `getGlobalHistory()`: Get all spins history
- `getContractBalance()`: Get contract ETH balance

## 🎮 How to Use

1. **Connect Wallet**: Click "Connect Wallet" and approve MetaMask connection
2. **Switch Network**: Ensure you're on Sepolia testnet
3. **Get Test ETH**: Visit [Sepolia Faucet](https://sepoliafaucet.com/) to get test ETH
4. **Spin the Wheel**: Click "Spin the Wheel!" and confirm the transaction
5. **View Results**: Check your winnings and update your stats

## 🧪 Testing

### Run Tests

```bash
# Run all tests
npm run test

# Run specific test file
npx hardhat test test/LuckyWheel.test.js

# Run integration tests
npx hardhat test test/integration.test.js
```

### Test Coverage

The test suite covers:
- Contract deployment and initialization
- Spin functionality and prize distribution
- User statistics and history tracking
- Access control and security features
- Edge cases and error handling
- Gas optimization

## 🚀 Deployment

### Deploy to Sepolia

1. **Configure network settings** in `hardhat.config.js`
2. **Add your private key** to environment variables
3. **Deploy the contract**:
   ```bash
   npm run deploy
   ```
4. **Update contract address** in frontend configuration
5. **Build and deploy frontend**:
   ```bash
   npm run frontend:build
   ```

### Frontend Deployment

The frontend can be deployed to any static hosting service:

- **Vercel**: `vercel --prod`
- **Netlify**: Connect your GitHub repository
- **IPFS**: Upload the `dist` folder

## 🔒 Security Considerations

- **Testnet Only**: This is a testnet application for demonstration
- **Randomness**: Uses block-based randomness (not suitable for mainnet)
- **Access Control**: Owner functions are properly protected
- **Reentrancy**: Protected against reentrancy attacks
- **Pausable**: Can be paused in emergency situations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚠️ Disclaimer

This is a testnet application for educational purposes. Do not use real funds or deploy to mainnet without proper security audits.

## 🆘 Support

If you encounter any issues:

1. Check the [Issues](https://github.com/GalaXy-Xy/push_test/issues) page
2. Create a new issue with detailed description
3. Join our community discussions

## 🙏 Acknowledgments

- [OpenZeppelin](https://openzeppelin.com/) for security patterns
- [Hardhat](https://hardhat.org/) for development framework
- [React](https://reactjs.org/) for frontend framework
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Framer Motion](https://www.framer.com/motion/) for animations

---

**Happy Spinning! 🎰✨**
