import { defineStore } from 'pinia'
import * as authSvc from '@/services/auth'

export const useAuthStore = defineStore('auth', {
  state: () => ({ openid: null, profile: null }),
  actions: {
    async login() {
      this.openid = await authSvc.login()
      this.profile = await authSvc.ensureUser()
    },
    async updateProfile(updates) {
      await authSvc.updateProfile(updates)
      this.profile = await authSvc.getProfile()
    }
  }
})
