<template>
  <div>
    <button
      v-if="!walletStore.isConnected"
      @click="handleConnect"
      :disabled="connecting"
      class="btn btn-primary flex items-center space-x-2"
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
      <span>{{ connecting ? '连接中...' : '连接钱包' }}</span>
    </button>

    <div v-else class="flex items-center space-x-4">
      <!-- 网络信息 -->
      <div class="hidden md:flex relative">
        <button
          @click="showNetworkMenu = !showNetworkMenu"
          class="flex items-center space-x-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
        >
          <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span class="text-sm font-medium text-gray-700">{{ walletStore.networkName }}</span>
          <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        
        <!-- 网络切换菜单 -->
        <div
          v-if="showNetworkMenu"
          class="absolute top-full mt-2 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-64"
        >
          <div class="p-2">
            <div class="text-xs font-medium text-gray-500 mb-2 px-2">切换网络</div>
            <button
              v-for="network in supportedNetworks"
              :key="network.chainId"
              @click="handleSwitchNetwork(network.chainId)"
              :class="[
                'w-full flex items-center space-x-3 px-3 py-2 rounded-md text-sm transition-colors',
                walletStore.chainId === network.chainId
                  ? 'bg-primary-50 text-primary-700 border border-primary-200'
                  : 'hover:bg-gray-50 text-gray-700'
              ]"
            >
              <!-- 网络图标 -->
              <div class="w-6 h-6 flex-shrink-0">
                <img 
                  :src="network.icon" 
                  :alt="network.name"
                  class="w-full h-full rounded-full"
                  @error="handleImageError"
                />
              </div>
              <span class="font-medium flex-1 text-left">{{ network.name }}</span>
              <span v-if="walletStore.chainId === network.chainId" class="text-xs text-primary-600 flex items-center">
                <div class="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                当前
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- 余额 -->
      <div class="hidden lg:flex items-center space-x-2 px-3 py-2 bg-gray-100 rounded-lg">
        <svg class="w-4 h-4 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
          <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clip-rule="evenodd" />
        </svg>
        <span class="text-sm font-medium text-gray-700">{{ Number(walletStore.balance || 0).toFixed(4) }}</span>
      </div>

      <!-- 地址 -->
      <div class="flex items-center space-x-2 px-3 py-2 bg-primary-50 border border-primary-200 rounded-lg">
        <div class="w-6 h-6 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center">
          <span class="text-white text-xs font-bold">{{ walletStore.account.slice(2, 4).toUpperCase() }}</span>
        </div>
        <span class="text-sm font-mono font-medium text-primary-700">{{ walletStore.shortAddress }}</span>
      </div>

      <!-- 断开连接 -->
      <button
        @click="walletStore.disconnectWallet"
        class="btn btn-secondary"
        title="断开连接"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useWalletStore } from '../stores/wallet'

const walletStore = useWalletStore()
const connecting = ref(false)
const showNetworkMenu = ref(false)

const supportedNetworks = [
  { 
    chainId: 1, 
    name: 'Ethereum Mainnet',
    icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.png'
  },
  { 
    chainId: 56, 
    name: 'Binance Smart Chain',
    icon: 'https://cryptologos.cc/logos/bnb-bnb-logo.png'
  },
  { 
    chainId: 137, 
    name: 'Polygon Mainnet',
    icon: 'https://cryptologos.cc/logos/polygon-matic-logo.png'
  },
  { 
    chainId: 42161, 
    name: 'Arbitrum One',
    icon: 'https://cryptologos.cc/logos/arbitrum-arb-logo.png'
  },
  { 
    chainId: 11155111, 
    name: 'Sepolia Testnet',
    icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.png'
  },
  { 
    chainId: 31337, 
    name: 'Hardhat Local',
    icon: 'https://repository-images.githubusercontent.com/217862862/22c5b500-0e5b-11ea-8516-0d99b8a5c6b4'
  }
]

async function handleConnect() {
  connecting.value = true
  try {
    await walletStore.connectWallet()
  } finally {
    connecting.value = false
  }
}

async function handleSwitchNetwork(chainId) {
  showNetworkMenu.value = false
  
  if (chainId === walletStore.chainId) {
    return
  }
  
  try {
    await walletStore.switchNetwork(chainId)
  } catch (error) {
    console.error('切换网络失败:', error)
  }
}


function handleImageError(event) {
  // 如果图片加载失败，显示默认的网络图标
  event.target.style.display = 'none'
  const parent = event.target.parentElement
  parent.innerHTML = `
    <div class="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center">
      <svg class="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M4 2a2 2 0 00-2 2v11a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" />
      </svg>
    </div>
  `
}

// 点击外部关闭菜单
function handleClickOutside(event) {
  if (showNetworkMenu.value && !event.target.closest('.relative')) {
    showNetworkMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>
