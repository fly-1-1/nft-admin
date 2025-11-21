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
  const isInitialized = ref(false)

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
      31337: 'Hardhat Local',
      56: 'Binance Smart Chain',
      42161: 'Arbitrum One',
      8453: 'Base Mainnet',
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
    if (!provider.value || !account.value) {
      balance.value = '0'
      return
    }

    try {
      // 确保 provider 是最新的
      await ensureProvider()
      
      const bal = await provider.value.getBalance(account.value)
      balance.value = ethers.formatEther(bal)
      console.log('余额已更新:', balance.value)
    } catch (error) {
      console.error('获取余额失败:', error)
      balance.value = '0'
      
      // 延迟重试一次
      setTimeout(async () => {
        try {
          if (provider.value && account.value) {
            const bal = await provider.value.getBalance(account.value)
            balance.value = ethers.formatEther(bal)
            console.log('余额重试更新成功:', balance.value)
          }
        } catch (retryError) {
          console.error('余额重试更新失败:', retryError)
        }
      }, 1000)
    }
  }

  async function switchNetwork(targetChainId) {
    if (!window.ethereum) {
      alert('请安装 MetaMask!')
      return false
    }

    try {
      // 转换为十六进制格式
      const chainIdHex = `0x${targetChainId.toString(16)}`
      
      // 尝试切换网络
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: chainIdHex }]
      })
      
      console.log('网络切换请求已发送，等待 chainChanged 事件...')
      
      // 不在这里立即更新，让 chainChanged 事件处理器来处理
      // 这样可以确保网络真正切换完成后再更新
      
      return true
    } catch (error) {
      console.error('切换网络失败:', error)
      
      if (error.code === 4902) {
        alert('该网络未添加到 MetaMask，请手动添加后再试')
      } else {
        alert(`切换网络失败: ${error.message}`)
      }
      
      return false
    }
  }


  async function handleAccountsChanged(accounts) {
    if (!accounts || accounts.length === 0) {
      await clearConnection(false)
      return
    }

    console.log('账户已变化:', accounts[0])
    
    await ensureProvider()
    account.value = accounts[0]
    isConnected.value = true

    if (provider.value) {
      try {
        signer.value = markRaw(await provider.value.getSigner())
        console.log('Signer 已更新')
      } catch (error) {
        console.error('更新 signer 失败:', error)
      }
    }

    // 延迟一点更新余额，确保网络状态稳定
    setTimeout(async () => {
      await updateBalance()
    }, 500)
  }

  async function handleChainChanged(chainIdHex) {
    console.log('网络已变化:', chainIdHex)
    
    // 重新创建 provider 以确保使用新网络
    if (window.ethereum) {
      const web3Provider = new ethers.BrowserProvider(window.ethereum)
      provider.value = markRaw(web3Provider)
      
      // 更新 signer
      if (account.value) {
        try {
          signer.value = markRaw(await provider.value.getSigner())
        } catch (error) {
          console.error('更新 signer 失败:', error)
        }
      }
    }
    
    await updateNetworkInfo(chainIdHex)
    
    // 延迟更新余额，确保网络完全切换完成
    setTimeout(async () => {
      await updateBalance()
    }, 1000)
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
    isInitialized.value = false
  }

  // 初始化时检查钱包连接状态
  async function initializeWallet() {
    // 如果已经初始化过，直接返回当前连接状态
    if (isInitialized.value) {
      return isConnected.value
    }

    if (!window.ethereum) {
      isInitialized.value = true
      return false
    }

    try {
      // 检查是否已经连接
      const accounts = await window.ethereum.request({
        method: 'eth_accounts'
      })

      if (accounts && accounts.length > 0) {
        console.log('检测到已连接的钱包账户:', accounts[0])
        
        // 创建 provider 和 signer
        const web3Provider = new ethers.BrowserProvider(window.ethereum)
        provider.value = markRaw(web3Provider)
        
        await handleAccountsChanged(accounts)
        await updateNetworkInfo()

        // 监听账户/网络变化
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
        window.ethereum.removeListener('chainChanged', handleChainChanged)
        window.ethereum.on('accountsChanged', handleAccountsChanged)
        window.ethereum.on('chainChanged', handleChainChanged)

        isInitialized.value = true
        return true
      }
      
      isInitialized.value = true
      return false
    } catch (error) {
      console.error('初始化钱包失败:', error)
      isInitialized.value = true
      return false
    }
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
    updateBalance,
    switchNetwork,
    initializeWallet
  }
})
