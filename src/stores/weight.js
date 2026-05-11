import { defineStore } from 'pinia'
import * as weightSvc from '@/services/weight'

export const useWeightStore = defineStore('weight', {
  state: () => ({ records: [], latest: null }),
  actions: {
    async fetchLatest() {
      this.latest = await weightSvc.fetchLatest()
    },
    async fetchAll() {
      this.records = await weightSvc.fetchAll()
    },
    async addRecord(record) {
      await weightSvc.addRecord(record)
      await this.fetchLatest()
      await this.fetchAll()
    }
  }
})
