<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
              <span class="text-white font-bold text-xl">N</span>
            </div>
            <div>
              <h1 class="text-2xl font-bold text-gray-900">NFT DApp</h1>
              <p class="text-sm text-gray-500">WTFApe & BAYC1155 管理平台</p>
            </div>
          </div>
          <WalletConnect />
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- 未连接钱包提示 -->
      <div v-if="!walletStore.isConnected" class="text-center py-20">
        <div class="inline-flex items-center justify-center w-20 h-20 bg-primary-100 rounded-full mb-6">
          <svg class="w-10 h-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">请连接钱包</h2>
        <p class="text-gray-600 mb-8">连接 MetaMask 钱包以开始使用 NFT DApp</p>
      </div>

      <!-- 已连接钱包 -->
      <div v-else class="space-y-8">
        <!-- Tabs -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-2">
          <div class="flex space-x-2">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              @click="currentTab = tab.id"
              :class="[
                'flex-1 px-4 py-3 rounded-lg font-medium transition-all duration-200',
                currentTab === tab.id
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              ]"
            >
              {{ tab.name }}
            </button>
          </div>
        </div>

        <!-- Tab Content -->
        <div>
          <DeployContract v-show="currentTab === 'deploy'" />
          <ERC721Manager v-show="currentTab === 'erc721'" />
          <ERC1155Manager v-show="currentTab === 'erc1155'" />
        </div>
      </div>
    </main>

    <!-- Footer -->
    <footer class="mt-20 border-t border-gray-200 bg-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <p class="text-center text-gray-500 text-sm">
          Built with Vue 3 + Ethers.js | 
          <a href="https://github.com" class="text-primary-600 hover:text-primary-700 ml-1">
            View on GitHub
          </a>
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useWalletStore } from './stores/wallet'
import WalletConnect from './components/WalletConnect.vue'
import DeployContract from './components/DeployContract.vue'
import ERC721Manager from './components/ERC721Manager.vue'
import ERC1155Manager from './components/ERC1155Manager.vue'

const walletStore = useWalletStore()

const currentTab = ref('deploy')
const tabs = [
  { id: 'deploy', name: '部署合约' },
  { id: 'erc721', name: 'ERC721 管理' },
  { id: 'erc1155', name: 'ERC1155 管理' }
]
</script>
