<template>
  <view class="stats-page">
    <view class="range-tabs">
      <view :class="['tab', range === 'week' && 'active']" @click="changeRange('week')">本周</view>
      <view :class="['tab', range === 'month' && 'active']" @click="changeRange('month')">本月</view>
    </view>

    <view class="chart-card">
      <text class="chart-title">热量收支</text>
      <canvas canvas-id="calorieChart" id="calorieChart" style="width:100%;height:200px;"></canvas>
    </view>

    <view class="chart-card">
      <text class="chart-title">睡眠时长</text>
      <canvas canvas-id="sleepChart" id="sleepChart" style="width:100%;height:200px;"></canvas>
    </view>

    <view class="chart-card">
      <text class="chart-title">运动消耗</text>
      <canvas canvas-id="exerciseChart" id="exerciseChart" style="width:100%;height:200px;"></canvas>
    </view>

    <view class="calendar-section">
      <text class="chart-title">打卡日历</text>
      <view class="calendar-grid">
        <view v-for="day in calendarDays" :key="day.date" :class="['cal-day', day.hasRecord && 'active']">
          <text>{{ day.day }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as statsSvc from '@/services/stats'
import { getDateRange } from '@/utils/date'

const range = ref('week')
const calendarDays = ref([])

async function fetchData(type) {
  const { start, end } = getDateRange(type)
  const [diet, exercise, sleep] = await Promise.all([
    statsSvc.fetchDietByRange(start, end),
    statsSvc.fetchExerciseByRange(start, end),
    statsSvc.fetchSleepByRange(start, end)
  ])
  return { diet, exercise, sleep, start, end }
}

function aggregate(data, field) {
  const map = {}
  data.forEach(r => {
    if (!map[r.date]) map[r.date] = 0
    map[r.date] += r[field] || 0
  })
  return map
}

async function drawCharts() {
  const data = await fetchData(range.value)
  const dietMap = aggregate(data.diet, 'calories')
  const exerciseMap = aggregate(data.exercise, 'calories')
  const sleepMap = aggregate(data.sleep, 'duration')

  const dates = []
  const d = new Date(data.start + 'T00:00:00')
  const endDate = new Date(data.end + 'T00:00:00')
  while (d <= endDate) {
    dates.push(d.toISOString().split('T')[0])
    d.setDate(d.getDate() + 1)
  }

  drawLineChart('calorieChart', dates, dates.map(dt => (dietMap[dt] || 0) - (exerciseMap[dt] || 0)), '#3b82f6')
  drawLineChart('sleepChart', dates, dates.map(dt => sleepMap[dt] || 0), '#8b5cf6')
  drawBarChart('exerciseChart', dates, dates.map(dt => exerciseMap[dt] || 0), '#10b981')
}

function drawLineChart(canvasId, labels, data, color) {
  const ctx = uni.createCanvasContext(canvasId)
  const w = 300, h = 180, pad = 35
  const max = Math.max(...data, 1)
  const stepX = (w - pad * 2) / Math.max(labels.length - 1, 1)

  ctx.setStrokeStyle(color)
  ctx.setLineWidth(2)
  ctx.beginPath()
  data.forEach((v, i) => {
    const x = pad + i * stepX
    const y = h - pad - (v / max) * (h - pad * 2)
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y)
  })
  ctx.stroke()

  ctx.setFillStyle('#94a3b8')
  ctx.setFontSize(9)
  labels.forEach((l, i) => {
    if (i % Math.ceil(labels.length / 5) === 0) {
      ctx.fillText(l.slice(5), pad + i * stepX - 10, h - 5)
    }
  })
  ctx.draw()
}

function drawBarChart(canvasId, labels, data, color) {
  const ctx = uni.createCanvasContext(canvasId)
  const w = 300, h = 180, pad = 35
  const max = Math.max(...data, 1)
  const barW = (w - pad * 2) / labels.length * 0.6

  ctx.setFillStyle(color)
  data.forEach((v, i) => {
    const x = pad + i * ((w - pad * 2) / labels.length) + barW * 0.2
    const barH = (v / max) * (h - pad * 2)
    ctx.fillRect(x, h - pad - barH, barW, barH)
  })

  ctx.setFillStyle('#94a3b8')
  ctx.setFontSize(9)
  labels.forEach((l, i) => {
    if (i % Math.ceil(labels.length / 5) === 0) {
      const x = pad + i * ((w - pad * 2) / labels.length)
      ctx.fillText(l.slice(5), x, h - 5)
    }
  })
  ctx.draw()
}

function changeRange(r) { range.value = r; drawCharts() }

async function loadCalendar() {
  const { start, end } = getDateRange('month')
  const recordDates = await statsSvc.fetchRecordDates(start, end)

  const days = []
  const cur = new Date(start + 'T00:00:00')
  const endDate = new Date(end + 'T00:00:00')
  while (cur <= endDate) {
    const dt = cur.toISOString().split('T')[0]
    days.push({ date: dt, day: cur.getDate(), hasRecord: recordDates.has(dt) })
    cur.setDate(cur.getDate() + 1)
  }
  calendarDays.value = days
}

onMounted(() => { drawCharts(); loadCalendar() })
</script>

<style scoped>
.stats-page { padding: 16px; background: #f8fafc; min-height: 100vh; }
.range-tabs { display: flex; gap: 8px; margin-bottom: 16px; }
.tab { flex: 1; text-align: center; padding: 10px; border-radius: 8px; background: #ffffff; color: #64748b; font-size: 14px; }
.tab.active { background: #3b82f6; color: white; }
.chart-card { background: #ffffff; border-radius: 12px; padding: 16px; margin-bottom: 12px; }
.chart-title { font-size: 15px; font-weight: 600; color: #1e293b; margin-bottom: 12px; display: block; }
.calendar-section { background: #ffffff; border-radius: 12px; padding: 16px; }
.calendar-grid { display: flex; flex-wrap: wrap; gap: 4px; }
.cal-day { width: calc(14.28% - 4px); text-align: center; padding: 8px 0; border-radius: 6px; font-size: 13px; color: #64748b; box-sizing: border-box; }
.cal-day.active { background: #dbeafe; color: #3b82f6; font-weight: 600; }
</style>
