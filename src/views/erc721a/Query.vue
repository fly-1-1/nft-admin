<template>
  <div class="space-y-6">
    <div class="card">
      <h2 class="text-2xl font-bold text-gray-900 mb-6">查询 ERC721A 信息</h2>
      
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

        <div class="mt-4 space-y-2">
          <label class="label">或手动输入合约地址</label>
          <input
            v-model.trim="manualContractAddress"
            type="text"
            class="input"
            placeholder="0x..."
          />
          <p class="text-xs text-gray-500">手动输入时将自动忽略上方的下拉选择。</p>
        </div>

        <div v-if="hasActiveContract" class="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
          <p class="text-sm text-gray-600">
            当前查询合约：
            <span class="font-mono text-gray-800">{{ activeContractAddress }}</span>
          </p>
        </div>
      </div>

      <!-- 查询类型选择 -->
      <div v-if="hasActiveContract" class="mb-6">
        <label class="label">查询类型</label>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button
            v-for="queryType in queryTypes"
            :key="queryType.key"
            @click="activeQuery = queryType.key"
            :class="[
              'p-3 rounded-lg border text-sm font-medium transition-colors',
              activeQuery === queryType.key
                ? 'border-primary-500 bg-primary-50 text-primary-700'
                : 'border-gray-200 text-gray-700 hover:border-gray-300'
            ]"
          >
            {{ queryType.label }}
          </button>
        </div>
      </div>

      <!-- 查询表单 -->
      <div v-if="hasActiveContract && activeQuery" class="space-y-4">
        <!-- Token 所有者查询 -->
        <div v-if="activeQuery === 'ownerOf'" class="space-y-4">
          <div>
            <label class="label">Token ID</label>
            <input
              v-model="queryForms.ownerOf.tokenId"
              type="number"
              class="input"
              placeholder="例如: 1"
            />
          </div>
          <button @click="handleOwnerOfQuery" :disabled="loading" class="btn btn-primary">
            查询所有者
          </button>
        </div>

        <!-- 余额查询 -->
        <div v-if="activeQuery === 'balanceOf'" class="space-y-4">
          <div>
            <label class="label">钱包地址</label>
            <input
              v-model="queryForms.balanceOf.owner"
              type="text"
              class="input"
              placeholder="0x..."
            />
          </div>
          <button @click="handleBalanceOfQuery" :disabled="loading" class="btn btn-primary">
            查询余额
          </button>
        </div>

        <!-- Token URI 查询 -->
        <div v-if="activeQuery === 'tokenURI'" class="space-y-4">
          <div>
            <label class="label">Token ID</label>
            <input
              v-model="queryForms.tokenURI.tokenId"
              type="number"
              class="input"
              placeholder="例如: 1"
            />
          </div>
          <button @click="handleTokenURIQuery" :disabled="loading" class="btn btn-primary">
            查询 URI
          </button>
        </div>

        <!-- 总供应量查询 -->
        <div v-if="activeQuery === 'totalSupply'" class="space-y-4">
          <button @click="handleTotalSupplyQuery" :disabled="loading" class="btn btn-primary">
            查询总供应量
          </button>
        </div>

        
      </div>

      <!-- 查询结果 -->
      <div v-if="queryResult" class="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
        <h3 class="font-medium text-green-900 mb-2">查询结果</h3>
        <div class="text-sm text-green-800">
          <div v-if="queryResult.type === 'ownerOf'">
            <p><strong>Token ID:</strong> {{ queryResult.tokenId }}</p>
            <p><strong>所有者:</strong> {{ queryResult.owner }}</p>
          </div>
          <div v-else-if="queryResult.type === 'balanceOf'">
            <p><strong>地址:</strong> {{ queryResult.owner }}</p>
            <p><strong>余额:</strong> {{ queryResult.balance }} NFT</p>
          </div>
          <div v-else-if="queryResult.type === 'tokenURI'">
            <p><strong>Token ID:</strong> {{ queryResult.tokenId }}</p>
            <p><strong>URI:</strong> 
              <a v-if="queryResult.uri" :href="queryResult.uri" target="_blank" class="text-blue-600 hover:underline">
                {{ queryResult.uri }}
              </a>
              <span v-else class="text-gray-500">未设置</span>
            </p>
          </div>
          <div v-else-if="queryResult.type === 'totalSupply'">
            <p><strong>总供应量:</strong> {{ queryResult.totalSupply }} NFT</p>
          </div>
          
        </div>
      </div>

      <!-- 错误信息 -->
      <div v-if="errorMessage" class="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
        <h3 class="font-medium text-red-900 mb-2">查询失败</h3>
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
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useWalletStore } from '../../stores/wallet'
import { useContractsStore } from '../../stores/contracts'
import { getERC721AContract, ERC721AOperations } from '../../utils/contractHelper'

const walletStore = useWalletStore()
const contractsStore = useContractsStore()

const selectedContract = ref('')
const manualContractAddress = ref('')
const activeQuery = ref('')
const loading = ref(false)
const queryResult = ref(null)
const errorMessage = ref('')

const activeContractAddress = computed(() => {
  return manualContractAddress.value || selectedContract.value || ''
})

const hasActiveContract = computed(() => !!activeContractAddress.value)

const queryTypes = [
  { key: 'ownerOf', label: 'Token 所有者' },
  { key: 'balanceOf', label: '余额查询' },
  { key: 'tokenURI', label: 'Token URI' },
  { key: 'totalSupply', label: '总供应量' }
]

const queryForms = reactive({
  ownerOf: { tokenId: '' },
  balanceOf: { owner: '' },
  tokenURI: { tokenId: '' }
})

function getContract() {
  if (!hasActiveContract.value || !walletStore.signer) return null
  return getERC721AContract(activeContractAddress.value, walletStore.signer)
}

function clearResults() {
  queryResult.value = null
  errorMessage.value = ''
}

async function handleOwnerOfQuery() {
  clearResults()
  loading.value = true
  try {
    const contract = getContract()
    const owner = await ERC721AOperations.ownerOf(contract, queryForms.ownerOf.tokenId)
    queryResult.value = {
      type: 'ownerOf',
      tokenId: queryForms.ownerOf.tokenId,
      owner
    }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}

async function handleBalanceOfQuery() {
  clearResults()
  loading.value = true
  try {
    const contract = getContract()
    const balance = await ERC721AOperations.balanceOf(contract, queryForms.balanceOf.owner)
    queryResult.value = {
      type: 'balanceOf',
      owner: queryForms.balanceOf.owner,
      balance: balance.toString()
    }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}

async function handleTokenURIQuery() {
  clearResults()
  loading.value = true
  try {
    const contract = getContract()
    const uri = await ERC721AOperations.tokenURI(contract, queryForms.tokenURI.tokenId)
    queryResult.value = {
      type: 'tokenURI',
      tokenId: queryForms.tokenURI.tokenId,
      uri
    }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}

async function handleTotalSupplyQuery() {
  clearResults()
  loading.value = true
  try {
    const contract = getContract()
    const totalSupply = await ERC721AOperations.totalSupply(contract)
    queryResult.value = {
      type: 'totalSupply',
      totalSupply: totalSupply.toString()
    }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}
</script>
