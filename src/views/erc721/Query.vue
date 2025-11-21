<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-gray-900">查询 ERC721 信息</h2>
        <p class="text-gray-600 mt-1">查询 ERC721 代币的详细信息</p>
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
            placeholder="输入 ERC721 合约地址"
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
            @click="setActiveQuery('tokenURI')"
            :disabled="loading || !queryForm.contractAddress"
            :class="[
              'btn',
              activeQuery === 'tokenURI' ? 'btn-primary' : 'btn-secondary'
            ]"
          >
            查询 Token URI
          </button>
          <button
            @click="setActiveQuery('owner')"
            :disabled="loading || !queryForm.contractAddress"
            :class="[
              'btn',
              activeQuery === 'owner' ? 'btn-primary' : 'btn-secondary'
            ]"
          >
            查询所有者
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
        <div v-if="showAddressInput" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="label">地址</label>
            <input
              v-model="queryForm.address"
              type="text"
              class="input"
              placeholder="输入要查询的地址"
            />
          </div>
          <div class="flex items-end">
            <button
              @click="queryBalance"
              :disabled="loading || !queryForm.address"
              class="btn btn-primary"
            >
              {{ loading ? '查询中...' : '执行查询' }}
            </button>
          </div>
        </div>

        <div v-if="showTokenIdInput" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="label">Token ID</label>
            <input
              v-model="queryForm.tokenId"
              type="number"
              class="input"
              placeholder="输入 Token ID"
            />
          </div>
          <div class="flex items-end">
            <button
              @click="executeTokenQuery"
              :disabled="loading || !queryForm.tokenId"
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
              
              <div v-if="result.data.tokenURI">
                <span class="text-sm text-gray-600">Token URI: </span>
                <a 
                  :href="result.data.tokenURI" 
                  target="_blank"
                  class="font-mono text-sm text-primary-600 hover:text-primary-700 break-all"
                >
                  {{ result.data.tokenURI }}
                </a>
              </div>
              
              <div v-if="result.data.owner">
                <span class="text-sm text-gray-600">所有者: </span>
                <span class="font-mono text-sm">{{ result.data.owner }}</span>
              </div>
              
              <div v-if="result.data.approved">
                <span class="text-sm text-gray-600">授权地址: </span>
                <span class="font-mono text-sm">{{ result.data.approved }}</span>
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
import { ERC721Operations, getERC721Contract } from '../../utils/contractHelper'
import { ethers } from 'ethers'

const walletStore = useWalletStore()
const loading = ref(false)
const activeQuery = ref('')
const queryResults = ref([])

const queryForm = reactive({
  contractAddress: '',
  address: '',
  tokenId: ''
})

const showAddressInput = computed(() => {
  return activeQuery.value === 'balance'
})

const showTokenIdInput = computed(() => {
  return ['tokenURI', 'owner', 'approved'].includes(activeQuery.value)
})

function getContract() {
  if (!walletStore.provider) {
    throw new Error('请先连接钱包')
  }
  return getERC721Contract(queryForm.contractAddress, walletStore.provider)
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
  if (!queryForm.address) {
    alert('请输入要查询的地址')
    return
  }
  
  loading.value = true
  
  try {
    const contract = getContract()
    const balance = await ERC721Operations.balanceOf(contract, queryForm.address)
    addResult('余额查询', { balance: balance.toString() })
  } catch (error) {
    addResult('余额查询', { error: error.message })
  } finally {
    loading.value = false
  }
}

async function executeTokenQuery() {
  if (!queryForm.tokenId) {
    alert('请输入 Token ID')
    return
  }
  
  switch (activeQuery.value) {
    case 'tokenURI':
      await queryTokenURI()
      break
    case 'owner':
      await queryOwner()
      break
    case 'approved':
      await queryApproved()
      break
  }
}

async function queryTokenURI() {
  loading.value = true
  
  try {
    const contract = getContract()
    const tokenURI = await ERC721Operations.tokenURI(contract, queryForm.tokenId)
    addResult(`Token URI 查询 (ID: ${queryForm.tokenId})`, { tokenURI })
  } catch (error) {
    addResult(`Token URI 查询 (ID: ${queryForm.tokenId})`, { error: error.message })
  } finally {
    loading.value = false
  }
}

async function queryOwner() {
  loading.value = true
  
  try {
    const contract = getContract()
    const owner = await ERC721Operations.ownerOf(contract, queryForm.tokenId)
    addResult(`所有者查询 (ID: ${queryForm.tokenId})`, { owner })
  } catch (error) {
    addResult(`所有者查询 (ID: ${queryForm.tokenId})`, { error: error.message })
  } finally {
    loading.value = false
  }
}

async function queryApproved() {
  loading.value = true
  
  try {
    const contract = getContract()
    const approved = await ERC721Operations.getApproved(contract, queryForm.tokenId)
    addResult(`授权查询 (ID: ${queryForm.tokenId})`, { approved })
  } catch (error) {
    addResult(`授权查询 (ID: ${queryForm.tokenId})`, { error: error.message })
  } finally {
    loading.value = false
  }
}
</script>
