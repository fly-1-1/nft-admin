# 合约编译说明

由于需要部署合约，你需要先编译 Solidity 合约以获取字节码。

## 选项 1: 使用 Hardhat 编译

1. 在项目根目录安装 Hardhat:
```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
```

2. 初始化 Hardhat:
```bash
npx hardhat init
```

3. 将 `../34_ERC721/` 和 `../ERC_1155/` 中的所有 `.sol` 文件复制到 `contracts/` 目录

4. 编译合约:
```bash
npx hardhat compile
```

5. 编译后的 artifacts 会在 `artifacts/contracts/` 目录中，包含 ABI 和字节码

6. 将编译后的字节码更新到 `src/contracts/WTFApe.json` 和 `src/contracts/BAYC1155.json` 的 `bytecode` 字段

## 选项 2: 使用 Remix IDE (推荐新手)

1. 打开 https://remix.ethereum.org/
2. 上传所有合约文件
3. 编译 `WTFApe.sol` 和 `BAYC1155.sol`
4. 在编译面板中复制 Bytecode
5. 将字节码粘贴到对应的 JSON 文件的 `bytecode` 字段

## 选项 3: 使用已部署的合约

如果你已经在测试网部署了合约，可以直接在 DApp 中输入合约地址使用现有合约，而不需要部署新合约。

## 注意事项

- 确保编译时使用的 Solidity 版本为 ^0.8.21
- WTFApe 构造函数需要两个参数: name 和 symbol
- BAYC1155 构造函数不需要参数
- 编译后的字节码应该是以 `0x` 开头的十六进制字符串
