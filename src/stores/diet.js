import { defineStore } from 'pinia'
import * as dietSvc from '@/services/diet'
import { getToday } from '@/utils/date'

export const useDietStore = defineStore('diet', {
  state: () => ({ todayRecords: [] }),
  getters: {
    todayTotal: (s) => s.todayRecords.reduce((sum, r) => sum + (r.calories || 0), 0)
  },
  actions: {
    async fetchByDate(date) {
      this.todayRecords = await dietSvc.fetchRecords(date || getToday())
    },
    async addRecord(record) {
      await dietSvc.addRecord(record)
      await this.fetchByDate(record.date)
    },
    async deleteRecord(id) {
      await dietSvc.deleteRecord(id)
      await this.fetchByDate()
    }
  }
})
