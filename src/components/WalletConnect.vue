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
      <div class="hidden md:flex items-center space-x-2 px-3 py-2 bg-gray-100 rounded-lg">
        <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <span class="text-sm font-medium text-gray-700">{{ walletStore.networkName }}</span>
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
import { ref } from 'vue'
import { useWalletStore } from '../stores/wallet'

const walletStore = useWalletStore()
const connecting = ref(false)

async function handleConnect() {
  connecting.value = true
  try {
    await walletStore.connectWallet()
  } finally {
    connecting.value = false
  }
}
</script>
