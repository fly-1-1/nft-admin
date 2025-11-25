import { ethers } from 'ethers'
import WTFApeArtifact from '../contracts/WTFApe.json'
import BAYC1155Artifact from '../contracts/BAYC1155.json'
import ERC721AArtifact from '../contracts/ERC721A.json'
import { APE_BYTE_CODE, BAYC_1155_BYTE_CODE, ERC721A_BYTE_CODE } from '../byteCode/byteCode'

function normalizeBytecode(input) {
  if (!input || typeof input !== 'string') return null

  let candidate = input.trim()
  if (!candidate) return null

  // 如果用户粘贴了完整的 Hardhat/Remix artifact JSON
  if (candidate.startsWith('0x{')) {
    candidate = candidate.slice(2)
  }

  if (candidate.startsWith('{')) {
    try {
      const artifact = JSON.parse(candidate)
      if (artifact && typeof artifact.bytecode === 'string') {
        candidate = artifact.bytecode
      }
    } catch (error) {
      // ignore JSON parse error, fall through to other strategies
    }
  }

  // 如果字符串里包含 "bytecode": "0x..."
  const bytecodeMatch = candidate.match(/"bytecode"\s*:\s*"(0x[0-9a-fA-F]*)"/)
  if (bytecodeMatch && bytecodeMatch[1]) {
    candidate = bytecodeMatch[1]
  }

  // 移除所有空白字符，保留 0x 开头
  candidate = candidate.replace(/\s+/g, '')

  // 去掉末尾的逗号、分号或引号等符号
  candidate = candidate.replace(/["'`,;]+$/, '')

  // 尝试提取第一个 0x 开头的十六进制串
  const hexMatch = candidate.match(/0x[0-9a-fA-F]+/)
  if (hexMatch && hexMatch[0].length > 2) {
    return hexMatch[0].toLowerCase()
  }

  if (/^0x[0-9a-fA-F]+$/.test(candidate) && candidate.length > 2) {
    return candidate.toLowerCase()
  }

  if (/^[0-9a-fA-F]+$/.test(candidate) && candidate.length > 0) {
    return `0x${candidate.toLowerCase()}`
  }

  return null
}

function resolveBytecode(bytecodeInput, fallbackBytecode, contractName) {
  const normalized = normalizeBytecode(bytecodeInput)
  const finalBytecode = normalized || fallbackBytecode

  if (!finalBytecode || finalBytecode === '0x') {
    throw new Error(
      `${contractName} 合约的字节码无效。请参考 COMPILE.md，粘贴以 0x 开头的十六进制 bytecode。若从 Remix 复制，请展开 Bytecode 折叠面板，点击 "Copy"（仅复制 0x... 部分）。`
    )
  }

  return finalBytecode
}

/**
 * 部署 WTFApe 合约
 */
export async function deployWTFApe(signer, name, symbol, bytecode) {
  try {
    const contractBytecode = resolveBytecode(bytecode, APE_BYTE_CODE || WTFApeArtifact.bytecode, 'WTFApe')

    // 创建合约工厂
    const factory = new ethers.ContractFactory(
      WTFApeArtifact.abi,
      contractBytecode,
      signer
    )

    // 部署合约
    const contract = await factory.deploy(name, symbol)
    await contract.waitForDeployment()

    const address = await contract.getAddress()
    console.log('WTFApe 部署成功:', address)

    return {
      contract,
      address,
      name,
      symbol
    }
  } catch (error) {
    console.error('部署 WTFApe 失败:', error)
    throw error
  }
}

/**
 * 部署 BAYC1155 合约
 */
export async function deployBAYC1155(signer, bytecode) {
  try {
    const contractBytecode = resolveBytecode(bytecode, BAYC_1155_BYTE_CODE || BAYC1155Artifact.bytecode, 'BAYC1155')

    // 创建合约工厂
    const factory = new ethers.ContractFactory(
      BAYC1155Artifact.abi,
      contractBytecode,
      signer
    )

    // 部署合约
    const contract = await factory.deploy()
    await contract.waitForDeployment()

    const address = await contract.getAddress()
    const name = await contract.name()
    const symbol = await contract.symbol()

    console.log('BAYC1155 部署成功:', address)

    return {
      contract,
      address,
      name,
      symbol
    }
  } catch (error) {
    console.error('部署 BAYC1155 失败:', error)
    throw error
  }
}

/**
 * 部署 ERC721A 合约
 */
export async function deployERC721A(signer, name, symbol, bytecode) {
  try {
    const contractBytecode = resolveBytecode(bytecode, ERC721A_BYTE_CODE || ERC721AArtifact.bytecode, 'ERC721A')

    // 创建合约工厂
    const factory = new ethers.ContractFactory(
      ERC721AArtifact.abi,
      contractBytecode,
      signer
    )

    // 部署合约
    const contract = await factory.deploy(name, symbol)
    await contract.waitForDeployment()

    const address = await contract.getAddress()
    console.log('ERC721A 部署成功:', address)

    return {
      contract,
      address,
      name,
      symbol
    }
  } catch (error) {
    console.error('部署 ERC721A 失败:', error)
    throw error
  }
}

/**
 * 获取 WTFApe 合约实例
 */
export function getWTFApeContract(address, signerOrProvider) {
  return new ethers.Contract(address, WTFApeArtifact.abi, signerOrProvider)
}

/**
 * 获取 BAYC1155 合约实例
 */
export function getBAYC1155Contract(address, signerOrProvider) {
  return new ethers.Contract(address, BAYC1155Artifact.abi, signerOrProvider)
}

/**
 * 获取 ERC721A 合约实例
 */
export function getERC721AContract(address, signerOrProvider) {
  return new ethers.Contract(address, ERC721AArtifact.abi, signerOrProvider)
}

/**
 * 通用 ERC721 合约实例获取函数（别名）
 */
export function getERC721Contract(address, signerOrProvider) {
  return getWTFApeContract(address, signerOrProvider)
}

/**
 * 通用 ERC1155 合约实例获取函数（别名）
 */
export function getERC1155Contract(address, signerOrProvider) {
  return getBAYC1155Contract(address, signerOrProvider)
}

/**
 * ERC721 操作
 */
export const ERC721Operations = {
  // 铸造
  async mint(contract, to, tokenId) {
    const tx = await contract.mint(to, tokenId)
    await tx.wait()
    return tx
  },

  async mintWithTokenURI(contract, to, tokenId, tokenURI) {
    const tx = await contract.mintWithTokenURI(to, tokenId, tokenURI)
    await tx.wait()
    return tx
  },

  // 转账
  async transferFrom(contract, from, to, tokenId) {
    const tx = await contract.transferFrom(from, to, tokenId)
    await tx.wait()
    return tx
  },

  // 安全转账
  async safeTransferFrom(contract, from, to, tokenId) {
    const tx = await contract['safeTransferFrom(address,address,uint256)'](from, to, tokenId)
    await tx.wait()
    return tx
  },

  // 授权
  async approve(contract, to, tokenId) {
    const tx = await contract.approve(to, tokenId)
    await tx.wait()
    return tx
  },

  // 批量授权
  async setApprovalForAll(contract, operator, approved) {
    const tx = await contract.setApprovalForAll(operator, approved)
    await tx.wait()
    return tx
  },

  // 查询余额
  async balanceOf(contract, owner) {
    return await contract.balanceOf(owner)
  },

  // 查询所有者
  async ownerOf(contract, tokenId) {
    return await contract.ownerOf(tokenId)
  },

  // 查询 URI
  async tokenURI(contract, tokenId) {
    return await contract.tokenURI(tokenId)
  },

  // 查询授权地址
  async getApproved(contract, tokenId) {
    return await contract.getApproved(tokenId)
  },

  // 查询批量授权
  async isApprovedForAll(contract, owner, operator) {
    return await contract.isApprovedForAll(owner, operator)
  }
}

/**
 * ERC721A 操作
 */
export const ERC721AOperations = {
  // 批量铸造（ERC721A 的核心优势）
  async safeMint(contract, to, quantity) {
    const tx = await contract.safeMint(to, quantity)
    await tx.wait()
    return tx
  },

  // 转账
  async transferFrom(contract, from, to, tokenId) {
    const tx = await contract.transferFrom(from, to, tokenId)
    await tx.wait()
    return tx
  },

  // 安全转账
  async safeTransferFrom(contract, from, to, tokenId) {
    const tx = await contract['safeTransferFrom(address,address,uint256)'](from, to, tokenId)
    await tx.wait()
    return tx
  },

  // 授权
  async approve(contract, to, tokenId) {
    const tx = await contract.approve(to, tokenId)
    await tx.wait()
    return tx
  },

  // 批量授权
  async setApprovalForAll(contract, operator, approved) {
    const tx = await contract.setApprovalForAll(operator, approved)
    await tx.wait()
    return tx
  },

  // 查询余额
  async balanceOf(contract, owner) {
    return await contract.balanceOf(owner)
  },

  // 查询所有者
  async ownerOf(contract, tokenId) {
    return await contract.ownerOf(tokenId)
  },

  // 查询 URI
  async tokenURI(contract, tokenId) {
    return await contract.tokenURI(tokenId)
  },

  // 查询授权地址
  async getApproved(contract, tokenId) {
    return await contract.getApproved(tokenId)
  },

  // 查询批量授权
  async isApprovedForAll(contract, owner, operator) {
    return await contract.isApprovedForAll(owner, operator)
  },

  // 查询总供应量
  async totalSupply(contract) {
    return await contract.totalSupply()
  },

  // 查询用户已铸造数量（ERC721A 特有）
  async numberMinted(contract, owner) {
    return await contract.numberMinted(owner)
  }
}

/**
 * ERC1155 操作
 */
export const ERC1155Operations = {
  // 铸造
  async mint(contract, to, id, amount) {
    const tx = await contract.mint(to, id, amount)
    await tx.wait()
    return tx
  },

  async mintWithTokenURI(contract, to, id, amount, tokenURI) {
    const tx = await contract.mintWithTokenURI(to, id, amount, tokenURI)
    await tx.wait()
    return tx
  },

  // 批量铸造
  async mintBatch(contract, to, ids, amounts) {
    const tx = await contract.mintBatch(to, ids, amounts)
    await tx.wait()
    return tx
  },

  // 转账
  async safeTransferFrom(contract, from, to, id, amount) {
    const tx = await contract.safeTransferFrom(from, to, id, amount, '0x')
    await tx.wait()
    return tx
  },

  // 批量转账
  async safeBatchTransferFrom(contract, from, to, ids, amounts) {
    const tx = await contract.safeBatchTransferFrom(from, to, ids, amounts, '0x')
    await tx.wait()
    return tx
  },

  // 批量授权
  async setApprovalForAll(contract, operator, approved) {
    const tx = await contract.setApprovalForAll(operator, approved)
    await tx.wait()
    return tx
  },

  // 查询余额
  async balanceOf(contract, account, id) {
    return await contract.balanceOf(account, id)
  },

  // 批量查询余额
  async balanceOfBatch(contract, accounts, ids) {
    return await contract.balanceOfBatch(accounts, ids)
  },

  // 查询 URI
  async uri(contract, id) {
    return await contract.uri(id)
  },

  async setTokenURI(contract, id, tokenURI) {
    const tx = await contract.setTokenURI(id, tokenURI)
    await tx.wait()
    return tx
  },

  // 查询授权
  async isApprovedForAll(contract, account, operator) {
    return await contract.isApprovedForAll(account, operator)
  }
}
