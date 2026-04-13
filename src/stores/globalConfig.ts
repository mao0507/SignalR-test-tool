import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useGlobalConfigStore = defineStore('globalConfig', () => {
  const serverUrl = ref('')
  const jwtToken = ref('')

  return { serverUrl, jwtToken }
})
