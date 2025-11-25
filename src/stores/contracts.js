import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useContractsStore = defineStore('contracts', () => {
  // State
  const deployedContracts = ref({
    WTFApe: [],
    BAYC1155: [],
    ERC721A: []
  })

  // Actions
  function ensureTypeExists(type) {
    if (!Array.isArray(deployedContracts.value[type])) {
      deployedContracts.value[type] = []
    }
  }

  function addContract(type, contractData) {
    if (type === 'WTFApe' || type === 'BAYC1155' || type === 'ERC721A') {
      ensureTypeExists(type)
      deployedContracts.value[type].push({
        address: contractData.address,
        name: contractData.name,
        symbol: contractData.symbol || '',
        deployedAt: new Date().toISOString(),
        ...contractData
      })
      
      // 保存到 localStorage
      saveToLocalStorage()
    }
  }

  function removeContract(type, address) {
    if (type === 'WTFApe' || type === 'BAYC1155' || type === 'ERC721A') {
      ensureTypeExists(type)
      deployedContracts.value[type] = deployedContracts.value[type].filter(
        c => c.address.toLowerCase() !== address.toLowerCase()
      )
      saveToLocalStorage()
    }
  }

  function getContract(type, address) {
    if (type === 'WTFApe' || type === 'BAYC1155' || type === 'ERC721A') {
      ensureTypeExists(type)
      return deployedContracts.value[type].find(
        c => c.address.toLowerCase() === address.toLowerCase()
      )
    }
    return null
  }

  function saveToLocalStorage() {
    try {
      localStorage.setItem('deployedContracts', JSON.stringify(deployedContracts.value))
    } catch (error) {
      console.error('保存合约信息失败:', error)
    }
  }

  function loadFromLocalStorage() {
    try {
      const saved = localStorage.getItem('deployedContracts')
      if (saved) {
        const parsed = JSON.parse(saved)
        deployedContracts.value = {
          WTFApe: Array.isArray(parsed.WTFApe) ? parsed.WTFApe : [],
          BAYC1155: Array.isArray(parsed.BAYC1155) ? parsed.BAYC1155 : [],
          ERC721A: Array.isArray(parsed.ERC721A) ? parsed.ERC721A : []
        }
      }
    } catch (error) {
      console.error('加载合约信息失败:', error)
    }
  }

  function clearAll() {
    deployedContracts.value = {
      WTFApe: [],
      BAYC1155: [],
      ERC721A: []
    }
    localStorage.removeItem('deployedContracts')
  }

  // 初始化时加载
  loadFromLocalStorage()

  return {
    deployedContracts,
    addContract,
    removeContract,
    getContract,
    clearAll
  }
})
