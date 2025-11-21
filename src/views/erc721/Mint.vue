<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-2xl font-bold text-gray-900">铸造 ERC721 NFT</h2>
        <p class="text-gray-600 mt-1">铸造新的 ERC721 代币，支持自定义 metadata</p>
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
              placeholder="输入 ERC721 合约地址"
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

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="label">Token ID</label>
            <input
              v-model="mintForm.tokenId"
              type="number"
              class="input"
              placeholder="输入 Token ID"
            />
          </div>
        </div>

        <!-- Metadata 部分 -->
        <div class="border-t pt-4">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">NFT Metadata（可选）</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="label">名称</label>
              <input
                v-model="mintForm.name"
                type="text"
                class="input"
                placeholder="NFT 名称"
              />
            </div>
            <div>
              <label class="label">描述</label>
              <input
                v-model="mintForm.description"
                type="text"
                class="input"
                placeholder="NFT 描述"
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
            :disabled="loading || !mintForm.contractAddress || !mintForm.to || !mintForm.tokenId"
            class="btn btn-primary"
          >
            {{ loading ? '铸造中...' : '铸造 NFT' }}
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
          :key="`${mint.contractAddress}-${mint.tokenId}`"
          class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
        >
          <div>
            <p class="font-medium text-gray-900">Token ID: {{ mint.tokenId }}</p>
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
import { ERC721Operations, getERC721Contract } from '../../utils/contractHelper'
import { ethers } from 'ethers'

const walletStore = useWalletStore()
const loading = ref(false)
const recentMints = ref([])

const mintForm = reactive({
  contractAddress: '',
  to: '',
  tokenId: '',
  name: '',
  description: '',
  image: '',
  metadataUrl: ''
})

function buildMetadataURI(form) {
  if (form.metadataUrl) {
    return form.metadataUrl
  }
  
  if (!form.name && !form.description && !form.image) {
    return null
  }
  
  const metadata = {
    name: form.name || `Token #${form.tokenId}`,
    description: form.description || '',
    image: form.image || ''
  }
  
  const jsonString = JSON.stringify(metadata)
  return `data:application/json;base64,${btoa(jsonString)}`
}

function getContract() {
  if (!walletStore.signer) {
    throw new Error('请先连接钱包')
  }
  return getERC721Contract(mintForm.contractAddress, walletStore.signer)
}

async function handleMint() {
  loading.value = true
  try {
    const contract = getContract()
    const tokenURI = buildMetadataURI(mintForm)
    
    if (tokenURI) {
      await ERC721Operations.mintWithTokenURI(
        contract,
        mintForm.to,
        mintForm.tokenId,
        tokenURI
      )
    } else {
      await ERC721Operations.mint(contract, mintForm.to, mintForm.tokenId)
    }
    
    // 添加到最近铸造记录
    recentMints.value.unshift({
      contractAddress: mintForm.contractAddress,
      to: mintForm.to,
      tokenId: mintForm.tokenId,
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

function resetForm() {
  Object.assign(mintForm, {
    contractAddress: '',
    to: '',
    tokenId: '',
    name: '',
    description: '',
    image: '',
    metadataUrl: ''
  })
}
</script>
