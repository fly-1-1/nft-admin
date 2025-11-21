<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">ERC1155 管理</h1>
        <p class="text-gray-600 mt-2">批量铸造和管理 ERC1155 多代币</p>
      </div>
      <router-link 
        to="/" 
        class="btn btn-secondary"
      >
        返回首页
      </router-link>
    </div>

    <!-- 子导航 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-2">
      <div class="flex space-x-2">
        <router-link
          to="/erc1155/mint"
          class="flex-1 px-4 py-3 rounded-lg font-medium transition-all duration-200 text-center"
          :class="[
            $route.path === '/erc1155/mint'
              ? 'bg-primary-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-gray-100'
          ]"
        >
          铸造代币
        </router-link>
        <router-link
          to="/erc1155/query"
          class="flex-1 px-4 py-3 rounded-lg font-medium transition-all duration-200 text-center"
          :class="[
            $route.path === '/erc1155/query'
              ? 'bg-primary-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-gray-100'
          ]"
        >
          查询信息
        </router-link>
        <router-link
          to="/erc1155/approve"
          class="flex-1 px-4 py-3 rounded-lg font-medium transition-all duration-200 text-center"
          :class="[
            $route.path === '/erc1155/approve'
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
.tab-switch-enter-active, .tab-switch-leave-active {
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
