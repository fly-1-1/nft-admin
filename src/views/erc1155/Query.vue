<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-gray-900">查询 ERC1155 信息</h2>
        <p class="text-gray-600 mt-1">查询 ERC1155 多代币的详细信息</p>
      </div>
    </div>

    <!-- 查询表单 -->
    <div class="card">
      <div class="space-y-4">
        <div>
          <label class="label">合约地址</label>
          <input
            v-model="queryForm.contractAddress"
            type="text"
            class="input"
            placeholder="输入 ERC1155 合约地址"
          />
        </div>

        <!-- 查询选项 -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            @click="setActiveQuery('balance')"
            :disabled="loading || !queryForm.contractAddress"
            :class="[
              'btn',
              activeQuery === 'balance' ? 'btn-primary' : 'btn-secondary'
            ]"
          >
            查询余额
          </button>
          <button
            @click="setActiveQuery('batchBalance')"
            :disabled="loading || !queryForm.contractAddress"
            :class="[
              'btn',
              activeQuery === 'batchBalance' ? 'btn-primary' : 'btn-secondary'
            ]"
          >
            批量查询余额
          </button>
          <button
            @click="setActiveQuery('uri')"
            :disabled="loading || !queryForm.contractAddress"
            :class="[
              'btn',
              activeQuery === 'uri' ? 'btn-primary' : 'btn-secondary'
            ]"
          >
            查询 URI
          </button>
          <button
            @click="setActiveQuery('approved')"
            :disabled="loading || !queryForm.contractAddress"
            :class="[
              'btn',
              activeQuery === 'approved' ? 'btn-primary' : 'btn-secondary'
            ]"
          >
            查询授权
          </button>
        </div>

        <!-- 具体查询参数 -->
        <div v-if="showSingleParams" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="label">地址</label>
              <input
                v-model="queryForm.address"
                type="text"
                class="input"
                placeholder="输入要查询的地址"
              />
            </div>
            <div>
              <label class="label">Token ID</label>
              <input
                v-model="queryForm.tokenId"
                type="number"
                class="input"
                placeholder="输入 Token ID"
              />
            </div>
          </div>
          <div class="flex justify-end">
            <button
              @click="queryBalance"
              :disabled="loading || !queryForm.address || !queryForm.tokenId"
              class="btn btn-primary"
            >
              {{ loading ? '查询中...' : '执行查询' }}
            </button>
          </div>
        </div>

        <div v-if="showBatchParams" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="label">地址列表（用逗号分隔）</label>
              <input
                v-model="queryForm.addresses"
                type="text"
                class="input"
                placeholder="例如: 0x123...,0x456..."
              />
            </div>
            <div>
              <label class="label">Token ID 列表（用逗号分隔）</label>
              <input
                v-model="queryForm.tokenIds"
                type="text"
                class="input"
                placeholder="例如: 1,2,3"
              />
            </div>
          </div>
          <div class="flex justify-end">
            <button
              @click="queryBatchBalance"
              :disabled="loading || !queryForm.addresses || !queryForm.tokenIds"
              class="btn btn-primary"
            >
              {{ loading ? '查询中...' : '执行查询' }}
            </button>
          </div>
        </div>

        <div v-if="showApprovalParams" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="label">所有者地址</label>
              <input
                v-model="queryForm.owner"
                type="text"
                class="input"
                placeholder="输入所有者地址"
              />
            </div>
            <div>
              <label class="label">操作员地址</label>
              <input
                v-model="queryForm.operator"
                type="text"
                class="input"
                placeholder="输入操作员地址"
              />
            </div>
          </div>
          <div class="flex justify-end">
            <button
              @click="queryApproved"
              :disabled="loading || !queryForm.owner || !queryForm.operator"
              class="btn btn-primary"
            >
              {{ loading ? '查询中...' : '执行查询' }}
            </button>
          </div>
        </div>

        <div v-if="showURIParams" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="label">Token ID</label>
              <input
                v-model="queryForm.uriTokenId"
                type="number"
                class="input"
                placeholder="输入 Token ID"
              />
            </div>
          </div>
          <div class="flex justify-end">
            <button
              @click="queryURI"
              :disabled="loading || !queryForm.uriTokenId"
              class="btn btn-primary"
            >
              {{ loading ? '查询中...' : '执行查询' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 查询结果 -->
    <div v-if="queryResults.length > 0" class="space-y-4">
      <h3 class="text-lg font-semibold text-gray-900">查询结果</h3>
      <div
        v-for="result in queryResults"
        :key="result.id"
        class="card"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center space-x-2 mb-2">
              <h4 class="font-semibold text-gray-900">{{ result.type }}</h4>
              <span class="badge badge-info">{{ result.timestamp }}</span>
            </div>
            
            <div class="space-y-2">
              <div v-if="result.data.balance !== undefined">
                <span class="text-sm text-gray-600">余额: </span>
                <span class="font-mono text-sm">{{ result.data.balance }}</span>
              </div>
              
              <div v-if="result.data.balances">
                <span class="text-sm text-gray-600">批量余额: </span>
                <div class="mt-1 space-y-1">
                  <div 
                    v-for="(balance, index) in result.data.balances" 
                    :key="index"
                    class="text-sm font-mono"
                  >
                    Token ID {{ result.data.tokenIds[index] }}: {{ balance }}
                  </div>
                </div>
              </div>
              
              <div v-if="result.data.uri">
                <span class="text-sm text-gray-600">URI: </span>
                <a 
                  :href="result.data.uri" 
                  target="_blank"
                  class="font-mono text-sm text-primary-600 hover:text-primary-700 break-all"
                >
                  {{ result.data.uri }}
                </a>
              </div>
              
              <div v-if="result.data.isApproved !== undefined">
                <span class="text-sm text-gray-600">授权状态: </span>
                <span 
                  :class="result.data.isApproved ? 'text-green-600' : 'text-red-600'"
                  class="font-medium text-sm"
                >
                  {{ result.data.isApproved ? '已授权' : '未授权' }}
                </span>
              </div>
              
              <div v-if="result.data.error">
                <span class="text-sm text-red-600">错误: {{ result.data.error }}</span>
              </div>
            </div>
          </div>
          
          <button
            @click="removeResult(result.id)"
            class="text-gray-400 hover:text-gray-600"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useWalletStore } from '../../stores/wallet'
import { ERC1155Operations, getERC1155Contract } from '../../utils/contractHelper'
import { ethers } from 'ethers'

const walletStore = useWalletStore()
const loading = ref(false)
const activeQuery = ref('')
const queryResults = ref([])

const queryForm = reactive({
  contractAddress: '',
  address: '',
  tokenId: '',
  addresses: '',
  tokenIds: '',
  owner: '',
  operator: '',
  uriTokenId: ''
})

const showSingleParams = computed(() => {
  return activeQuery.value === 'balance'
})

const showBatchParams = computed(() => {
  return activeQuery.value === 'batchBalance'
})

const showApprovalParams = computed(() => {
  return activeQuery.value === 'approved'
})

const showURIParams = computed(() => {
  return activeQuery.value === 'uri'
})

function getContract() {
  if (!walletStore.provider) {
    throw new Error('请先连接钱包')
  }
  return getERC1155Contract(queryForm.contractAddress, walletStore.provider)
}

function addResult(type, data) {
  queryResults.value.unshift({
    id: Date.now(),
    type,
    data,
    timestamp: new Date().toLocaleString()
  })
}

function removeResult(id) {
  const index = queryResults.value.findIndex(r => r.id === id)
  if (index > -1) {
    queryResults.value.splice(index, 1)
  }
}

function setActiveQuery(type) {
  activeQuery.value = type
}

async function queryBalance() {
  if (!queryForm.address || !queryForm.tokenId) {
    alert('请输入地址和 Token ID')
    return
  }
  
  loading.value = true
  
  try {
    const contract = getContract()
    const balance = await ERC1155Operations.balanceOf(contract, queryForm.address, queryForm.tokenId)
    addResult(`余额查询 (ID: ${queryForm.tokenId})`, { balance: balance.toString() })
  } catch (error) {
    addResult(`余额查询 (ID: ${queryForm.tokenId})`, { error: error.message })
  } finally {
    loading.value = false
  }
}

async function queryBatchBalance() {
  if (!queryForm.addresses || !queryForm.tokenIds) {
    alert('请输入地址列表和 Token ID 列表')
    return
  }
  
  loading.value = true
  
  try {
    const contract = getContract()
    const addresses = queryForm.addresses.split(',').map(addr => addr.trim())
    const tokenIds = queryForm.tokenIds.split(',').map(id => id.trim())
    
    if (addresses.length !== tokenIds.length) {
      throw new Error('地址和 Token ID 的数量必须相同')
    }
    
    const balances = await ERC1155Operations.balanceOfBatch(contract, addresses, tokenIds)
    addResult('批量余额查询', { 
      balances: balances.map(b => b.toString()), 
      tokenIds: tokenIds 
    })
  } catch (error) {
    addResult('批量余额查询', { error: error.message })
  } finally {
    loading.value = false
  }
}

async function queryURI() {
  if (!queryForm.uriTokenId) {
    alert('请输入 Token ID')
    return
  }
  
  loading.value = true
  
  try {
    const contract = getContract()
    const uri = await ERC1155Operations.uri(contract, queryForm.uriTokenId)
    addResult(`URI 查询 (ID: ${queryForm.uriTokenId})`, { uri })
  } catch (error) {
    addResult(`URI 查询 (ID: ${queryForm.uriTokenId})`, { error: error.message })
  } finally {
    loading.value = false
  }
}

async function queryApproved() {
  if (!queryForm.owner || !queryForm.operator) {
    alert('请输入所有者地址和操作员地址')
    return
  }
  
  loading.value = true
  
  try {
    const contract = getContract()
    const isApproved = await ERC1155Operations.isApprovedForAll(contract, queryForm.owner, queryForm.operator)
    addResult('授权查询', { isApproved })
  } catch (error) {
    addResult('授权查询', { error: error.message })
  } finally {
    loading.value = false
  }
}
</script>
