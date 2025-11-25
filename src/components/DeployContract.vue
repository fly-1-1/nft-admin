<template>
  <div class="space-y-6">
    <div class="card">
      <h2 class="text-2xl font-bold text-gray-900 mb-6">部署 NFT 合约</h2>

      <!-- 合约类型选择 -->
      <div class="mb-6">
        <label class="label">选择合约类型</label>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            @click="contractType = 'WTFApe'"
            :class="[
              'p-6 rounded-xl border-2 transition-all duration-200',
              contractType === 'WTFApe'
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            ]"
          >
            <h3 class="text-lg font-semibold text-gray-900 mb-2">ERC721</h3>
            <p class="text-sm text-gray-600">标准 ERC721 NFT 合约，每个 Token 唯一</p>
            <div class="mt-4 flex items-center justify-center space-x-2 text-sm text-gray-500">
              <span class="badge badge-info">总量: 10,000</span>
              <span class="badge badge-success">ERC721</span>
            </div>
          </button>

          <button
            @click="contractType = 'ERC721A'"
            :class="[
              'p-6 rounded-xl border-2 transition-all duration-200',
              contractType === 'ERC721A'
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            ]"
          >
            <h3 class="text-lg font-semibold text-gray-900 mb-2">ERC721A</h3>
            <p class="text-sm text-gray-600">优化版 ERC721，批量铸造更省 Gas</p>
            <div class="mt-4 flex items-center justify-center space-x-2 text-sm text-gray-500">
              <span class="badge badge-info">批量优化</span>
              <span class="badge badge-success">ERC721A</span>
            </div>
          </button>
          
          <button
            @click="contractType = 'BAYC1155'"
            :class="[
              'p-6 rounded-xl border-2 transition-all duration-200',
              contractType === 'BAYC1155'
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            ]"
          >
            <h3 class="text-lg font-semibold text-gray-900 mb-2">ERC1155</h3>
            <p class="text-sm text-gray-600">多代币标准，支持批量操作</p>
            <div class="mt-4 flex items-center justify-center space-x-2 text-sm text-gray-500">
              <span class="badge badge-info">最大 ID: 10,000</span>
              <span class="badge badge-warning">ERC1155</span>
            </div>
          </button>
        </div>
      </div>

      <!-- WTFApe 部署表单 -->
      <div v-if="contractType === 'WTFApe'" class="space-y-4">
        <div>
          <label class="label">NFT 名称</label>
          <input
            v-model="wtfApeForm.name"
            type="text"
            class="input"
            placeholder="例如: WTF Ape Yacht Club"
          />
        </div>
        <div>
          <label class="label">NFT 符号</label>
          <input
            v-model="wtfApeForm.symbol"
            type="text"
            class="input"
            placeholder="例如: WTFAPE"
          />
        </div>
        <p class="text-sm text-gray-500">
          合约字节码已内置，直接填写名称和符号即可部署。
        </p>
      </div>

      <!-- ERC721A 部署表单 -->
      <div v-if="contractType === 'ERC721A'" class="space-y-4">
        <div>
          <label class="label">NFT 名称</label>
          <input
            v-model="erc721AForm.name"
            type="text"
            class="input"
            placeholder="例如: My ERC721A Collection"
          />
        </div>
        <div>
          <label class="label">NFT 符号</label>
          <input
            v-model="erc721AForm.symbol"
            type="text"
            class="input"
            placeholder="例如: M721A"
          />
        </div>
        <div class="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p class="text-sm text-blue-800">
            <strong>ERC721A 优势:</strong> 批量铸造时大幅节省 Gas 费用，适合大量 NFT 发行项目
          </p>
        </div>
        <p class="text-sm text-gray-500">
          合约字节码已内置，直接填写名称和符号即可部署。
        </p>
      </div>

      <!-- BAYC1155 部署表单 -->
      <div v-if="contractType === 'BAYC1155'" class="space-y-4">
        <div class="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p class="text-sm text-blue-800">
            <strong>注意:</strong> 合约构造函数不需要参数，名称和符号已预设为 "BAYC1155"
          </p>
        </div>
        <p class="text-sm text-gray-500">
          合约字节码已内置，无需手动粘贴。
        </p>
      </div>

      <!-- 部署按钮 -->
      <div class="mt-6 flex justify-end">
        <button
          @click="handleDeploy"
          :disabled="deploying || !canDeploy"
          class="btn btn-primary flex items-center space-x-2"
        >
          <svg v-if="deploying" class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>{{ deploying ? '部署中...' : '部署合约' }}</span>
        </button>
      </div>
    </div>

    <!-- 已部署的合约列表 -->
    <div v-if="hasDeployedContracts" class="card">
      <h3 class="text-xl font-bold text-gray-900 mb-4">已部署的合约</h3>

      <!-- WTFApe 合约 -->
      <div v-if="contractsStore.deployedContracts.WTFApe.length > 0" class="mb-6">
        <h4 class="text-lg font-semibold text-gray-700 mb-3">ERC721</h4>
        <div class="space-y-2">
          <div
            v-for="contract in contractsStore.deployedContracts.WTFApe"
            :key="contract.address"
            class="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
          >
            <div>
              <p class="font-medium text-gray-900">{{ contract.name }} ({{ contract.symbol }})</p>
              <p class="text-sm text-gray-600 font-mono">{{ contract.address }}</p>
              <p class="text-xs text-gray-500 mt-1">部署于: {{ formatDate(contract.deployedAt) }}</p>
            </div>
            <div class="flex items-center space-x-2">
              <button
                @click="copyAddress(contract.address)"
                class="text-primary-600 hover:text-primary-700 flex items-center space-x-1"
                title="复制地址"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16h8m-7 4h6a2 2 0 002-2V8l-4-4H9a2 2 0 00-2 2v2" />
                </svg>
                <span class="text-sm">复制</span>
              </button>
              <button
                @click="removeContract('WTFApe', contract.address)"
                class="text-red-600 hover:text-red-700"
                title="移除"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ERC721A 合约 -->
      <div v-if="contractsStore.deployedContracts.ERC721A.length > 0" class="mb-6">
        <h4 class="text-lg font-semibold text-gray-700 mb-3">ERC721A</h4>
        <div class="space-y-2">
          <div
            v-for="contract in contractsStore.deployedContracts.ERC721A"
            :key="contract.address"
            class="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
          >
            <div>
              <p class="font-medium text-gray-900">{{ contract.name }} ({{ contract.symbol }})</p>
              <p class="text-sm text-gray-600 font-mono">{{ contract.address }}</p>
              <p class="text-xs text-gray-500 mt-1">部署于: {{ formatDate(contract.deployedAt) }}</p>
            </div>
            <div class="flex items-center space-x-2">
              <button
                @click="copyAddress(contract.address)"
                class="text-primary-600 hover:text-primary-700 flex items-center space-x-1"
                title="复制地址"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16h8m-7 4h6a2 2 0 002-2V8l-4-4H9a2 2 0 00-2 2v2" />
                </svg>
                <span class="text-sm">复制</span>
              </button>
              <button
                @click="removeContract('ERC721A', contract.address)"
                class="text-red-600 hover:text-red-700"
                title="移除"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- BAYC1155 合约 -->
      <div v-if="contractsStore.deployedContracts.BAYC1155.length > 0">
        <h4 class="text-lg font-semibold text-gray-700 mb-3">ERC1155</h4>
        <div class="space-y-2">
          <div
            v-for="contract in contractsStore.deployedContracts.BAYC1155"
            :key="contract.address"
            class="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
          >
            <div>
              <p class="font-medium text-gray-900">{{ contract.name }} ({{ contract.symbol }})</p>
              <p class="text-sm text-gray-600 font-mono">{{ contract.address }}</p>
              <p class="text-xs text-gray-500 mt-1">部署于: {{ formatDate(contract.deployedAt) }}</p>
            </div>
            <div class="flex items-center space-x-2">
              <button
                @click="copyAddress(contract.address)"
                class="text-primary-600 hover:text-primary-700 flex items-center space-x-1"
                title="复制地址"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16h8m-7 4h6a2 2 0 002-2V8l-4-4H9a2 2 0 00-2 2v2" />
                </svg>
                <span class="text-sm">复制</span>
              </button>
              <button
                @click="removeContract('BAYC1155', contract.address)"
                class="text-red-600 hover:text-red-700"
                title="移除"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useWalletStore } from '../stores/wallet'
