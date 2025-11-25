<template>
  <div class="space-y-6">
    <div class="card">
      <h2 class="text-2xl font-bold text-gray-900 mb-6">ERC721A 授权管理</h2>
      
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

      <!-- 授权类型选择 -->
      <div v-if="selectedContract" class="mb-6">
        <label class="label">授权类型</label>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            @click="activeTab = 'single'"
            :class="[
              'p-4 rounded-lg border text-left transition-colors',
              activeTab === 'single'
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            ]"
          >
            <h3 class="font-medium text-gray-900">单个 Token 授权</h3>
            <p class="text-sm text-gray-600 mt-1">授权特定 Token ID 给指定地址</p>
          </button>
          <button
            @click="activeTab = 'all'"
            :class="[
              'p-4 rounded-lg border text-left transition-colors',
              activeTab === 'all'
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            ]"
          >
            <h3 class="font-medium text-gray-900">批量授权</h3>
            <p class="text-sm text-gray-600 mt-1">授权所有 Token 给指定操作员</p>
          </button>
        </div>
      </div>

      <!-- 单个 Token 授权 -->
      <div v-if="selectedContract && activeTab === 'single'" class="space-y-4">
        <div>
          <label class="label">Token ID</label>
          <input
            v-model="singleApproveForm.tokenId"
            type="number"
            class="input"
            placeholder="例如: 1"
          />
        </div>
        <div>
          <label class="label">授权给地址</label>
          <input
            v-model="singleApproveForm.to"
            type="text"
            class="input"
            placeholder="0x..."
          />
        </div>
        <div class="flex space-x-3">
          <button
            @click="handleSingleApprove"
            :disabled="loading || !canSingleApprove"
            class="btn btn-primary flex items-center space-x-2"
          >
            <svg v-if="loading" class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ loading ? '授权中...' : '授权' }}</span>
          </button>
          <button
            @click="handleQuerySingleApproved"
            :disabled="loading || !singleApproveForm.tokenId"
            class="btn btn-secondary"
          >
            查询授权
          </button>
        </div>
      </div>

      <!-- 批量授权 -->
      <div v-if="selectedContract && activeTab === 'all'" class="space-y-4">
        <div>
          <label class="label">操作员地址</label>
          <input
            v-model="batchApproveForm.operator"
            type="text"
            class="input"
            placeholder="0x..."
          />
        </div>
        <div>
          <label class="label">授权状态</label>
          <select v-model="batchApproveForm.approved" class="input">
            <option :value="true">授权</option>
            <option :value="false">取消授权</option>
          </select>
        </div>
        <div class="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p class="text-sm text-yellow-800">
            <strong>注意：</strong>批量授权将允许操作员转移您的所有 NFT，请谨慎操作
          </p>
        </div>
        <div class="flex space-x-3">
          <button
            @click="handleBatchApprove"
            :disabled="loading || !canBatchApprove"
            class="btn btn-primary flex items-center space-x-2"
          >
            <svg v-if="loading" class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ loading ? '处理中...' : (batchApproveForm.approved ? '批量授权' : '取消授权') }}</span>
          </button>
          <button
            @click="handleQueryBatchApproved"
            :disabled="loading || !batchApproveForm.operator"
            class="btn btn-secondary"
          >
            查询授权状态
          </button>
        </div>
      </div>

      <!-- 查询结果 -->
      <div v-if="queryResult" class="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <h3 class="font-medium text-green-900 mb-2">查询结果</h3>
        <div class="text-sm text-green-800">
          <div v-if="queryResult.type === 'singleApproved'">
            <p><strong>Token ID:</strong> {{ queryResult.tokenId }}</p>
            <p><strong>授权地址:</strong> {{ queryResult.approved || '未授权' }}</p>
          </div>
          <div v-else-if="queryResult.type === 'batchApproved'">
            <p><strong>所有者:</strong> {{ queryResult.owner }}</p>
            <p><strong>操作员:</strong> {{ queryResult.operator }}</p>
            <p><strong>授权状态:</strong> {{ queryResult.approved ? '已授权' : '未授权' }}</p>
          </div>
        </div>
      </div>

      <!-- 错误信息 -->
      <div v-if="errorMessage" class="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
        <h3 class="font-medium text-red-900 mb-2">操作失败</h3>
        <p class="text-sm text-red-800">{{ errorMessage }}</p>
      </div>

      <!-- 无合约提示 -->
      <div v-else-if="contractsStore.deployedContracts.ERC721A.length === 0" class="text-center py-8">
        <p class="text-gray-500 mb-4">还没有部署的 ERC721A 合约</p>
        <router-link to="/deploy" class="btn btn-primary">
          去部署合约
        </router-link>
      </div>
    </div>

    <!-- 授权历史 -->
    <div v-if="approvalHistory.length > 0" class="card">
      <h3 class="text-xl font-bold text-gray-900 mb-4">授权历史</h3>
      <div class="space-y-2">
        <div
          v-for="record in approvalHistory"
          :key="record.id"
          class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
        >
          <div>
            <p class="font-medium">{{ record.type === 'single' ? '单个授权' : '批量授权' }}</p>
            <p class="text-sm text-gray-600">
              {{ record.type === 'single' ? `Token ID: ${record.tokenId}` : `操作员: ${record.operator}` }}
            </p>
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
const activeTab = ref('single')
const loading = ref(false)
const queryResult = ref(null)
const errorMessage = ref('')
const approvalHistory = ref([])

