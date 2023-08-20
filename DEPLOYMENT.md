# Deployment Guide

This guide will help you deploy the Lucky Wheel DApp to Ethereum Sepolia testnet.

## Prerequisites

- Node.js (v16 or higher)
- MetaMask wallet with Sepolia testnet configured
- Sepolia testnet ETH (get from [Sepolia Faucet](https://sepoliafaucet.com/))
- Infura or Alchemy account for RPC endpoint

## Step 1: Environment Setup

1. **Create environment file**:
   ```bash
   cp .env.example .env
   ```

2. **Configure environment variables**:
   ```env
   SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
   PRIVATE_KEY=YOUR_PRIVATE_KEY_WITHOUT_0x_PREFIX
   ```

## Step 2: Smart Contract Deployment

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Compile contracts**:
   ```bash
   npm run compile
   ```

3. **Run tests**:
   ```bash
   npm run test
   ```

4. **Deploy to Sepolia**:
   ```bash
   npm run deploy
   ```

5. **Verify deployment**:
   ```bash
   node scripts/test-deployment.js
   ```

## Step 3: Frontend Configuration

1. **Update contract address**:
   ```javascript
   // frontend/src/utils/contractConfig.js
   export const CONTRACT_CONFIG = {
     ADDRESS: 'YOUR_DEPLOYED_CONTRACT_ADDRESS',
     // ... rest of config
   };
   ```

2. **Update RPC URL**:
   ```javascript
   // frontend/src/hooks/useWeb3.js
   const SEPOLIA_RPC_URL = 'https://sepolia.infura.io/v3/YOUR_INFURA_KEY';
   ```

## Step 4: Frontend Deployment

1. **Install frontend dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Build for production**:
   ```bash
   npm run build
   ```

3. **Deploy to hosting service**:
   - **Vercel**: `vercel --prod`
   - **Netlify**: Upload `dist` folder
   - **IPFS**: Use IPFS desktop app

## Step 5: Contract Verification

1. **Verify on Etherscan**:
   ```bash
   npx hardhat verify --network sepolia CONTRACT_ADDRESS
   ```

2. **Check contract on Sepolia Etherscan**:
   - Visit: https://sepolia.etherscan.io/address/YOUR_CONTRACT_ADDRESS

## Step 6: Testing the Deployment

1. **Connect MetaMask** to Sepolia testnet
2. **Get test ETH** from faucet
3. **Visit your deployed frontend**
4. **Test the full flow**:
   - Connect wallet
   - Switch to Sepolia
   - Spin the wheel
   - Check transactions on Etherscan

## Troubleshooting

### Common Issues

1. **"Insufficient funds" error**:
   - Ensure you have enough Sepolia ETH
   - Check gas price settings

2. **"Network not supported" error**:
   - Verify MetaMask is on Sepolia testnet
   - Check network configuration

3. **Contract interaction fails**:
   - Verify contract address is correct
   - Check contract is deployed and verified
   - Ensure ABI matches deployed contract

### Gas Optimization

- Use gas estimation for transactions
- Implement gas price optimization
- Consider using gasless transactions (if applicable)

## Security Checklist

- [ ] Contract is deployed to correct network
- [ ] Contract is verified on Etherscan
- [ ] All tests pass
- [ ] No sensitive data in frontend code
- [ ] Environment variables are secure
- [ ] Contract is properly funded

## Monitoring

1. **Monitor contract events** on Etherscan
2. **Track gas usage** and costs
3. **Monitor user interactions** and errors
4. **Set up alerts** for critical events

## Maintenance

1. **Regular contract balance checks**
2. **Monitor for failed transactions**
3. **Update frontend dependencies**
4. **Backup important data**

## Support

If you encounter issues during deployment:

1. Check the [Issues](https://github.com/GalaXy-Xy/push_test/issues) page
2. Review the [README](README.md) for common solutions
3. Create a new issue with deployment logs

---

**Happy Deploying! 🚀**
