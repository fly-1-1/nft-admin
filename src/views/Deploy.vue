<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">部署合约</h1>
        <p class="text-gray-600 mt-2">选择并部署 NFT 合约到区块链</p>
      </div>
      <router-link 
        to="/" 
        class="btn btn-secondary"
      >
        返回首页
      </router-link>
    </div>

    <DeployContract />
  </div>
</template>

<script setup>
import DeployContract from '../components/DeployContract.vue'
</script>
