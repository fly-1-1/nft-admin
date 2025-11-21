<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-gray-900">ERC721 授权管理</h2>
        <p class="text-gray-600 mt-1">管理 ERC721 代币的授权和转账</p>
      </div>
    </div>

    <!-- 授权操作 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- 单个代币授权 -->
      <div class="card">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">单个代币授权</h3>
        <div class="space-y-4">
          <div>
            <label class="label">合约地址</label>
            <input
              v-model="approveForm.contractAddress"
              type="text"
              class="input"
              placeholder="输入 ERC721 合约地址"
            />
          </div>
          <div>
            <label class="label">授权给</label>
            <input
              v-model="approveForm.to"
              type="text"
              class="input"
              placeholder="输入被授权地址"
            />
          </div>
          <div>
            <label class="label">Token ID</label>
            <input
              v-model="approveForm.tokenId"
              type="number"
              class="input"
              placeholder="输入 Token ID"
            />
          </div>
          <button
            @click="handleApprove"
            :disabled="loading || !approveForm.contractAddress || !approveForm.to || !approveForm.tokenId"
            class="btn btn-primary w-full"
          >
            {{ loading && activeOperation === 'approve' ? '授权中...' : '授权' }}
          </button>
        </div>
      </div>

      <!-- 全部授权 -->
      <div class="card">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">全部授权</h3>
        <div class="space-y-4">
          <div>
            <label class="label">合约地址</label>
            <input
              v-model="approveAllForm.contractAddress"
              type="text"
              class="input"
              placeholder="输入 ERC721 合约地址"
            />
          </div>
          <div>
            <label class="label">操作员地址</label>
            <input
              v-model="approveAllForm.operator"
              type="text"
              class="input"
              placeholder="输入操作员地址"
            />
          </div>
          <div class="flex items-center space-x-2">
            <input
              v-model="approveAllForm.approved"
              type="checkbox"
              id="approved-checkbox"
              class="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <label for="approved-checkbox" class="text-sm text-gray-700">
              授权操作员管理所有代币
            </label>
          </div>
          <button
            @click="handleSetApprovalForAll"
            :disabled="loading || !approveAllForm.contractAddress || !approveAllForm.operator"
            class="btn btn-primary w-full"
          >
            {{ loading && activeOperation === 'approveAll' ? '设置中...' : '设置全部授权' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 转账操作 -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">转账</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label class="label">合约地址</label>
          <input
            v-model="transferForm.contractAddress"
            type="text"
            class="input"
            placeholder="输入 ERC721 合约地址"
          />
        </div>
        <div>
          <label class="label">从地址</label>
          <input
            v-model="transferForm.from"
            type="text"
            class="input"
            placeholder="输入发送方地址"
          />
        </div>
        <div>
          <label class="label">到地址</label>
          <input
            v-model="transferForm.to"
            type="text"
            class="input"
            placeholder="输入接收方地址"
          />
        </div>
        <div>
          <label class="label">Token ID</label>
          <input
            v-model="transferForm.tokenId"
            type="number"
            class="input"
            placeholder="输入 Token ID"
          />
        </div>
      </div>
      <div class="mt-4 flex justify-end">
        <button
          @click="handleTransfer"
          :disabled="loading || !transferForm.contractAddress || !transferForm.from || !transferForm.to || !transferForm.tokenId"
          class="btn btn-primary"
        >
          {{ loading && activeOperation === 'transfer' ? '转账中...' : '转账' }}
        </button>
      </div>
    </div>

    <!-- 操作记录 -->
    <div v-if="operationHistory.length > 0" class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">操作记录</h3>
      <div class="space-y-3">
        <div
          v-for="operation in operationHistory"
          :key="operation.id"
          class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
        >
          <div>
            <p class="font-medium text-gray-900">{{ operation.type }}</p>
            <p class="text-sm text-gray-600">{{ operation.details }}</p>
            <p class="text-sm text-gray-500">合约: {{ operation.contractAddress }}</p>
          </div>
          <div class="text-right">
            <span 
              :class="[
                'badge',
                operation.status === 'success' ? 'badge-success' : 'badge-warning'
              ]"
            >
              {{ operation.status === 'success' ? '成功' : '失败' }}
            </span>
            <p class="text-xs text-gray-500 mt-1">{{ operation.timestamp }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useWalletStore } from '../../stores/wallet'
import { ERC721Operations, getERC721Contract } from '../../utils/contractHelper'
import { ethers } from 'ethers'

const walletStore = useWalletStore()
const loading = ref(false)
const activeOperation = ref('')
const operationHistory = ref([])

const approveForm = reactive({
  contractAddress: '',
  to: '',
  tokenId: ''
})

const approveAllForm = reactive({
  contractAddress: '',
  operator: '',
  approved: false
})

const transferForm = reactive({
  contractAddress: '',
  from: '',
  to: '',
  tokenId: ''
})

function getContract(contractAddress) {
  if (!walletStore.signer) {
    throw new Error('请先连接钱包')
  }
  return getERC721Contract(contractAddress, walletStore.signer)
}

function addOperationRecord(type, details, contractAddress, status = 'success') {
  operationHistory.value.unshift({
    id: Date.now(),
    type,
    details,
    contractAddress,
    status,
    timestamp: new Date().toLocaleString()
  })
}

async function handleApprove() {
  loading.value = true
  activeOperation.value = 'approve'
  
  try {
    const contract = getContract(approveForm.contractAddress)
    await ERC721Operations.approve(contract, approveForm.to, approveForm.tokenId)
    
    addOperationRecord(
      '单个代币授权',
      `Token ID ${approveForm.tokenId} 授权给 ${approveForm.to}`,
      approveForm.contractAddress
    )
    
    alert('授权成功!')
    
    // 重置表单
    Object.assign(approveForm, {
      contractAddress: '',
      to: '',
      tokenId: ''
    })
  } catch (error) {
    addOperationRecord(
      '单个代币授权',
      `Token ID ${approveForm.tokenId} 授权失败: ${error.message}`,
      approveForm.contractAddress,
      'failed'
    )
    alert(`授权失败: ${error.message}`)
  } finally {
    loading.value = false
    activeOperation.value = ''
  }
}

async function handleSetApprovalForAll() {
  loading.value = true
  activeOperation.value = 'approveAll'
  
  try {
    const contract = getContract(approveAllForm.contractAddress)
    await ERC721Operations.setApprovalForAll(contract, approveAllForm.operator, approveAllForm.approved)
    
    addOperationRecord(
      '全部授权',
      `${approveAllForm.approved ? '授权' : '取消授权'} ${approveAllForm.operator} 管理所有代币`,
      approveAllForm.contractAddress
    )
    
    alert('设置成功!')
    
    // 重置表单
    Object.assign(approveAllForm, {
      contractAddress: '',
      operator: '',
      approved: false
    })
  } catch (error) {
    addOperationRecord(
      '全部授权',
      `设置失败: ${error.message}`,
      approveAllForm.contractAddress,
      'failed'
    )
    alert(`设置失败: ${error.message}`)
  } finally {
    loading.value = false
    activeOperation.value = ''
  }
}

async function handleTransfer() {
  loading.value = true
  activeOperation.value = 'transfer'
  
  try {
    const contract = getContract(transferForm.contractAddress)
    await ERC721Operations.transferFrom(contract, transferForm.from, transferForm.to, transferForm.tokenId)
    
    addOperationRecord(
      '转账',
      `Token ID ${transferForm.tokenId} 从 ${transferForm.from} 转到 ${transferForm.to}`,
      transferForm.contractAddress
    )
    
    alert('转账成功!')
    
    // 重置表单
    Object.assign(transferForm, {
      contractAddress: '',
      from: '',
      to: '',
      tokenId: ''
    })
  } catch (error) {
    addOperationRecord(
      '转账',
      `Token ID ${transferForm.tokenId} 转账失败: ${error.message}`,
      transferForm.contractAddress,
      'failed'
    )
    alert(`转账失败: ${error.message}`)
  } finally {
    loading.value = false
    activeOperation.value = ''
  }
}
</script>
