<template>
  <div class="space-y-6">
    <!-- 选择合约 -->
    <div class="card">
      <h2 class="text-2xl font-bold text-gray-900 mb-4">ERC721 NFT 管理</h2>

      <label class="label">选择合约</label>
      <select v-model="selectedContract" class="input" :disabled="contracts.length === 0">
        <option value="">请选择合约...</option>
        <option v-for="contract in contracts" :key="contract.address" :value="contract.address">
          {{ contract.name }} ({{ contract.symbol }}) - {{ contract.address.slice(0, 10) }}...
        </option>
      </select>
      <p v-if="contracts.length === 0" class="mt-2 text-sm text-gray-500">
        暂无已部署的 WTFApe 合约，可直接输入已有的合约地址进行管理。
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
            <div class="flex space-x-2">
              <input
                v-model="queryForms.balanceOf"
                type="text"
                class="input"
                placeholder="地址"
              />
              <button @click="handleBalanceOf" :disabled="loading" class="btn btn-primary">
                查询
              </button>
            </div>
            <p v-if="queryResults.balanceOf !== null" class="mt-2 text-sm font-medium text-gray-700">
              余额: {{ queryResults.balanceOf.toString() }}
            </p>
          </div>

          <!-- 查询所有者 -->
          <div class="p-4 bg-gray-50 rounded-lg">
            <label class="label">查询所有者 (ownerOf)</label>
            <div class="flex space-x-2">
              <input
                v-model="queryForms.ownerOf"
                type="number"
                class="input"
                placeholder="Token ID"
              />
              <button @click="handleOwnerOf" :disabled="loading" class="btn btn-primary">
                查询
              </button>
            </div>
            <p v-if="queryResults.ownerOf" class="mt-2 text-sm font-medium text-gray-700 font-mono break-all">
              所有者: {{ queryResults.ownerOf }}
            </p>
          </div>

          <!-- 查询 Token URI -->
          <div class="p-4 bg-gray-50 rounded-lg">
            <label class="label">查询 URI (tokenURI)</label>
            <div class="flex space-x-2">
              <input
                v-model="queryForms.tokenURI"
                type="number"
                class="input"
                placeholder="Token ID"
              />
              <button @click="handleTokenURI" :disabled="loading" class="btn btn-primary">
                查询
              </button>
            </div>
            <p v-if="queryResults.tokenURI" class="mt-2 text-sm font-medium text-gray-700 break-all">
              URI: <a :href="queryResults.tokenURI" target="_blank" class="text-primary-600 hover:underline">
                {{ queryResults.tokenURI }}
              </a>
            </p>
          </div>

          <!-- 查询授权地址 -->
          <div class="p-4 bg-gray-50 rounded-lg">
            <label class="label">查询授权 (getApproved)</label>
            <div class="flex space-x-2">
              <input
                v-model="queryForms.getApproved"
                type="number"
                class="input"
                placeholder="Token ID"
              />
              <button @click="handleGetApproved" :disabled="loading" class="btn btn-primary">
                查询
              </button>
            </div>
            <p v-if="queryResults.getApproved !== null" class="mt-2 text-sm font-medium text-gray-700 font-mono break-all">
              授权地址: {{ queryResults.getApproved || '无' }}
            </p>
          </div>
        </div>
      </div>

      <!-- 铸造操作 -->
      <div class="card">
        <h3 class="text-xl font-bold text-gray-900 mb-4">铸造 NFT</h3>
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
          <div>
            <label class="label">Token ID (0-9999)</label>
            <input
              v-model.number="mintForm.tokenId"
              type="number"
              class="input"
              min="0"
              max="9999"
              placeholder="0"
            />
          </div>
          <div>
            <label class="label">NFT 名称 (可选)</label>
            <input
              v-model="mintForm.name"
              type="text"
              class="input"
              placeholder="WTFApe #1"
            />
          </div>
          <div>
            <label class="label">描述 (可选)</label>
            <textarea
              v-model="mintForm.description"
              class="input min-h-[90px]"
              placeholder="这是一只独特的 WTFApe"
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
            <p class="mt-1 text-xs text-gray-500">若填写此字段，将直接使用该链接作为 tokenURI，覆盖上方图片生成的 metadata。</p>
          </div>
          <button
            @click="handleMint"
            :disabled="loading || !mintForm.to || mintForm.tokenId === ''"
            class="btn btn-primary"
          >
            {{ loading ? '铸造中...' : '铸造' }}
          </button>
        </div>
      </div>

      <!-- 转账操作 -->
      <div class="card">
        <h3 class="text-xl font-bold text-gray-900 mb-4">转账 NFT</h3>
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
          <div>
            <label class="label">Token ID</label>
            <input
              v-model.number="transferForm.tokenId"
              type="number"
              class="input"
              placeholder="0"
            />
          </div>
          <div class="flex space-x-4">
            <button
              @click="handleTransferFrom"
              :disabled="loading || !transferForm.from || !transferForm.to || transferForm.tokenId === ''"
              class="btn btn-primary flex-1"
            >
              {{ loading ? '转账中...' : '普通转账 (transferFrom)' }}
            </button>
            <button
              @click="handleSafeTransferFrom"
              :disabled="loading || !transferForm.from || !transferForm.to || transferForm.tokenId === ''"
              class="btn btn-secondary flex-1"
            >
              {{ loading ? '转账中...' : '安全转账 (safeTransferFrom)' }}
            </button>
          </div>
        </div>
      </div>

      <!-- 授权操作 -->
      <div class="card">
        <h3 class="text-xl font-bold text-gray-900 mb-4">授权管理</h3>
        
        <div class="space-y-6">
          <!-- 单个授权 -->
          <div>
            <h4 class="text-lg font-semibold text-gray-700 mb-3">单个授权 (approve)</h4>
            <div class="space-y-4">
              <div>
                <label class="label">授权给地址</label>
                <input
                  v-model="approveForm.to"
                  type="text"
                  class="input font-mono"
                  placeholder="0x..."
                />
              </div>
              <div>
                <label class="label">Token ID</label>
                <input
                  v-model.number="approveForm.tokenId"
                  type="number"
                  class="input"
                  placeholder="0"
                />
              </div>
              <button
                @click="handleApprove"
                :disabled="loading || !approveForm.to || approveForm.tokenId === ''"
                class="btn btn-primary"
              >
                {{ loading ? '授权中...' : '授权' }}
              </button>
            </div>
          </div>

          <!-- 批量授权 -->
          <div class="border-t pt-6">
            <h4 class="text-lg font-semibold text-gray-700 mb-3">批量授权 (setApprovalForAll)</h4>
            <div class="space-y-4">
              <div>
                <label class="label">操作者地址</label>
                <input
                  v-model="approvalForAllForm.operator"
                  type="text"
                  class="input font-mono"
                  placeholder="0x..."
                />
              </div>
              <div class="flex items-center space-x-4">
                <label class="flex items-center space-x-2 cursor-pointer">
                  <input
                    v-model="approvalForAllForm.approved"
                    type="checkbox"
                    class="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                  />
                  <span class="text-gray-700">授权</span>
                </label>
              </div>
              <button
                @click="handleSetApprovalForAll"
                :disabled="loading || !approvalForAllForm.operator"
                class="btn btn-primary"
              >
                {{ loading ? '设置中...' : '设置批量授权' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useWalletStore } from '../stores/wallet'
import { useContractsStore } from '../stores/contracts'
import { getWTFApeContract, ERC721Operations } from '../utils/contractHelper'

const walletStore = useWalletStore()
const contractsStore = useContractsStore()

const selectedContract = ref('')
const customAddress = ref('')
const loading = ref(false)

const contracts = computed(() => contractsStore.deployedContracts.WTFApe)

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
  balanceOf: '',
  ownerOf: '',
  tokenURI: '',
  getApproved: ''
})