import { useContractsStore } from '../stores/contracts'
import { deployWTFApe, deployBAYC1155, deployERC721A } from '../utils/contractHelper'

const walletStore = useWalletStore()
const contractsStore = useContractsStore()

const contractType = ref('WTFApe')
const deploying = ref(false)

const wtfApeForm = ref({
  name: '',
  symbol: ''
})

const erc721AForm = ref({
  name: '',
  symbol: ''
})

const canDeploy = computed(() => {
  if (contractType.value === 'WTFApe') {
    return wtfApeForm.value.name && wtfApeForm.value.symbol
  }
  if (contractType.value === 'ERC721A') {
    return erc721AForm.value.name && erc721AForm.value.symbol
  }
  return true
})

const hasDeployedContracts = computed(() => {
  return contractsStore.deployedContracts.WTFApe.length > 0 ||
         contractsStore.deployedContracts.BAYC1155.length > 0 ||
         contractsStore.deployedContracts.ERC721A.length > 0
})

async function copyAddress(address) {
  try {
    await navigator.clipboard.writeText(address)
    alert('合约地址已复制到剪贴板')
  } catch (error) {
    console.error('复制地址失败:', error)
    alert('复制失败，请手动复制地址')
  }
}

async function handleDeploy() {
  if (!walletStore.signer) {
    alert('请先连接钱包')
    return
  }

  deploying.value = true
  try {
    let result
    if (contractType.value === 'WTFApe') {
      result = await deployWTFApe(
        walletStore.signer,
        wtfApeForm.value.name,
        wtfApeForm.value.symbol
      )
      
      contractsStore.addContract('WTFApe', result)
      
      // 重置表单
      wtfApeForm.value = { name: '', symbol: '' }
    } else if (contractType.value === 'ERC721A') {
      result = await deployERC721A(
        walletStore.signer,
        erc721AForm.value.name,
        erc721AForm.value.symbol
      )
      
      contractsStore.addContract('ERC721A', result)
      
      // 重置表单
      erc721AForm.value = { name: '', symbol: '' }
    } else {
      result = await deployBAYC1155(walletStore.signer)

      contractsStore.addContract('BAYC1155', result)

      // 无需重置表单
    }

    alert(`合约部署成功！\n地址: ${result.address}`)
  } catch (error) {
    console.error('部署失败:', error)
    alert(`部署失败: ${error.message}`)
  } finally {
    deploying.value = false
  }
}

function removeContract(type, address) {
  if (confirm('确定要移除这个合约吗？')) {
    contractsStore.removeContract(type, address)
  }
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString('zh-CN')
}
</script>
