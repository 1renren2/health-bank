import { defineStore } from 'pinia'
import * as exerciseSvc from '@/services/exercise'
import { getToday } from '@/utils/date'

export const useExerciseStore = defineStore('exercise', {
  state: () => ({ todayRecords: [] }),
  getters: {
    todayTotal: (s) => s.todayRecords.reduce((sum, r) => sum + (r.calories || 0), 0)
  },
  actions: {
    async fetchByDate(date) {
      this.todayRecords = await exerciseSvc.fetchRecords(date || getToday())
    },
    async addRecord(record) {
      await exerciseSvc.addRecord(record)
      await this.fetchByDate(record.date)
    },
    async deleteRecord(id) {
      await exerciseSvc.deleteRecord(id)
      await this.fetchByDate()
    }
  }
})
