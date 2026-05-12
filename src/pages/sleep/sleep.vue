<template>
  <view class="sleep-page">
    <view class="form">
      <view class="field">
        <text class="label">入睡时间（选填）</text>
        <picker mode="time" :value="form.bed_time" @change="onBedTimeChange">
          <view class="picker">{{ form.bed_time || '点击选择' }}</view>
        </picker>
      </view>
      <view class="field">
        <text class="label">起床时间（选填）</text>
        <picker mode="time" :value="form.wake_time" @change="onWakeTimeChange">
          <view class="picker">{{ form.wake_time || '点击选择' }}</view>
        </picker>
      </view>
      <view class="field">
        <text class="label">睡眠时长（小时，选填）</text>
        <input v-model.number="form.duration" type="digit" placeholder="如：7.5" />
      </view>
      <view class="field">
        <text class="label">睡眠质量（选填）</text>
        <view class="quality-row">
          <view v-for="n in 5" :key="n" :class="['star', form.quality >= n && 'active']" @click="form.quality = n">{{ n }}</view>
        </view>
      </view>
      <view class="field">
        <text class="label">备注</text>
        <input v-model="form.note" placeholder="选填" />
      </view>
      <button class="submit" @click="submit">保存记录</button>
    </view>

    <view v-if="analysis" class="analysis">
      <text class="section-title">睡眠分析</text>
      <view class="analysis-card">
        <text class="analysis-item">{{ analysis.durationMsg }}</text>
        <text class="analysis-item">{{ analysis.bedTimeMsg }}</text>
        <text class="analysis-item">{{ analysis.overall }}</text>
      </view>
    </view>

    <view v-if="sleepStore.todayRecord" class="today-record">
      <text class="section-title">今日记录</text>
      <view class="record-card">
        <text v-if="sleepStore.todayRecord.bed_time">入睡：{{ sleepStore.todayRecord.bed_time }}</text>
        <text v-if="sleepStore.todayRecord.wake_time">起床：{{ sleepStore.todayRecord.wake_time }}</text>
        <text v-if="sleepStore.todayRecord.duration">时长：{{ sleepStore.todayRecord.duration }}小时</text>
        <text v-if="sleepStore.todayRecord.quality">质量：{{ sleepStore.todayRecord.quality }}/5</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useSleepStore } from '@/stores/sleep'

const sleepStore = useSleepStore()

const form = reactive({
  bed_time: '',
  wake_time: '',
  duration: null,
  quality: null,
  note: ''
})

const analysis = computed(() => {
  if (!form.bed_time || !form.wake_time) return null
  const bed = parseTime(form.bed_time)
  const wake = parseTime(form.wake_time)
  let durationHours = wake - bed
  if (durationHours < 0) durationHours += 24

  const durationMsg = durationHours < 6 ? '睡眠不足，建议保证 7-9 小时' :
    durationHours <= 9 ? '睡眠时长正常' : '睡眠时间较长，注意是否疲劳'
  const bedHour = parseInt(form.bed_time.split(':')[0])
  const bedTimeMsg = bedHour <= 23 ? '入睡时间较早，很好' : '入睡偏晚，建议 23 点前入睡'
  const overall = durationHours >= 7 && durationHours <= 9 && bedHour <= 23 ? '整体睡眠质量良好' : '建议调整作息'

  return { durationMsg, bedTimeMsg, overall }
})

function parseTime(timeStr) {
  const [h, m] = timeStr.split(':').map(Number)
  return h + m / 60
}

function onBedTimeChange(e) { form.bed_time = e.detail.value }
function onWakeTimeChange(e) { form.wake_time = e.detail.value }

async function submit() {
  const today = new Date().toISOString().split('T')[0]
  const record = { ...form, date: today }
  if (form.bed_time && form.wake_time && !form.duration) {
    const bed = parseTime(form.bed_time)
    const wake = parseTime(form.wake_time)
    let d = wake - bed
    if (d < 0) d += 24
    record.duration = Math.round(d * 10) / 10
  }
  await sleepStore.addRecord(record)
  uni.showToast({ title: '保存成功', icon: 'success' })
}

onMounted(async () => {
  await sleepStore.fetchByDate()
  if (sleepStore.todayRecord) {
    form.bed_time = sleepStore.todayRecord.bed_time || ''
    form.wake_time = sleepStore.todayRecord.wake_time || ''
    form.duration = sleepStore.todayRecord.duration
    form.quality = sleepStore.todayRecord.quality
    form.note = sleepStore.todayRecord.note || ''
  }
})
</script>

<style scoped>
.sleep-page { padding: 16px; background: #f8fafc; min-height: 100vh; }
.form { background: #ffffff; border-radius: 12px; padding: 16px; }
.field { margin-bottom: 14px; }
.label { font-size: 13px; color: #64748b; margin-bottom: 4px; display: block; }
.field input { border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px; font-size: 14px; width: 100%; box-sizing: border-box; }
.picker { border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px; font-size: 14px; color: #1e293b; }
.quality-row { display: flex; gap: 8px; }
.star { width: 40px; height: 40px; border-radius: 8px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 600; }
.star.active { background: #dbeafe; color: #3b82f6; }
.submit { background: #8b5cf6; color: white; border: none; border-radius: 8px; padding: 14px; font-size: 16px; width: 100%; margin-top: 4px; }
.analysis { margin-top: 20px; }
.section-title { font-size: 16px; font-weight: 600; color: #1e293b; margin-bottom: 12px; display: block; }
.analysis-card { background: #ffffff; border-radius: 12px; padding: 16px; }
.analysis-item { font-size: 14px; color: #64748b; display: block; margin-bottom: 8px; }
.today-record { margin-top: 20px; }
.record-card { background: #ffffff; border-radius: 12px; padding: 16px; }
.record-card text { font-size: 14px; display: block; margin-bottom: 4px; }
</style>
