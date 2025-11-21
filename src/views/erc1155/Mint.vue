<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-gray-900">铸造 ERC1155 代币</h2>
        <p class="text-gray-600 mt-1">批量铸造 ERC1155 多代币，支持自定义 metadata</p>
      </div>
    </div>

    <!-- 铸造表单 -->
    <div class="card">
      <div class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="label">合约地址</label>
            <input
              v-model="mintForm.contractAddress"
              type="text"
              class="input"
              placeholder="输入 ERC1155 合约地址"
            />
          </div>
          <div>
            <label class="label">接收地址</label>
            <input
              v-model="mintForm.to"
              type="text"
              class="input"
              placeholder="输入接收地址"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="label">Token ID</label>
            <input
              v-model="mintForm.id"
              type="number"
              class="input"
              placeholder="输入 Token ID"
            />
          </div>
          <div>
            <label class="label">数量</label>
            <input
              v-model="mintForm.amount"
              type="number"
              class="input"
              placeholder="输入铸造数量"
              min="1"
            />
          </div>
        </div>

        <!-- Metadata 部分 -->
        <div class="border-t pt-4">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">代币 Metadata（可选）</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="label">名称</label>
              <input
                v-model="mintForm.name"
                type="text"
                class="input"
                placeholder="代币名称"
              />
            </div>
            <div>
              <label class="label">描述</label>
              <input
                v-model="mintForm.description"
                type="text"
                class="input"
                placeholder="代币描述"
              />
            </div>
          </div>
          <div class="mt-4">
            <label class="label">图片 URL</label>
            <input
              v-model="mintForm.image"
              type="url"
              class="input"
              placeholder="https://example.com/image.png"
            />
          </div>
          <div class="mt-4">
            <label class="label">自定义 Metadata URL（可选）</label>
            <input
              v-model="mintForm.metadataUrl"
              type="url"
              class="input"
              placeholder="如果有自定义 metadata JSON URL，请输入"
            />
            <p class="text-sm text-gray-500 mt-1">
              如果不填写，将自动根据上面的信息生成 metadata
            </p>
          </div>
        </div>

        <div class="flex justify-end space-x-4">
          <button
            @click="resetForm"
            type="button"
            class="btn btn-secondary"
          >
            重置
          </button>
          <button
            @click="handleMint"
            :disabled="loading || !mintForm.contractAddress || !mintForm.to || !mintForm.id || !mintForm.amount"
            class="btn btn-primary"
          >
            {{ loading ? '铸造中...' : '铸造代币' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 批量铸造 -->
    <div class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">批量铸造</h3>
      <div class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="label">合约地址</label>
            <input
              v-model="batchForm.contractAddress"
              type="text"
              class="input"
              placeholder="输入 ERC1155 合约地址"
            />
          </div>
          <div>
            <label class="label">接收地址</label>
            <input
              v-model="batchForm.to"
              type="text"
              class="input"
              placeholder="输入接收地址"
            />
          </div>
        </div>

        <div>
          <label class="label">Token IDs（用逗号分隔）</label>
          <input
            v-model="batchForm.ids"
            type="text"
            class="input"
            placeholder="例如: 1,2,3,4"
          />
        </div>

        <div>
          <label class="label">对应数量（用逗号分隔）</label>
          <input
            v-model="batchForm.amounts"
            type="text"
            class="input"
            placeholder="例如: 10,20,30,40"
          />
        </div>

        <div class="flex justify-end space-x-4">
          <button
            @click="resetBatchForm"
            type="button"
            class="btn btn-secondary"
          >
            重置
          </button>
          <button
            @click="handleBatchMint"
            :disabled="batchLoading || !batchForm.contractAddress || !batchForm.to || !batchForm.ids || !batchForm.amounts"
            class="btn btn-primary"
          >
            {{ batchLoading ? '批量铸造中...' : '批量铸造' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 最近铸造记录 -->
    <div v-if="recentMints.length > 0" class="card">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">最近铸造记录</h3>
      <div class="space-y-3">
        <div
          v-for="mint in recentMints"
          :key="`${mint.contractAddress}-${mint.id}-${mint.timestamp}`"
          class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
        >
          <div>
            <p class="font-medium text-gray-900">
              {{ mint.type === 'single' ? `Token ID: ${mint.id}` : `批量铸造: ${mint.ids}` }}
            </p>
            <p class="text-sm text-gray-600">
              {{ mint.type === 'single' ? `数量: ${mint.amount}` : `数量: ${mint.amounts}` }}
            </p>
            <p class="text-sm text-gray-600">接收者: {{ mint.to }}</p>
            <p class="text-sm text-gray-500">合约: {{ mint.contractAddress }}</p>
          </div>
          <div class="text-right">
            <span class="badge badge-success">已铸造</span>
            <p class="text-xs text-gray-500 mt-1">{{ mint.timestamp }}</p>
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
const batchLoading = ref(false)
const recentMints = ref([])

const mintForm = reactive({
  contractAddress: '',
  to: '',
  id: '',
  amount: 1,
  name: '',
  description: '',
  image: '',
  metadataUrl: ''
})

const batchForm = reactive({
  contractAddress: '',
  to: '',
  ids: '',
  amounts: ''
})

function buildMetadataURI(form) {
  if (form.metadataUrl) {
    return form.metadataUrl
  }
  
  if (!form.name && !form.description && !form.image) {
    return null
  }
  
  const metadata = {
    name: form.name || `Token #${form.id}`,
    description: form.description || '',
    image: form.image || ''
  }
  
  const jsonString = JSON.stringify(metadata)
  return `data:application/json;base64,${btoa(jsonString)}`
}

function getContract(contractAddress) {
  if (!walletStore.signer) {
    throw new Error('请先连接钱包')
  }
  return getERC1155Contract(contractAddress, walletStore.signer)
}

async function handleMint() {
  loading.value = true
  try {
    const contract = getContract(mintForm.contractAddress)
    const tokenURI = buildMetadataURI(mintForm)
    
    if (tokenURI) {
      await ERC1155Operations.mintWithTokenURI(
        contract,
        mintForm.to,
        mintForm.id,
        mintForm.amount,
        tokenURI
      )
    } else {
      await ERC1155Operations.mint(
        contract,
        mintForm.to,
        mintForm.id,
        mintForm.amount
      )
    }
    
    // 添加到最近铸造记录
    recentMints.value.unshift({
      type: 'single',
      contractAddress: mintForm.contractAddress,
      to: mintForm.to,
      id: mintForm.id,
      amount: mintForm.amount,
      timestamp: new Date().toLocaleString()
    })
    
    alert('铸造成功!')
    resetForm()
  } catch (error) {
    alert(`铸造失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

async function handleBatchMint() {
  batchLoading.value = true
  try {
    const contract = getContract(batchForm.contractAddress)
    
    // 解析 IDs 和数量
    const ids = batchForm.ids.split(',').map(id => id.trim())
    const amounts = batchForm.amounts.split(',').map(amount => amount.trim())
    
    if (ids.length !== amounts.length) {
      throw new Error('Token IDs 和数量的数量必须相同')
    }
    
    await ERC1155Operations.mintBatch(
      contract,
      batchForm.to,
      ids,
      amounts
    )
    
    // 添加到最近铸造记录
    recentMints.value.unshift({
      type: 'batch',
      contractAddress: batchForm.contractAddress,
      to: batchForm.to,
      ids: batchForm.ids,
      amounts: batchForm.amounts,
      timestamp: new Date().toLocaleString()
    })
    
    alert('批量铸造成功!')
    resetBatchForm()
  } catch (error) {
    alert(`批量铸造失败: ${error.message}`)
  } finally {
    batchLoading.value = false
  }
}

function resetForm() {
  Object.assign(mintForm, {
    contractAddress: '',
    to: '',
    id: '',
    amount: 1,
    name: '',
    description: '',
    image: '',
    metadataUrl: ''
  })
}

function resetBatchForm() {
  Object.assign(batchForm, {
    contractAddress: '',
    to: '',
    ids: '',
    amounts: ''
  })
}
</script>
