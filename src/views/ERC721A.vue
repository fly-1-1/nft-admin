<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">ERC721A 管理</h1>
        <p class="text-gray-600 mt-2">铸造和管理 ERC721A NFT，支持批量铸造优化</p>
      </div>
      <div class="flex items-center gap-2">
        <router-link 
          to="/" 
          class="btn btn-secondary"
        >
          返回首页
        </router-link>
        <router-link 
          to="/deploy" 
          class="btn btn-primary"
        >
          部署合约
        </router-link>
      </div>
    </div>

    <!-- 子导航 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-2">
      <div class="flex space-x-2">
        <router-link
          to="/erc721a/mint"
          class="flex-1 px-4 py-3 rounded-lg font-medium transition-all duration-200 text-center"
          :class="[
            $route.path.startsWith('/erc721a/mint')
              ? 'bg-primary-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-gray-100'
          ]"
        >
          批量铸造
        </router-link>
        <router-link
          to="/erc721a/query"
          class="flex-1 px-4 py-3 rounded-lg font-medium transition-all duration-200 text-center"
          :class="[
            $route.path.startsWith('/erc721a/query')
              ? 'bg-primary-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-gray-100'
          ]"
        >
          查询信息
        </router-link>
        <router-link
          to="/erc721a/approve"
          class="flex-1 px-4 py-3 rounded-lg font-medium transition-all duration-200 text-center"
          :class="[
            $route.path.startsWith('/erc721a/approve')
              ? 'bg-primary-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-gray-100'
          ]"
        >
          授权管理
        </router-link>
      </div>
    </div>

    <!-- 子页面内容 -->
    <router-view v-slot="{ Component, route }">
      <Transition name="tab-switch" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </router-view>
  </div>
</template>

<script setup>
// 不需要导入组件，由路由管理
</script>

<style scoped>
/* Tab 切换动画 */
.tab-switch-enter-active,
.tab-switch-leave-active {
  transition: all 0.25s ease;
}

.tab-switch-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.tab-switch-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
