import { defineStore } from 'pinia'
import * as sleepSvc from '@/services/sleep'
import { getToday } from '@/utils/date'

export const useSleepStore = defineStore('sleep', {
  state: () => ({ todayRecord: null }),
  getters: {
    todayDuration: (s) => s.todayRecord?.duration || null
  },
  actions: {
    async fetchByDate(date) {
      this.todayRecord = await sleepSvc.fetchRecord(date || getToday())
    },
    async addRecord(record) {
      await sleepSvc.addRecord(record)
      await this.fetchByDate(record.date)
    }
  }
})
