<template>
  <div class="space-y-6">
    <div class="card">
      <h2 class="text-2xl font-bold text-gray-900 mb-6">批量铸造 ERC721A NFT</h2>
      
      <!-- 合约选择 -->
      <div class="mb-6">
        <label class="label">选择 ERC721A 合约</label>
        <select v-model="selectedContract" class="input">
          <option value="">请选择合约</option>
          <option 
            v-for="contract in contractsStore.deployedContracts.ERC721A" 
            :key="contract.address"
            :value="contract.address"
          >
            {{ contract.name }} ({{ contract.symbol }}) - {{ contract.address.slice(0, 8) }}...
          </option>
        </select>
      </div>

      <!-- 铸造表单 -->
      <div v-if="selectedContract" class="space-y-4">
        <div>
          <label class="label">接收地址</label>
          <input
            v-model="mintForm.to"
            type="text"
            class="input"
            placeholder="0x..."
          />
        </div>
        
        <div>
          <label class="label">铸造数量</label>
          <input
            v-model.number="mintForm.quantity"
            type="number"
            min="1"
            max="100"
            class="input"
            placeholder="例如: 5"
          />
          <p class="text-sm text-gray-500 mt-1">
            ERC721A 优化了批量铸造，数量越多越省 Gas
          </p>
        </div>

        <div class="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 class="font-medium text-blue-900 mb-2">ERC721A 批量铸造优势</h3>
          <ul class="text-sm text-blue-800 space-y-1">
            <li>• 批量铸造时 Gas 费用几乎与单个铸造相同</li>
            <li>• Token ID 按顺序分配（例如：铸造 5 个会得到连续的 ID）</li>
            <li>• 适合大量 NFT 发行和空投场景</li>
          </ul>
        </div>

        <div class="flex justify-end">
          <button
            @click="handleMint"
            :disabled="loading || !canMint"
            class="btn btn-primary flex items-center space-x-2"
          >
            <svg v-if="loading" class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ loading ? '铸造中...' : '批量铸造' }}</span>
          </button>
        </div>
      </div>

      <!-- 无合约提示 -->
      <div v-else-if="contractsStore.deployedContracts.ERC721A.length === 0" class="text-center py-8">
        <p class="text-gray-500 mb-4">还没有部署的 ERC721A 合约</p>
        <router-link to="/deploy" class="btn btn-primary">
          去部署合约
        </router-link>
      </div>
    </div>

    <!-- 最近铸造记录 -->
    <div v-if="mintHistory.length > 0" class="card">
      <h3 class="text-xl font-bold text-gray-900 mb-4">最近铸造记录</h3>
      <div class="space-y-2">
        <div
          v-for="record in mintHistory"
          :key="record.id"
          class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
        >
          <div>
            <p class="font-medium">铸造 {{ record.quantity }} 个 NFT</p>
            <p class="text-sm text-gray-600">接收者: {{ record.to }}</p>
            <p class="text-xs text-gray-500">{{ formatDate(record.timestamp) }}</p>
          </div>
          <div class="text-right">
            <p class="text-sm font-mono text-gray-600">{{ record.contract }}</p>
            <p class="text-xs text-green-600">成功</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useWalletStore } from '../../stores/wallet'
import { useContractsStore } from '../../stores/contracts'
import { getERC721AContract, ERC721AOperations } from '../../utils/contractHelper'

const walletStore = useWalletStore()
const contractsStore = useContractsStore()

const selectedContract = ref('')
const loading = ref(false)
const mintHistory = ref([])

const mintForm = ref({
  to: '',
  quantity: 1
})

const canMint = computed(() => {
  return mintForm.value.to && 
         mintForm.value.quantity > 0 && 
         mintForm.value.quantity <= 100 &&
         selectedContract.value
})

function getContract() {
  if (!selectedContract.value || !walletStore.signer) return null
  return getERC721AContract(selectedContract.value, walletStore.signer)
}

async function handleMint() {
  loading.value = true
  try {
    const contract = getContract()
    if (!contract) {
      throw new Error('合约实例创建失败')
    }

    await ERC721AOperations.safeMint(
      contract,
      mintForm.value.to,
      mintForm.value.quantity
    )

    // 添加到历史记录
    mintHistory.value.unshift({
      id: Date.now(),
      to: mintForm.value.to,
      quantity: mintForm.value.quantity,
      contract: selectedContract.value.slice(0, 8) + '...',
      timestamp: new Date().toISOString()
    })

    alert(`批量铸造成功！铸造了 ${mintForm.value.quantity} 个 NFT`)
    
    // 重置表单
    mintForm.value = {
      to: '',
      quantity: 1
    }
  } catch (error) {
    console.error('铸造失败:', error)
    alert(`铸造失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString('zh-CN')
}
</script>
