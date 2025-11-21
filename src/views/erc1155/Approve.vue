<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-gray-900">ERC1155 授权管理</h2>
        <p class="text-gray-600 mt-1">管理 ERC1155 多代币的授权和转账</p>
      </div>
    </div>

    <!-- 授权操作 -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">全部授权</h3>
      <div class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="label">合约地址</label>
            <input
              v-model="approveForm.contractAddress"
              type="text"
              class="input"
              placeholder="输入 ERC1155 合约地址"
            />
          </div>
          <div>
            <label class="label">操作员地址</label>
            <input
              v-model="approveForm.operator"
              type="text"
              class="input"
              placeholder="输入操作员地址"
            />
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <input
            v-model="approveForm.approved"
            type="checkbox"
            id="approved-checkbox"
            class="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          <label for="approved-checkbox" class="text-sm text-gray-700">
            授权操作员管理所有代币
          </label>
        </div>
        <div class="flex justify-end">
          <button
            @click="handleSetApprovalForAll"
            :disabled="loading || !approveForm.contractAddress || !approveForm.operator"
            class="btn btn-primary"
          >
            {{ loading && activeOperation === 'approve' ? '设置中...' : '设置授权' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 单个转账 -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">单个转账</h3>
      <div class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label class="label">合约地址</label>
            <input
              v-model="transferForm.contractAddress"
              type="text"
              class="input"
              placeholder="输入 ERC1155 合约地址"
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
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="label">Token ID</label>
            <input
              v-model="transferForm.id"
              type="number"
              class="input"
              placeholder="输入 Token ID"
            />
          </div>
          <div>
            <label class="label">数量</label>
            <input
              v-model="transferForm.amount"
              type="number"
              class="input"
              placeholder="输入转账数量"
              min="1"
            />
          </div>
        </div>
        <div>
          <label class="label">数据（可选）</label>
          <input
            v-model="transferForm.data"
            type="text"
            class="input"
            placeholder="输入附加数据（十六进制格式，如 0x1234）"
          />
        </div>
        <div class="flex justify-end">
          <button
            @click="handleSafeTransferFrom"
            :disabled="loading || !transferForm.contractAddress || !transferForm.from || !transferForm.to || !transferForm.id || !transferForm.amount"
            class="btn btn-primary"
          >
            {{ loading && activeOperation === 'transfer' ? '转账中...' : '转账' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 批量转账 -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">批量转账</h3>
      <div class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="label">合约地址</label>
            <input
              v-model="batchTransferForm.contractAddress"
              type="text"
              class="input"
              placeholder="输入 ERC1155 合约地址"
            />
          </div>
          <div>
            <label class="label">从地址</label>
            <input
              v-model="batchTransferForm.from"
              type="text"
              class="input"
              placeholder="输入发送方地址"
            />
          </div>
          <div>
            <label class="label">到地址</label>
            <input
              v-model="batchTransferForm.to"
              type="text"
              class="input"
              placeholder="输入接收方地址"
            />
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="label">Token IDs（用逗号分隔）</label>
            <input
              v-model="batchTransferForm.ids"
              type="text"
              class="input"
              placeholder="例如: 1,2,3"
            />
          </div>
          <div>
            <label class="label">对应数量（用逗号分隔）</label>
            <input
              v-model="batchTransferForm.amounts"
              type="text"
              class="input"
              placeholder="例如: 10,20,30"
            />
          </div>
        </div>
        <div>
          <label class="label">数据（可选）</label>
          <input
            v-model="batchTransferForm.data"
            type="text"
            class="input"
            placeholder="输入附加数据（十六进制格式，如 0x1234）"
          />
        </div>
        <div class="flex justify-end">
          <button
            @click="handleSafeBatchTransferFrom"
            :disabled="loading || !batchTransferForm.contractAddress || !batchTransferForm.from || !batchTransferForm.to || !batchTransferForm.ids || !batchTransferForm.amounts"
            class="btn btn-primary"
          >
            {{ loading && activeOperation === 'batchTransfer' ? '批量转账中...' : '批量转账' }}
          </button>
        </div>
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
import { ERC1155Operations, getERC1155Contract } from '../../utils/contractHelper'
import { ethers } from 'ethers'

const walletStore = useWalletStore()
const loading = ref(false)
const activeOperation = ref('')
const operationHistory = ref([])

const approveForm = reactive({
  contractAddress: '',
  operator: '',
  approved: false
})

const transferForm = reactive({
  contractAddress: '',
  from: '',
  to: '',
  id: '',
  amount: '',
  data: '0x'
})

const batchTransferForm = reactive({
  contractAddress: '',
  from: '',
  to: '',
  ids: '',
  amounts: '',
  data: '0x'
})

function getContract(contractAddress) {
  if (!walletStore.signer) {
    throw new Error('请先连接钱包')
  }
  return getERC1155Contract(contractAddress, walletStore.signer)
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

async function handleSetApprovalForAll() {
  loading.value = true
  activeOperation.value = 'approve'
  
  try {
    const contract = getContract(approveForm.contractAddress)
    await ERC1155Operations.setApprovalForAll(contract, approveForm.operator, approveForm.approved)
    
    addOperationRecord(
      '全部授权',
      `${approveForm.approved ? '授权' : '取消授权'} ${approveForm.operator} 管理所有代币`,
      approveForm.contractAddress
    )
    
    alert('设置成功!')
    
    // 重置表单
    Object.assign(approveForm, {
      contractAddress: '',
      operator: '',
      approved: false
    })
  } catch (error) {
    addOperationRecord(
      '全部授权',
      `设置失败: ${error.message}`,
      approveForm.contractAddress,
      'failed'
    )
    alert(`设置失败: ${error.message}`)
  } finally {
    loading.value = false
    activeOperation.value = ''
  }
}

async function handleSafeTransferFrom() {
  loading.value = true
  activeOperation.value = 'transfer'
  
  try {
    const contract = getContract(transferForm.contractAddress)
    const data = transferForm.data || '0x'
    
    await ERC1155Operations.safeTransferFrom(
      contract,
      transferForm.from,
      transferForm.to,
      transferForm.id,
      transferForm.amount,
      data
    )
    
    addOperationRecord(
      '单个转账',
      `Token ID ${transferForm.id} (数量: ${transferForm.amount}) 从 ${transferForm.from} 转到 ${transferForm.to}`,
      transferForm.contractAddress
    )
    
    alert('转账成功!')
    
    // 重置表单
    Object.assign(transferForm, {
      contractAddress: '',
      from: '',
      to: '',
      id: '',
      amount: '',
      data: '0x'
    })
  } catch (error) {
    addOperationRecord(
      '单个转账',
      `转账失败: ${error.message}`,
      transferForm.contractAddress,
      'failed'
    )
    alert(`转账失败: ${error.message}`)
  } finally {
    loading.value = false
    activeOperation.value = ''
  }
}

async function handleSafeBatchTransferFrom() {
  loading.value = true
  activeOperation.value = 'batchTransfer'
  
  try {
    const contract = getContract(batchTransferForm.contractAddress)
    
    // 解析 IDs 和数量
    const ids = batchTransferForm.ids.split(',').map(id => id.trim())
    const amounts = batchTransferForm.amounts.split(',').map(amount => amount.trim())
    
    if (ids.length !== amounts.length) {
      throw new Error('Token IDs 和数量的数量必须相同')
    }
    
    const data = batchTransferForm.data || '0x'
    
    await ERC1155Operations.safeBatchTransferFrom(
      contract,
      batchTransferForm.from,
      batchTransferForm.to,
      ids,
      amounts,
      data
    )
    
    addOperationRecord(
      '批量转账',
      `Token IDs [${batchTransferForm.ids}] (数量: [${batchTransferForm.amounts}]) 从 ${batchTransferForm.from} 转到 ${batchTransferForm.to}`,
      batchTransferForm.contractAddress
    )
    
    alert('批量转账成功!')
    
    // 重置表单
    Object.assign(batchTransferForm, {
      contractAddress: '',
      from: '',
      to: '',
      ids: '',
      amounts: '',
      data: '0x'
    })
  } catch (error) {
    addOperationRecord(
      '批量转账',
      `批量转账失败: ${error.message}`,
      batchTransferForm.contractAddress,
      'failed'
    )
    alert(`批量转账失败: ${error.message}`)
  } finally {
    loading.value = false
    activeOperation.value = ''
  }
}
</script>
