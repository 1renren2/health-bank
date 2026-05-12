<template>
  <view class="weight-page">
    <view class="current" v-if="weightStore.latest">
      <text class="current-label">最近体重</text>
      <text class="current-value">{{ weightStore.latest }} kg</text>
      <text v-if="diff !== null" :class="['diff', diff > 0 ? 'up' : 'down']">
        {{ diff > 0 ? '+' : '' }}{{ diff }} kg
      </text>
    </view>

    <view class="form">
      <view class="field">
        <text class="label">体重 (kg) *</text>
        <input v-model.number="form.weight" type="digit" placeholder="如：65.5" />
      </view>
      <view class="field">
        <text class="label">日期</text>
        <picker mode="date" :value="form.date" @change="form.date = $event.detail.value">
          <view class="picker">{{ form.date }}</view>
        </picker>
      </view>
      <view class="field">
        <text class="label">备注</text>
        <input v-model="form.note" placeholder="选填" />
      </view>
      <button class="submit" @click="submit">记录体重</button>
    </view>

    <view class="chart-section" v-if="weightStore.records.length >= 2">
      <text class="section-title">体重趋势</text>
      <view class="chart-container">
        <canvas canvas-id="weightChart" id="weightChart" style="width:100%;height:200px;"></canvas>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useWeightStore } from '@/stores/weight'

const weightStore = useWeightStore()

const form = reactive({
  weight: null,
  date: new Date().toISOString().split('T')[0],
  note: ''
})

const diff = computed(() => {
  if (!weightStore.records.length || weightStore.records.length < 2) return null
  const sorted = [...weightStore.records].sort((a, b) => new Date(b.date) - new Date(a.date))
  return Math.round((sorted[0].weight - sorted[1].weight) * 10) / 10
})

async function submit() {
  if (!form.weight) {
    uni.showToast({ title: '请输入体重', icon: 'none' })
    return
  }
  await weightStore.addRecord({ ...form })
  form.weight = null; form.note = ''
  uni.showToast({ title: '记录成功', icon: 'success' })
  setTimeout(drawChart, 100)
}

function drawChart() {
  if (weightStore.records.length < 2) return
  const ctx = uni.createCanvasContext('weightChart')
  const records = weightStore.records.slice(-14)
  const weights = records.map(r => r.weight)
  const min = Math.min(...weights) - 1
  const max = Math.max(...weights) + 1
  const range = max - min || 1
  const w = 300, h = 180, pad = 30
  const stepX = (w - pad * 2) / (records.length - 1)

  ctx.setStrokeStyle('#3b82f6')
  ctx.setLineWidth(2)
  ctx.beginPath()
  records.forEach((r, i) => {
    const x = pad + i * stepX
    const y = h - pad - ((r.weight - min) / range) * (h - pad * 2)
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  ctx.stroke()

  ctx.setFillStyle('#94a3b8')
  ctx.setFontSize(10)
  records.forEach((r, i) => {
    if (i % Math.ceil(records.length / 5) === 0 || i === records.length - 1) {
      const x = pad + i * stepX
      ctx.fillText(r.date.slice(5), x - 10, h - 5)
    }
  })

  ctx.draw()
}

onMounted(async () => {
  await weightStore.fetchAll()
  await weightStore.fetchLatest()
  setTimeout(drawChart, 100)
})
</script>

<style scoped>
.weight-page { padding: 16px; background: #f8fafc; min-height: 100vh; }
.current { background: #ffffff; border-radius: 16px; padding: 20px; text-align: center; margin-bottom: 16px; }
.current-label { font-size: 13px; color: #94a3b8; }
.current-value { font-size: 36px; font-weight: 700; color: #1e293b; display: block; margin: 8px 0; }
.diff { font-size: 14px; font-weight: 500; }
.diff.up { color: #ef4444; }
.diff.down { color: #10b981; }
.form { background: #ffffff; border-radius: 12px; padding: 16px; margin-bottom: 16px; }
.field { margin-bottom: 12px; }
.label { font-size: 13px; color: #64748b; margin-bottom: 4px; display: block; }
.field input { border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px; font-size: 14px; width: 100%; box-sizing: border-box; }
.picker { border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px; font-size: 14px; }
.submit { background: #3b82f6; color: white; border: none; border-radius: 8px; padding: 14px; font-size: 16px; width: 100%; }
.chart-section { margin-top: 16px; }
.section-title { font-size: 16px; font-weight: 600; color: #1e293b; margin-bottom: 12px; display: block; }
.chart-container { background: #ffffff; border-radius: 12px; padding: 16px; }
</style>
