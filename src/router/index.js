import { createRouter, createWebHistory } from 'vue-router'
import { useWalletStore } from '../stores/wallet'
import Home from '../views/Home.vue'
import Deploy from '../views/Deploy.vue'
import ERC721 from '../views/ERC721.vue'
import ERC721A from '../views/ERC721A.vue'
import ERC1155 from '../views/ERC1155.vue'

// ERC721 子页面
import ERC721Mint from '../views/erc721/Mint.vue'
import ERC721Query from '../views/erc721/Query.vue'
import ERC721Approve from '../views/erc721/Approve.vue'

// ERC721A 子页面
import ERC721AMint from '../views/erc721a/Mint.vue'
import ERC721AQuery from '../views/erc721a/Query.vue'
import ERC721AApprove from '../views/erc721a/Approve.vue'

// ERC1155 子页面
import ERC1155Mint from '../views/erc1155/Mint.vue'
import ERC1155Query from '../views/erc1155/Query.vue'
import ERC1155Approve from '../views/erc1155/Approve.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/deploy',
    name: 'Deploy',
    component: Deploy,
    meta: { requiresWallet: true }
  },
  {
    path: '/erc721',
    name: 'ERC721',
    component: ERC721,
    redirect: '/erc721/mint',
    meta: { requiresWallet: true },
    children: [
      {
        path: 'mint',
        name: 'ERC721Mint',
        component: ERC721Mint,
        meta: { requiresWallet: true }
      },
      {
        path: 'query',
        name: 'ERC721Query',
        component: ERC721Query,
        meta: { requiresWallet: true }
      },
      {
        path: 'approve',
        name: 'ERC721Approve',
        component: ERC721Approve,
        meta: { requiresWallet: true }
      }
    ]
  },
  {
    path: '/erc721a',
    name: 'ERC721A',
    component: ERC721A,
    redirect: '/erc721a/mint',
    meta: { requiresWallet: true },
    children: [
      {
        path: 'mint',
        name: 'ERC721AMint',
        component: ERC721AMint,
        meta: { requiresWallet: true }
      },
      {
        path: 'query',
        name: 'ERC721AQuery',
        component: ERC721AQuery,
        meta: { requiresWallet: true }
      },
      {
        path: 'approve',
        name: 'ERC721AApprove',
        component: ERC721AApprove,
        meta: { requiresWallet: true }
      }
    ]
  },
  {
    path: '/erc1155',
    name: 'ERC1155',
    component: ERC1155,
    redirect: '/erc1155/mint',
    meta: { requiresWallet: true },
    children: [
      {
        path: 'mint',
        name: 'ERC1155Mint',
        component: ERC1155Mint,
        meta: { requiresWallet: true }
      },
      {
        path: 'query',
        name: 'ERC1155Query',
        component: ERC1155Query,
        meta: { requiresWallet: true }
      },
      {
        path: 'approve',
        name: 'ERC1155Approve',
        component: ERC1155Approve,
        meta: { requiresWallet: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫：检查钱包连接状态
router.beforeEach(async (to, from, next) => {
  // 检查路由是否需要钱包连接
  const requiresWallet = to.matched.some(record => record.meta.requiresWallet)
  
  if (requiresWallet) {
    const walletStore = useWalletStore()
    
    // 如果钱包状态未初始化，先尝试初始化
    if (!walletStore.isConnected) {
      console.log('路由守卫：尝试初始化钱包连接...')
      
      try {
        const initialized = await walletStore.initializeWallet()
        
        if (initialized) {
          console.log('路由守卫：钱包初始化成功，允许访问')
          next()
          return
        }
      } catch (error) {
        console.error('路由守卫：钱包初始化失败', error)
      }
      
      // 初始化失败或钱包未连接，重定向到首页
      console.log('路由守卫：钱包未连接，重定向到首页')
      
      // 显示提示信息
      setTimeout(() => {
        alert('请先连接钱包才能访问此页面')
      }, 100)
      
      next({ name: 'Home' })
      return
    }
  }
  
  next()
})

export default router
