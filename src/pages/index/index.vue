<template>
  <view class="dashboard">
    <view class="header">
      <text class="date">{{ displayDate }}</text>
      <text class="greeting">{{ greeting }}</text>
    </view>
    <view class="calorie-card">
      <text class="label">今日热量</text>
      <text class="value">{{ totalCalories }} <text class="unit">/ {{ targetCalories }} kcal</text></text>
      <view class="progress-bar">
        <view class="progress" :style="{ width: progressPercent + '%' }"></view>
      </view>
    </view>
    <view class="summary-cards">
      <view class="card diet" @click="goTo('/pages/diet/diet')">
        <text class="card-label">饮食</text>
        <text class="card-value">{{ dietCalories }}</text>
      </view>
      <view class="card exercise" @click="goTo('/pages/exercise/exercise')">
        <text class="card-label">运动</text>
        <text class="card-value">-{{ exerciseCalories }}</text>
      </view>
      <view class="card sleep" @click="goTo('/pages/sleep/sleep')">
        <text class="card-label">睡眠</text>
        <text class="card-value">{{ sleepHours }}h</text>
      </view>
      <view class="card weight" @click="goTo('/pages/weight/weight')">
        <text class="card-label">体重</text>
        <text class="card-value">{{ latestWeight }}kg</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useDietStore } from '@/stores/diet'
import { useExerciseStore } from '@/stores/exercise'
import { useSleepStore } from '@/stores/sleep'
import { useWeightStore } from '@/stores/weight'
import { formatDisplayDate, getGreeting } from '@/utils/date'

const auth = useAuthStore()
const dietStore = useDietStore()
const exerciseStore = useExerciseStore()
const sleepStore = useSleepStore()
const weightStore = useWeightStore()

const displayDate = formatDisplayDate(new Date().toISOString().split('T')[0])
const greeting = getGreeting()

const targetCalories = computed(() => auth.profile?.target_calories || 2000)
const dietCalories = computed(() => dietStore.todayTotal)
const exerciseCalories = computed(() => exerciseStore.todayTotal)
const totalCalories = computed(() => dietCalories.value - exerciseCalories.value)
const progressPercent = computed(() => Math.min(100, Math.max(0, (totalCalories.value / targetCalories.value) * 100)))
const sleepHours = computed(() => sleepStore.todayDuration || '--')
const latestWeight = computed(() => weightStore.latest || '--')

function goTo(url) { uni.navigateTo({ url }) }

onMounted(async () => {
  try {
    await auth.init()
    await Promise.all([
      dietStore.fetchByDate(),
      exerciseStore.fetchByDate(),
      sleepStore.fetchByDate(),
      weightStore.fetchLatest()
    ])
  } catch (e) {
    console.error('加载失败:', e)
  }
})
</script>

<style scoped>
.dashboard { padding: 16px; background: #f8fafc; min-height: 100vh; }
.header { margin-bottom: 20px; }
.date { font-size: 14px; color: #94a3b8; }
.greeting { font-size: 24px; font-weight: 700; color: #1e293b; display: block; margin-top: 4px; }
.calorie-card { background: #ffffff; border-radius: 16px; padding: 20px; margin-bottom: 16px; }
.label { font-size: 13px; color: #94a3b8; }
.value { font-size: 28px; font-weight: 700; color: #1e293b; display: block; margin: 8px 0; }
.unit { font-size: 14px; color: #94a3b8; font-weight: 400; }
.progress-bar { background: #e2e8f0; border-radius: 6px; height: 8px; }
.progress { background: #3b82f6; border-radius: 6px; height: 8px; }
.summary-cards { display: flex; flex-wrap: wrap; gap: 12px; }
.card { background: #ffffff; border-radius: 12px; padding: 16px; width: calc(50% - 6px); box-sizing: border-box; }
.card-label { font-size: 12px; color: #94a3b8; }
.card-value { font-size: 20px; font-weight: 600; display: block; margin-top: 4px; }
.diet .card-value { color: #f59e0b; }
.exercise .card-value { color: #10b981; }
.sleep .card-value { color: #8b5cf6; }
.weight .card-value { color: #3b82f6; }
</style>