const queryResults = ref({
  balanceOf: null,
  ownerOf: null,
  tokenURI: null,
  getApproved: null
})

// 铸造表单
const mintForm = ref({
  to: '',
  tokenId: '',
  name: '',
  description: '',
  image: '',
  metadataUrl: ''
})

// 转账表单
const transferForm = ref({
  from: '',
  to: '',
  tokenId: ''
})

// 授权表单
const approveForm = ref({
  to: '',
  tokenId: ''
})

const approvalForAllForm = ref({
  operator: '',
  approved: true
})

function getContract() {
  return getWTFApeContract(selectedContract.value, walletStore.signer)
}

async function handleBalanceOf() {
  loading.value = true
  try {
    const contract = getContract()
    const balance = await ERC721Operations.balanceOf(contract, queryForms.value.balanceOf)
    queryResults.value.balanceOf = balance
  } catch (error) {
    alert(`查询失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

async function handleOwnerOf() {
  loading.value = true
  try {
    const contract = getContract()
    const owner = await ERC721Operations.ownerOf(contract, queryForms.value.ownerOf)
    queryResults.value.ownerOf = owner
  } catch (error) {
    alert(`查询失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

async function handleTokenURI() {
  loading.value = true
  try {
    const contract = getContract()
    const uri = await ERC721Operations.tokenURI(contract, queryForms.value.tokenURI)
    queryResults.value.tokenURI = uri
  } catch (error) {
    alert(`查询失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

async function handleGetApproved() {
  loading.value = true
  try {
    const contract = getContract()
    const approved = await ERC721Operations.getApproved(contract, queryForms.value.getApproved)
    queryResults.value.getApproved = approved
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
      await ERC721Operations.mintWithTokenURI(
        contract,
        mintForm.value.to,
        mintForm.value.tokenId,
        tokenURI
      )
    } else {
      await ERC721Operations.mint(contract, mintForm.value.to, mintForm.value.tokenId)
    }
    alert('铸造成功!')
    mintForm.value = {
      to: '',
      tokenId: '',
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

  const name = form.name && form.name.trim() ? form.name.trim() : `WTFApe #${form.tokenId}`
  const description = form.description && form.description.trim() ? form.description.trim() : ''

  const metadata = {
    name,
    description,
    image
  }

  const json = JSON.stringify(metadata)
  return `data:application/json;utf8,${encodeURIComponent(json)}`
}

async function handleTransferFrom() {
  loading.value = true
  try {
    const contract = getContract()
    await ERC721Operations.transferFrom(
      contract,
      transferForm.value.from,
      transferForm.value.to,
      transferForm.value.tokenId
    )
    alert('转账成功!')
    transferForm.value = { from: '', to: '', tokenId: '' }
  } catch (error) {
    alert(`转账失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

async function handleSafeTransferFrom() {
  loading.value = true
  try {
    const contract = getContract()
    await ERC721Operations.safeTransferFrom(
      contract,
      transferForm.value.from,
      transferForm.value.to,
      transferForm.value.tokenId
    )
    alert('安全转账成功!')
    transferForm.value = { from: '', to: '', tokenId: '' }
  } catch (error) {
    alert(`安全转账失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

async function handleApprove() {
  loading.value = true
  try {
    const contract = getContract()
    await ERC721Operations.approve(contract, approveForm.value.to, approveForm.value.tokenId)
    alert('授权成功!')
    approveForm.value = { to: '', tokenId: '' }
  } catch (error) {
    alert(`授权失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}

async function handleSetApprovalForAll() {
  loading.value = true
  try {
    const contract = getContract()
    await ERC721Operations.setApprovalForAll(
      contract,
      approvalForAllForm.value.operator,
      approvalForAllForm.value.approved
    )
    alert('批量授权设置成功!')
    approvalForAllForm.value = { operator: '', approved: true }
  } catch (error) {
    alert(`批量授权设置失败: ${error.message}`)
  } finally {
    loading.value = false
  }
}
</script>
