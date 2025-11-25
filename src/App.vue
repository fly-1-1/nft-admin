<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex items-center justify-between">
          <!-- Logo -->
          <div class="flex-shrink-0">
            <router-link to="/" class="flex items-center space-x-3 hover:opacity-80 transition-opacity">
              <div class="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                <span class="text-white font-bold text-xl">N</span>
              </div>
              <div>
                <h1 class="text-2xl font-bold text-gray-900">NFT DApp</h1>
              </div>
            </router-link>
          </div>
          
          <!-- Centered Navigation -->
          <nav class="hidden md:flex items-center justify-center space-x-6 flex-1">
            <router-link 
              to="/" 
              class="text-gray-600 hover:text-gray-900 transition-colors"
              :class="{ 'text-primary-600 font-medium': $route.path === '/' }"
            >
              首页
            </router-link>
            <router-link 
              to="/deploy" 
              class="text-gray-600 hover:text-gray-900 transition-colors"
              :class="{ 'text-primary-600 font-medium': $route.path === '/deploy' }"
            >
              部署合约
            </router-link>
            <router-link 
              to="/erc721" 
              class="text-gray-600 hover:text-gray-900 transition-colors"
              :class="{ 'text-primary-600 font-medium': $route.path === '/erc721' }"
            >
              ERC721
            </router-link>
            <router-link 
              to="/erc721a" 
              class="text-gray-600 hover:text-gray-900 transition-colors"
              :class="{ 'text-primary-600 font-medium': $route.path === '/erc721a' }"
            >
              ERC721A
            </router-link>
            <router-link 
              to="/erc1155" 
              class="text-gray-600 hover:text-gray-900 transition-colors"
              :class="{ 'text-primary-600 font-medium': $route.path === '/erc1155' }"
            >
              ERC1155
            </router-link>
          </nav>
          
          <!-- Wallet Connect -->
          <div class="flex-shrink-0">
            <WalletConnect />
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <router-view v-slot="{ Component, route }">
        <Transition 
          :name="getTransitionName(route)" 
          mode="out-in"
          appear
        >
          <component :is="Component" :key="route.path" />
        </Transition>
      </router-view>
    </main>

    <!-- Footer -->
    <footer class="border-t border-gray-200 bg-white mt-auto">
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
import { useRoute } from 'vue-router'
import WalletConnect from './components/WalletConnect.vue'

const route = useRoute()

// 统一使用向上滑入动画
function getTransitionName(currentRoute) {
  // 所有页面都使用向上滑入动画
  return 'slide-up'
}
</script>

<style scoped>
/* 向上滑入动画 */
.slide-up-enter-active, .slide-up-leave-active {
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.slide-up-enter-from {
  opacity: 0;
  transform: translateY(30px);
}

.slide-up-leave-to {
  opacity: 0;
  transform: translateY(-30px);
}

/* 确保过渡容器有正确的定位 */
.slide-up-enter-active, .slide-up-leave-active {
  position: relative;
}
</style>
