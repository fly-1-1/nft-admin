<template>
  <div class="space-y-6">
    <!-- 选择合约 -->
    <div class="card">
      <h2 class="text-2xl font-bold text-gray-900 mb-4">ERC1155 NFT 管理</h2>

      <label class="label">选择合约</label>
      <select v-model="selectedContract" class="input" :disabled="contracts.length === 0">
        <option value="">请选择合约...</option>
        <option v-for="contract in contracts" :key="contract.address" :value="contract.address">
          {{ contract.name }} ({{ contract.symbol }}) - {{ contract.address.slice(0, 10) }}...
        </option>
      </select>
      <p v-if="contracts.length === 0" class="mt-2 text-sm text-gray-500">
        暂无已部署的 BAYC1155 合约，可直接输入已有的合约地址进行管理。
      </p>

      <div class="mt-4">
        <label class="label">输入合约地址</label>
        <input
          v-model="customAddress"
          type="text"
          class="input font-mono"
          placeholder="0x..."
        />
      </div>
    </div>

    <!-- 合约操作 -->
    <div v-if="selectedContract" class="space-y-6">
      <!-- 查询操作 -->
      <div class="card">
        <h3 class="text-xl font-bold text-gray-900 mb-4">查询信息</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- 查询余额 -->
          <div class="p-4 bg-gray-50 rounded-lg">
            <label class="label">查询余额 (balanceOf)</label>
            <input
              v-model="queryForms.balanceOf.account"
              type="text"
              class="input mb-2"
              placeholder="账户地址"
            />
            <div class="flex space-x-2">
              <input
                v-model.number="queryForms.balanceOf.id"
                type="number"
                class="input"
                placeholder="Token ID"
              />
              <button @click="handleBalanceOf" :disabled="loading" class="btn btn-primary">
                查询
              </button>
            </div>
            <p v-if="queryResults.balanceOf !== null" class="mt-2 text-sm font-medium text-gray-700">
              余额: {{ queryResults.balanceOf.toString() }}
            </p>
          </div>

          <!-- 查询 URI -->
          <div class="p-4 bg-gray-50 rounded-lg">
            <label class="label">查询 URI (uri)</label>
            <div class="flex space-x-2">
              <input
                v-model.number="queryForms.uri"
                type="number"
                class="input"
                placeholder="Token ID"
              />
              <button @click="handleURI" :disabled="loading" class="btn btn-primary">
                查询
              </button>
            </div>
            <p v-if="queryResults.uri" class="mt-2 text-sm font-medium text-gray-700 break-all">
              URI: <a :href="queryResults.uri" target="_blank" class="text-primary-600 hover:underline">
                {{ queryResults.uri }}
              </a>
            </p>
          </div>
        </div>
      </div>

      <!-- 铸造操作 -->
      <div class="card">
        <h3 class="text-xl font-bold text-gray-900 mb-4">铸造 NFT</h3>
        
        <div class="space-y-6">
          <!-- 单个铸造 -->
          <div>
            <h4 class="text-lg font-semibold text-gray-700 mb-3">单个铸造 (mint)</h4>
            <div class="space-y-4">
              <div>
                <label class="label">接收地址</label>
                <input
                  v-model="mintForm.to"
                  type="text"
                  class="input font-mono"
                  placeholder="0x..."
                />
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="label">Token ID (0-9999)</label>
                  <input
                    v-model.number="mintForm.id"
                    type="number"
                    class="input"
                    min="0"
                    max="9999"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label class="label">数量</label>
                  <input
                    v-model.number="mintForm.amount"
                    type="number"
                    class="input"
                    min="1"
                    placeholder="1"
                  />
                </div>
              </div>
              <div>
                <label class="label">NFT 名称 (可选)</label>
                <input
                  v-model="mintForm.name"
                  type="text"
                  class="input"
                  placeholder="BAYC1155 #1"
                />
              </div>
              <div>
                <label class="label">描述 (可选)</label>
                <textarea
                  v-model="mintForm.description"
                  class="input min-h-[90px]"
                  placeholder="这是一个 ERC1155 NFT"
                />
              </div>
              <div>
                <label class="label">图片 URL (可选)</label>
                <input
                  v-model="mintForm.image"
                  type="url"
                  class="input"
                  placeholder="https://.../image.png"
                />
                <p class="mt-1 text-xs text-gray-500">留空则不生成 metadata。建议上传到 IPFS/Arweave 等永久存储。</p>
              </div>
              <div>
                <label class="label">自定义 Metadata URL (可选)</label>
                <input
                  v-model="mintForm.metadataUrl"
                  type="url"
                  class="input"
                  placeholder="https://.../metadata.json"
                />
                <p class="mt-1 text-xs text-gray-500">若填写此字段，将直接使用该链接作为 uri。</p>
              </div>
              <button
                @click="handleMint"
                :disabled="loading || !mintForm.to || mintForm.id === '' || !mintForm.amount"
                class="btn btn-primary"
              >
                {{ loading ? '铸造中...' : '铸造' }}
              </button>
            </div>
          </div>

          <!-- 批量铸造 -->
          <div class="border-t pt-6">
            <h4 class="text-lg font-semibold text-gray-700 mb-3">批量铸造 (mintBatch)</h4>
            <div class="space-y-4">
              <div>
                <label class="label">接收地址</label>
                <input
                  v-model="mintBatchForm.to"
                  type="text"
                  class="input font-mono"
                  placeholder="0x..."
                />
              </div>
              <div>
                <label class="label">Token IDs (逗号分隔，例如: 1,2,3)</label>
                <input
                  v-model="mintBatchForm.ids"
                  type="text"
                  class="input"
                  placeholder="1,2,3"
                />
              </div>
              <div>
                <label class="label">数量 (逗号分隔，例如: 10,20,30)</label>
                <input
                  v-model="mintBatchForm.amounts"
                  type="text"
                  class="input"
                  placeholder="10,20,30"
                />
              </div>
              <button
                @click="handleMintBatch"
                :disabled="loading || !mintBatchForm.to || !mintBatchForm.ids || !mintBatchForm.amounts"
                class="btn btn-primary"
              >
                {{ loading ? '批量铸造中...' : '批量铸造' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 转账操作 -->
      <div class="card">
        <h3 class="text-xl font-bold text-gray-900 mb-4">转账 NFT</h3>
        
        <div class="space-y-6">
          <!-- 单个转账 -->
          <div>
            <h4 class="text-lg font-semibold text-gray-700 mb-3">单个转账 (safeTransferFrom)</h4>
            <div class="space-y-4">
              <div>
                <label class="label">发送方地址</label>
                <input
                  v-model="transferForm.from"
                  type="text"
                  class="input font-mono"
                  placeholder="0x..."
                />
              </div>
              <div>
                <label class="label">接收方地址</label>
                <input
                  v-model="transferForm.to"
                  type="text"
                  class="input font-mono"
                  placeholder="0x..."
                />
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="label">Token ID</label>
                  <input
                    v-model.number="transferForm.id"
                    type="number"
                    class="input"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label class="label">数量</label>
                  <input
                    v-model.number="transferForm.amount"
                    type="number"
                    class="input"
                    placeholder="1"
                  />
                </div>
              </div>
              <button
                @click="handleTransfer"
                :disabled="loading || !transferForm.from || !transferForm.to || transferForm.id === '' || !transferForm.amount"
                class="btn btn-primary"
              >
                {{ loading ? '转账中...' : '转账' }}
              </button>
            </div>
          </div>

          <!-- 批量转账 -->
          <div class="border-t pt-6">
            <h4 class="text-lg font-semibold text-gray-700 mb-3">批量转账 (safeBatchTransferFrom)</h4>
            <div class="space-y-4">
              <div>
                <label class="label">发送方地址</label>
                <input
                  v-model="transferBatchForm.from"
                  type="text"
                  class="input font-mono"
                  placeholder="0x..."
                />
              </div>
              <div>
                <label class="label">接收方地址</label>
                <input
                  v-model="transferBatchForm.to"
                  type="text"
                  class="input font-mono"
                  placeholder="0x..."
                />
              </div>
              <div>
                <label class="label">Token IDs (逗号分隔)</label>
                <input
                  v-model="transferBatchForm.ids"
                  type="text"
                  class="input"
                  placeholder="1,2,3"
                />
              </div>
              <div>
                <label class="label">数量 (逗号分隔)</label>
                <input
                  v-model="transferBatchForm.amounts"
                  type="text"
                  class="input"
                  placeholder="10,20,30"
                />
              </div>
              <button
                @click="handleBatchTransfer"
                :disabled="loading || !transferBatchForm.from || !transferBatchForm.to || !transferBatchForm.ids || !transferBatchForm.amounts"
                class="btn btn-primary"
              >
                {{ loading ? '批量转账中...' : '批量转账' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 授权操作 -->
      <div class="card">
        <h3 class="text-xl font-bold text-gray-900 mb-4">授权管理</h3>
        <div class="space-y-4">
          <div>
            <label class="label">操作者地址</label>
            <input
              v-model="approvalForm.operator"
              type="text"
              class="input font-mono"
              placeholder="0x..."
            />
          </div>
          <div class="flex items-center space-x-4">
            <label class="flex items-center space-x-2 cursor-pointer">
              <input
                v-model="approvalForm.approved"
                type="checkbox"
                class="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
              />
              <span class="text-gray-700">授权</span>
            </label>
          </div>
          <button
            @click="handleSetApprovalForAll"
            :disabled="loading || !approvalForm.operator"
            class="btn btn-primary"
          >
            {{ loading ? '设置中...' : '设置批量授权 (setApprovalForAll)' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useWalletStore } from '../stores/wallet'
import { useContractsStore } from '../stores/contracts'
import { getBAYC1155Contract, ERC1155Operations } from '../utils/contractHelper'

const walletStore = useWalletStore()
const contractsStore = useContractsStore()

const selectedContract = ref('')
const customAddress = ref('')
const loading = ref(false)

const contracts = computed(() => contractsStore.deployedContracts.BAYC1155)

watch(contracts, (newContracts) => {
  if (!selectedContract.value && newContracts.length > 0) {
    selectedContract.value = newContracts[0].address
    customAddress.value = newContracts[0].address
  }
})

watch(customAddress, (value) => {
  const normalized = value.trim()
  if (selectedContract.value !== normalized) {
    selectedContract.value = normalized
  }
})

watch(selectedContract, (value) => {
  if (customAddress.value !== value) {
    customAddress.value = value
  }
})

// 查询表单
const queryForms = ref({
  balanceOf: {
    account: '',
    id: ''
  },
  uri: ''
})

const queryResults = ref({
  balanceOf: null,
  uri: null
})

// 铸造表单
const mintForm = ref({
  to: '',
  id: '',
  amount: 1,
  name: '',
  description: '',
  image: '',
  metadataUrl: ''
})

const mintBatchForm = ref({
  to: '',
  ids: '',
  amounts: ''
})

// 转账表单
const transferForm = ref({
  from: '',
  to: '',
  id: '',
  amount: 1
})

const transferBatchForm = ref({
  from: '',
  to: '',
  ids: '',
  amounts: ''
})

// 授权表单
const approvalForm = ref({
  operator: '',
  approved: true
})

function getContract() {
  return getBAYC1155Contract(selectedContract.value, walletStore.signer)
}

function parseArray(str) {
  return str.split(',').map(s => s.trim()).filter(s => s)
}

async function handleBalanceOf() {
  loading.value = true
  try {
    const contract = getContract()
    const balance = await ERC1155Operations.balanceOf(
      contract,
      queryForms.value.balanceOf.account,
      queryForms.value.balanceOf.id
    )
    queryResults.value.balanceOf = balance
  } catch (error) {
    alert(`查询失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

async function handleURI() {
  loading.value = true
  try {
    const contract = getContract()
    const uri = await ERC1155Operations.uri(contract, queryForms.value.uri)
    queryResults.value.uri = uri
  } catch (error) {
    alert(`查询失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

async function handleMint() {
  loading.value = true
  try {
    const contract = getContract()
    const tokenURI = buildMetadataURI(mintForm.value)
    if (tokenURI) {
      await ERC1155Operations.mintWithTokenURI(
        contract,
        mintForm.value.to,
        mintForm.value.id,
        mintForm.value.amount,
        tokenURI
      )
    } else {
      await ERC1155Operations.mint(
        contract,
        mintForm.value.to,
        mintForm.value.id,
        mintForm.value.amount
      )
    }
    alert('铸造成功!')
    mintForm.value = {
      to: '',
      id: '',
      amount: 1,
      name: '',
      description: '',
      image: '',
      metadataUrl: ''
    }
  } catch (error) {
    alert(`铸造失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

function buildMetadataURI(form) {
  const metadataUrl = form.metadataUrl && form.metadataUrl.trim()
  if (metadataUrl) {
    return metadataUrl
  }

  const image = form.image && form.image.trim()
  if (!image) {
    return ''
  }

  const name = form.name && form.name.trim() ? form.name.trim() : `BAYC1155 #${form.id}`
  const description = form.description && form.description.trim() ? form.description.trim() : ''

  const metadata = {
    name,
    description,
    image
  }

  const json = JSON.stringify(metadata)
  return `data:application/json;utf8,${encodeURIComponent(json)}`
}

async function handleMintBatch() {
  loading.value = true
  try {
    const ids = parseArray(mintBatchForm.value.ids).map(Number)
    const amounts = parseArray(mintBatchForm.value.amounts).map(Number)
    
    if (ids.length !== amounts.length) {
      alert('IDs 和数量的长度必须相同')
      return
    }

    const contract = getContract()
    await ERC1155Operations.mintBatch(
      contract,
      mintBatchForm.value.to,
      ids,
      amounts
    )
    alert('批量铸造成功!')
    mintBatchForm.value = { to: '', ids: '', amounts: '' }
  } catch (error) {
    alert(`批量铸造失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

async function handleTransfer() {
  loading.value = true
  try {
    const contract = getContract()
    await ERC1155Operations.safeTransferFrom(
      contract,
      transferForm.value.from,
      transferForm.value.to,
      transferForm.value.id,
      transferForm.value.amount
    )
    alert('转账成功!')
    transferForm.value = { from: '', to: '', id: '', amount: 1 }
  } catch (error) {
    alert(`转账失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

async function handleBatchTransfer() {
  loading.value = true
  try {
    const ids = parseArray(transferBatchForm.value.ids).map(Number)
    const amounts = parseArray(transferBatchForm.value.amounts).map(Number)
    
    if (ids.length !== amounts.length) {
      alert('IDs 和数量的长度必须相同')
      return
    }

    const contract = getContract()
    await ERC1155Operations.safeBatchTransferFrom(
      contract,
      transferBatchForm.value.from,
      transferBatchForm.value.to,
      ids,
      amounts
    )
    alert('批量转账成功!')
    transferBatchForm.value = { from: '', to: '', ids: '', amounts: '' }
  } catch (error) {
    alert(`批量转账失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

async function handleSetApprovalForAll() {
  loading.value = true
  try {
    const contract = getContract()
    await ERC1155Operations.setApprovalForAll(
      contract,
      approvalForm.value.operator,
      approvalForm.value.approved
    )
    alert('批量授权设置成功!')
    approvalForm.value = { operator: '', approved: true }
  } catch (error) {
    alert(`批量授权设置失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}
</script>
