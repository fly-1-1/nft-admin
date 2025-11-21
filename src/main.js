import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import './style.css'
import App from './App.vue'
import { useWalletStore } from './stores/wallet'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// 应用挂载
app.mount('#app')

// 应用启动时初始化钱包（只会执行一次）
const walletStore = useWalletStore()
walletStore.initializeWallet()