const singleApproveForm = ref({
  tokenId: '',
  to: ''
})

const batchApproveForm = ref({
  operator: '',
  approved: true
})

const canSingleApprove = computed(() => {
  return singleApproveForm.value.tokenId && singleApproveForm.value.to
})

const canBatchApprove = computed(() => {
  return batchApproveForm.value.operator
})

function getContract() {
  if (!selectedContract.value || !walletStore.signer) return null
  return getERC721AContract(selectedContract.value, walletStore.signer)
}

function clearResults() {
  queryResult.value = null
  errorMessage.value = ''
}

async function handleSingleApprove() {
  clearResults()
  loading.value = true
  try {
    const contract = getContract()
    await ERC721AOperations.approve(
      contract,
      singleApproveForm.value.to,
      singleApproveForm.value.tokenId
    )

    // 添加到历史记录
    approvalHistory.value.unshift({
      id: Date.now(),
      type: 'single',
      tokenId: singleApproveForm.value.tokenId,
      to: singleApproveForm.value.to,
      contract: selectedContract.value.slice(0, 8) + '...',
      timestamp: new Date().toISOString()
    })

    alert('单个 Token 授权成功！')
    
    // 重置表单
    singleApproveForm.value = { tokenId: '', to: '' }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}

async function handleBatchApprove() {
  clearResults()
  loading.value = true
  try {
    const contract = getContract()
    await ERC721AOperations.setApprovalForAll(
      contract,
      batchApproveForm.value.operator,
      batchApproveForm.value.approved
    )

    // 添加到历史记录
    approvalHistory.value.unshift({
      id: Date.now(),
      type: 'batch',
      operator: batchApproveForm.value.operator,
      approved: batchApproveForm.value.approved,
      contract: selectedContract.value.slice(0, 8) + '...',
      timestamp: new Date().toISOString()
    })

    alert(`批量授权${batchApproveForm.value.approved ? '设置' : '取消'}成功！`)
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}

async function handleQuerySingleApproved() {
  clearResults()
  loading.value = true
  try {
    const contract = getContract()
    const approved = await ERC721AOperations.getApproved(contract, singleApproveForm.value.tokenId)
    queryResult.value = {
      type: 'singleApproved',
      tokenId: singleApproveForm.value.tokenId,
      approved: approved === '0x0000000000000000000000000000000000000000' ? null : approved
    }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}

async function handleQueryBatchApproved() {
  clearResults()
  loading.value = true
  try {
    const contract = getContract()
    const approved = await ERC721AOperations.isApprovedForAll(
      contract,
      walletStore.address,
      batchApproveForm.value.operator
    )
    queryResult.value = {
      type: 'batchApproved',
      owner: walletStore.address,
      operator: batchApproveForm.value.operator,
      approved
    }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString('zh-CN')
}
</script>
