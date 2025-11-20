# NFT DApp - WTFApe & BAYC1155

这是一个基于 Vue 3 的去中心化应用（DApp），用于部署和管理 ERC721 (WTFApe) 和 ERC1155 (BAYC1155) NFT 合约。

## ✨ 功能特性

- 🦊 **连接钱包**: 支持 MetaMask 钱包连接
- 📝 **部署合约**: 一键部署 WTFApe (ERC721) 和 BAYC1155 (ERC1155) 合约
- 🎨 **铸造 NFT**: 支持单个和批量铸造（ERC1155）
- 💸 **转账功能**: 支持普通转账和安全转账
- 🔍 **查询信息**: 查询余额、所有者、URI 等
- ✅ **授权管理**: 单个授权和批量授权
- 💾 **本地存储**: 自动保存已部署的合约信息
- 🎯 **现代 UI**: 基于 TailwindCSS 的现代化界面设计

## 🚀 快速开始

### 前置要求

- Node.js >= 16
- MetaMask 浏览器扩展
- 测试网 ETH（用于部署和交易）

### 安装依赖

```bash
cd nft-dapp
npm install
```

### 编译合约

⚠️ **重要**: 在部署合约前，需要先编译 Solidity 合约获取字节码。

详细说明请参考 [COMPILE.md](./COMPILE.md)

### 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:3000 启动

### 构建生产版本

```bash
npm run build
```

## 📖 使用指南

详细的使用说明请参考 [USAGE.md](./USAGE.md)

### 基本流程

1. **连接钱包**: 点击右上角"连接钱包"按钮
2. **编译合约**: 按照 COMPILE.md 获取字节码
3. **部署合约**: 在"部署合约"页面部署 NFT 合约
4. **管理 NFT**: 在对应的管理页面进行铸造、转账等操作

## 🏗️ 项目结构

```
nft-dapp/
├── src/
│   ├── components/        # Vue 组件
│   │   ├── WalletConnect.vue       # 钱包连接组件
│   │   ├── DeployContract.vue      # 合约部署组件
│   │   ├── ERC721Manager.vue       # ERC721 管理组件
│   │   └── ERC1155Manager.vue      # ERC1155 管理组件
│   ├── contracts/         # 合约 ABI 和字节码
│   │   ├── WTFApe.json
│   │   └── BAYC1155.json
│   ├── stores/            # Pinia 状态管理
│   │   ├── wallet.js      # 钱包状态
│   │   └── contracts.js   # 合约状态
│   ├── utils/             # 工具函数
│   │   └── contractHelper.js  # 合约交互辅助函数
│   ├── App.vue            # 主应用组件
│   ├── main.js            # 应用入口
│   └── style.css          # 全局样式
├── COMPILE.md             # 合约编译说明
├── USAGE.md               # 详细使用指南
└── README.md              # 项目说明
```

## 💻 技术栈

- **前端框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **状态管理**: Pinia
- **Web3 库**: Ethers.js v6
- **样式框架**: TailwindCSS
- **合约标准**: ERC721, ERC1155

## 📋 合约信息

### WTFApe (ERC721)

- **总供应量**: 10,000
- **主要功能**:
  - `mint(address to, uint256 tokenId)` - 铸造 NFT
  - `transferFrom(address from, address to, uint256 tokenId)` - 转账
  - `safeTransferFrom(...)` - 安全转账
  - `approve(address to, uint256 tokenId)` - 授权
  - `setApprovalForAll(address operator, bool approved)` - 批量授权
  - `balanceOf(address owner)` - 查询余额
  - `ownerOf(uint256 tokenId)` - 查询所有者
  - `tokenURI(uint256 tokenId)` - 查询 URI

### BAYC1155 (ERC1155)

- **最大 ID**: 10,000
- **主要功能**:
  - `mint(address to, uint256 id, uint256 amount)` - 铸造
  - `mintBatch(address to, uint256[] ids, uint256[] amounts)` - 批量铸造
  - `safeTransferFrom(...)` - 转账
  - `safeBatchTransferFrom(...)` - 批量转账
  - `setApprovalForAll(address operator, bool approved)` - 授权
  - `balanceOf(address account, uint256 id)` - 查询余额
  - `balanceOfBatch(...)` - 批量查询余额
  - `uri(uint256 id)` - 查询 URI

## 🌐 支持的网络

- Ethereum Mainnet (Chain ID: 1)
- Goerli Testnet (Chain ID: 5)
- Sepolia Testnet (Chain ID: 11155111)
- Polygon Mainnet (Chain ID: 137)
- Mumbai Testnet (Chain ID: 80001)
- Hardhat Local (Chain ID: 31337)

## 🔗 测试网水龙头

获取测试 ETH：
- [Sepolia Faucet](https://sepoliafaucet.com/)
- [Goerli Faucet](https://goerlifaucet.com/)

## ⚠️ 注意事项

1. **安全性**: 
   - 永远不要分享私钥或助记词
   - 在主网部署前充分测试
   - 谨慎授权第三方地址

2. **Gas 费用**:
   - 所有链上操作需要支付 gas 费
   - 部署合约的 gas 费用较高
   - 建议先在测试网测试

3. **合约验证**:
   - 部署后建议在 Etherscan 上验证合约
   - 提高合约透明度和可信度

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 📞 联系方式

如有问题或建议，请通过 GitHub Issues 联系。
