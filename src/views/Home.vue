<template>
  <div class="space-y-8">
    <!-- Welcome Section -->
    <div class="text-center py-12">
      <h1 class="text-4xl font-bold text-gray-900 mb-4">
        欢迎使用 NFT DApp
      </h1>
      <p class="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
        一个功能完整的 NFT 管理平台，支持 ERC721 和 ERC1155 标准的部署、铸造和管理
      </p>
      
      <!-- 未连接钱包提示 -->
      <div v-if="!walletStore.isConnected" class="mb-8">
        <div class="inline-flex items-center justify-center w-20 h-20 bg-primary-100 rounded-full mb-6">
          <svg class="w-10 h-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">请连接钱包</h2>
        <p class="text-gray-600">连接 MetaMask 钱包以开始使用所有功能</p>
      </div>
    </div>

    <!-- Feature Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <router-link 
        to="/deploy" 
        class="card hover:shadow-lg transition-shadow duration-200 cursor-pointer group"
        :class="{ 'opacity-50 pointer-events-none': !walletStore.isConnected }"
      >
        <div class="text-center">
          <div class="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-200 transition-colors">
            <svg class="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">部署合约</h3>
          <p class="text-gray-600">快速部署 WTFApe (ERC721) 或 BAYC1155 (ERC1155) 合约</p>
        </div>
      </router-link>

      <router-link 
        to="/erc721" 
        class="card hover:shadow-lg transition-shadow duration-200 cursor-pointer group"
        :class="{ 'opacity-50 pointer-events-none': !walletStore.isConnected }"
      >
        <div class="text-center">
          <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-green-200 transition-colors">
            <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">ERC721 管理</h3>
          <p class="text-gray-600">铸造和管理 ERC721 NFT，支持自定义 metadata</p>
        </div>
      </router-link>

      <router-link 
        to="/erc1155" 
        class="card hover:shadow-lg transition-shadow duration-200 cursor-pointer group"
        :class="{ 'opacity-50 pointer-events-none': !walletStore.isConnected }"
      >
        <div class="text-center">
          <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors">
            <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">ERC1155 管理</h3>
          <p class="text-gray-600">批量铸造和管理 ERC1155 多代币，支持数量设置</p>
        </div>
      </router-link>
    </div>

    <!-- Stats Section (if wallet connected) -->
    <div v-if="walletStore.isConnected" class="bg-gray-50 rounded-xl p-6">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">钱包信息</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p class="text-sm text-gray-600">钱包地址</p>
          <p class="font-mono text-sm text-gray-900 break-all">{{ walletStore.account }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">网络</p>
          <p class="text-sm text-gray-900">{{ walletStore.chainId ? `Chain ID: ${walletStore.chainId}` : '未知' }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useWalletStore } from '../stores/wallet'

const walletStore = useWalletStore()
</script>
