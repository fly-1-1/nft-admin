import { defineStore } from 'pinia'
import { ref, computed, markRaw, shallowRef } from 'vue'
import { ethers } from 'ethers'

export const useWalletStore = defineStore('wallet', () => {
  // State
  const provider = shallowRef(null)
  const signer = shallowRef(null)
  const account = ref('')
  const chainId = ref(null)
  const balance = ref('0')
  const isConnected = ref(false)

  // Getters
  const shortAddress = computed(() => {
    if (!account.value) return ''
    return `${account.value.slice(0, 6)}...${account.value.slice(-4)}`
  })

  const networkName = computed(() => {
    const networks = {
      1: 'Ethereum Mainnet',
      5: 'Goerli Testnet',
      11155111: 'Sepolia Testnet',
      137: 'Polygon Mainnet',
      80001: 'Mumbai Testnet',
      31337: 'Hardhat Local'
    }
    return networks[chainId.value] || `Chain ID: ${chainId.value}`
  })

  // Actions
  async function connectWallet() {
    if (!window.ethereum) {
      alert('请安装 MetaMask!')
      return false
    }

    try {
      // 请求账户访问
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      })

      // 创建 provider 和 signer
      const web3Provider = new ethers.BrowserProvider(window.ethereum)
      provider.value = markRaw(web3Provider)
      await handleAccountsChanged(accounts)
      await updateNetworkInfo()

      // 监听账户/网络变化，避免重复注册
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum.removeListener('chainChanged', handleChainChanged)
      window.ethereum.on('accountsChanged', handleAccountsChanged)
      window.ethereum.on('chainChanged', handleChainChanged)

      return true
    } catch (error) {
      console.error('连接钱包失败:', error)
      return false
    }
  }

  async function disconnectWallet() {
    await clearConnection(true)
  }

  async function updateBalance() {
    if (!provider.value || !account.value) return

    try {
      const bal = await provider.value.getBalance(account.value)
      balance.value = ethers.formatEther(bal)
    } catch (error) {
      console.error('获取余额失败:', error)
    }
  }

  async function handleAccountsChanged(accounts) {
    if (!accounts || accounts.length === 0) {
      await clearConnection(false)
      return
    }

    await ensureProvider()
    account.value = accounts[0]
    isConnected.value = true

    if (provider.value) {
      try {
        signer.value = markRaw(await provider.value.getSigner())
      } catch (error) {
        console.error('更新 signer 失败:', error)
      }
    }

    await updateBalance()
  }

  async function handleChainChanged(chainIdHex) {
    await updateNetworkInfo(chainIdHex)
    await updateBalance()
  }

  async function ensureProvider() {
    if (provider.value || !window.ethereum) return provider.value

    const web3Provider = new ethers.BrowserProvider(window.ethereum)
    provider.value = markRaw(web3Provider)
    return provider.value
  }

  async function updateNetworkInfo(chainIdHex) {
    if (typeof chainIdHex === 'string') {
      try {
        chainId.value = Number.parseInt(chainIdHex, 16)
      } catch (error) {
        console.warn('解析链 ID 失败:', error)
      }
    }

    if (!provider.value) return

    try {
      const network = await provider.value.getNetwork()
      chainId.value = Number(network.chainId)
    } catch (error) {
      console.error('获取网络信息失败:', error)
    }
  }

  async function clearConnection(revokePermissions) {
    if (window.ethereum) {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum.removeListener('chainChanged', handleChainChanged)

      if (revokePermissions && typeof window.ethereum.request === 'function') {
        try {
          await window.ethereum.request({
            method: 'wallet_revokePermissions',
            params: [{ eth_accounts: {} }]
          })
        } catch (error) {
          console.warn('撤销 DApp 授权失败:', error)
        }
      }
    }

    provider.value = null
    signer.value = null
    account.value = ''
    chainId.value = null
    balance.value = '0'
    isConnected.value = false
  }

  return {
    // State
    provider,
    signer,
    account,
    chainId,
    balance,
    isConnected,
    // Getters
    shortAddress,
    networkName,
    // Actions
    connectWallet,
    disconnectWallet,
    updateBalance
  }
})
