# NFT DApp 使用指南

## 快速开始

### 1. 安装依赖

```bash
cd nft-dapp
npm install
```

### 2. 编译合约

在部署合约前，你需要先编译 Solidity 合约以获取字节码。详细说明请参考 `COMPILE.md`。

有两种方式：

#### 方式 A: 使用 Remix IDE (推荐新手)

1. 访问 https://remix.ethereum.org/
2. 将 `../34_ERC721/` 和 `../ERC_1155/` 中的所有 `.sol` 文件上传
3. 编译 `WTFApe.sol` 和 `BAYC1155.sol`
4. 复制字节码并粘贴到部署表单中

#### 方式 B: 使用 Hardhat

```bash
# 在项目根目录安装 Hardhat
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox

# 初始化 Hardhat
npx hardhat init

# 将合约文件复制到 contracts/ 目录
cp -r ../34_ERC721/*.sol contracts/
cp -r ../ERC_1155/*.sol contracts/

# 编译
npx hardhat compile

# 编译后的 artifacts 在 artifacts/contracts/ 目录
```

将编译后的字节码更新到：
- `src/contracts/WTFApe.json` 的 `bytecode` 字段
- `src/contracts/BAYC1155.json` 的 `bytecode` 字段

### 3. 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:3000 启动

### 4. 连接钱包

1. 确保已安装 MetaMask 浏览器扩展
2. 切换到测试网络（推荐 Sepolia 或 Goerli）
3. 点击"连接钱包"按钮
4. 在 MetaMask 中确认连接

## 功能使用

### 部署合约

1. 导航到"部署合约"标签
2. 选择要部署的合约类型：
   - **WTFApe (ERC721)**: 需要输入名称和符号
   - **BAYC1155 (ERC1155)**: 无需额外参数
3. （可选）粘贴编译好的字节码
4. 点击"部署合约"
5. 在 MetaMask 中确认交易
6. 等待部署完成

部署成功后，合约信息会显示在页面下方，并自动保存到浏览器本地存储。

### ERC721 管理

#### 查询操作

- **查询余额**: 输入地址查看该地址持有的 NFT 数量
- **查询所有者**: 输入 Token ID 查看该 NFT 的所有者
- **查询 URI**: 输入 Token ID 查看该 NFT 的 metadata URI
- **查询授权**: 输入 Token ID 查看被授权的地址

#### 铸造 NFT

1. 输入接收地址（可以是任何有效的以太坊地址）
2. 输入 Token ID（0-9999）
3. 点击"铸造"
4. 在 MetaMask 中确认交易

#### 转账 NFT

1. 输入发送方地址（必须是你控制的地址）
2. 输入接收方地址
3. 输入 Token ID
4. 选择转账方式：
   - **普通转账**: 使用 `transferFrom`
   - **安全转账**: 使用 `safeTransferFrom`（推荐）
5. 在 MetaMask 中确认交易

#### 授权管理

**单个授权 (approve)**:
- 授权特定地址操作指定的 Token ID

**批量授权 (setApprovalForAll)**:
- 授权操作者管理你所有的 NFT

### ERC1155 管理

#### 查询操作

- **查询余额**: 输入账户地址和 Token ID
- **查询 URI**: 输入 Token ID 查看 metadata URI

#### 铸造 NFT

**单个铸造**:
1. 输入接收地址
2. 输入 Token ID（0-9999）
3. 输入铸造数量
4. 点击"铸造"

**批量铸造**:
1. 输入接收地址
2. 输入多个 Token IDs（逗号分隔，例如: 1,2,3）
3. 输入对应的数量（逗号分隔，例如: 10,20,30）
4. 点击"批量铸造"

#### 转账 NFT

**单个转账**:
1. 输入发送方和接收方地址
2. 输入 Token ID 和转账数量
3. 点击"转账"

**批量转账**:
1. 输入发送方和接收方地址
2. 输入多个 Token IDs（逗号分隔）
3. 输入对应的数量（逗号分隔）
4. 点击"批量转账"

#### 授权管理

使用 `setApprovalForAll` 授权操作者管理你所有的 ERC1155 代币。

## 注意事项

### 网络选择

- **开发测试**: 使用 Hardhat 本地网络或测试网（Sepolia、Goerli）
- **生产环境**: 使用以太坊主网（需要真实 ETH）

### Gas 费用

- 所有区块链操作都需要支付 gas 费用
- 确保你的钱包有足够的测试币或 ETH
- 部署合约的 gas 费用最高

### 测试网水龙头

获取测试币：
- Sepolia: https://sepoliafaucet.com/
- Goerli: https://goerlifaucet.com/

### 安全提示

1. **私钥安全**: 永远不要分享你的私钥或助记词
2. **测试先行**: 在测试网上充分测试后再部署到主网
3. **合约验证**: 部署后在 Etherscan 上验证合约源码
4. **授权谨慎**: 批量授权给不信任的地址可能导致资产损失

## 故障排除

### 无法连接钱包

- 确保已安装 MetaMask
- 刷新页面重试
- 检查 MetaMask 是否已解锁

### 交易失败

- 检查账户余额是否充足
- 确认 gas 限制设置合理
- 查看 MetaMask 中的错误信息

### 部署失败

- 确保已提供有效的字节码
- 检查网络连接
- 确认 gas 费用充足

### 合约调用失败

- 确认使用的是正确的合约地址
- 检查输入参数是否有效
- 确保拥有执行操作的权限（如转账需要是 owner 或被授权）

## 开发者信息

### 项目结构

```
nft-dapp/
├── src/
│   ├── components/        # Vue 组件
│   │   ├── WalletConnect.vue
│   │   ├── DeployContract.vue
│   │   ├── ERC721Manager.vue
│   │   └── ERC1155Manager.vue
│   ├── contracts/         # 合约 ABI 和字节码
│   │   ├── WTFApe.json
│   │   └── BAYC1155.json
│   ├── stores/            # Pinia 状态管理
│   │   ├── wallet.js
│   │   └── contracts.js
│   ├── utils/             # 工具函数
│   │   └── contractHelper.js
│   ├── App.vue            # 主应用组件
│   ├── main.js            # 入口文件
│   └── style.css          # 全局样式
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

### 技术栈

- **前端框架**: Vue 3 (Composition API)
- **构建工具**: Vite
- **状态管理**: Pinia
- **Web3 库**: Ethers.js v6
- **样式**: TailwindCSS
- **合约标准**: ERC721, ERC1155

### 扩展开发

如需添加新功能：

1. 在 `src/utils/contractHelper.js` 中添加合约操作函数
2. 在对应的管理组件中调用新函数
3. 更新 UI 以展示新功能

## 许可证

MIT License
