import { defineStore } from 'pinia'
import * as authSvc from '@/services/auth'

export const useAuthStore = defineStore('auth', {
  state: () => ({ profile: null }),
  actions: {
    async init() {
      this.profile = await authSvc.ensureUser()
    },
    async updateProfile(updates) {
      await authSvc.updateProfile(updates)
      this.profile = await authSvc.getProfile()
    }
  }
})
