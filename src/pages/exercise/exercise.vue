<template>
  <view class="exercise-page">
    <view class="presets">
      <text class="section-title">常见运动</text>
      <view class="preset-grid">
        <view v-for="ex in presets" :key="ex.name" :class="['preset-item', form.exercise_type === ex.name && 'active']" @click="selectPreset(ex)">
          <text class="preset-name">{{ ex.name }}</text>
          <text class="preset-cal">{{ ex.calories_per_min }}kcal/分钟</text>
        </view>
      </view>
    </view>

    <view class="form">
      <view class="field">
        <text class="label">运动类型 *</text>
        <input v-model="form.exercise_type" placeholder="输入运动类型" />
      </view>
      <view class="field">
        <text class="label">时长（分钟）</text>
        <input v-model.number="form.duration" type="number" placeholder="输入时长" @input="calcCalories" />
      </view>
      <view class="field">
        <text class="label">消耗热量 (kcal)</text>
        <input v-model.number="form.calories" type="number" placeholder="输入热量" />
      </view>
      <view class="field">
        <text class="label">备注</text>
        <input v-model="form.note" placeholder="选填" />
      </view>
      <button class="submit" @click="submit">添加记录</button>
    </view>

    <view class="today-list">
      <text class="section-title">今日记录</text>
      <view v-for="record in exerciseStore.todayRecords" :key="record._id" class="record-item">
        <view class="record-info">
          <text class="record-name">{{ record.exercise_type }}</text>
          <text class="record-meta">{{ record.duration }}分钟 · {{ record.calories }}kcal</text>
        </view>
        <text class="delete" @click="handleDelete(record._id)">删除</text>
      </view>
      <view v-if="!exerciseStore.todayRecords.length" class="empty-wrap">
        <text class="empty">今天还没有运动记录</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useExerciseStore } from '@/stores/exercise'
import exercisesData from '@/static/data/exercises.json'

const exerciseStore = useExerciseStore()
const presets = exercisesData
const selectedPreset = ref(null)

const form = reactive({
  exercise_type: '',
  duration: null,
  calories: null,
  note: ''
})

function selectPreset(ex) {
  form.exercise_type = ex.name
  selectedPreset.value = ex
  if (form.duration) {
    form.calories = ex.calories_per_min * form.duration
  }
}

function calcCalories() {
  if (selectedPreset.value && form.duration) {
    form.calories = selectedPreset.value.calories_per_min * form.duration
  }
}

async function submit() {
  if (!form.exercise_type) {
    uni.showToast({ title: '请填写运动类型', icon: 'none' })
    return
  }
  const today = new Date().toISOString().split('T')[0]
  await exerciseStore.addRecord({ ...form, date: today })
  form.exercise_type = ''; form.duration = null; form.calories = null; form.note = ''
  selectedPreset.value = null
  uni.showToast({ title: '添加成功', icon: 'success' })
}

async function handleDelete(id) {
  await exerciseStore.deleteRecord(id)
}

onMounted(async () => {
  await exerciseStore.fetchByDate()
})
</script>

<style scoped>
.exercise-page { padding: 16px; background: #f8fafc; min-height: 100vh; }
.section-title { font-size: 16px; font-weight: 600; color: #1e293b; margin-bottom: 12px; display: block; }
.preset-grid { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
.preset-item { width: calc(33.33% - 6px); background: #ffffff; border-radius: 10px; padding: 12px 8px; text-align: center; border: 2px solid transparent; box-sizing: border-box; }
.preset-item.active { border-color: #3b82f6; background: #eff6ff; }
.preset-name { font-size: 13px; font-weight: 500; display: block; }
.preset-cal { font-size: 10px; color: #94a3b8; display: block; margin-top: 2px; }
.form { background: #ffffff; border-radius: 12px; padding: 16px; }
.field { margin-bottom: 12px; }
.label { font-size: 13px; color: #64748b; margin-bottom: 4px; display: block; }
.field input { border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px; font-size: 14px; width: 100%; box-sizing: border-box; }
.submit { background: #10b981; color: white; border: none; border-radius: 8px; padding: 14px; font-size: 16px; width: 100%; margin-top: 4px; }
.today-list { margin-top: 20px; }
.record-item { background: #ffffff; border-radius: 8px; padding: 12px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; }
.record-name { font-size: 14px; font-weight: 500; }
.record-meta { font-size: 12px; color: #94a3b8; display: block; margin-top: 2px; }
.delete { color: #ef4444; font-size: 13px; }
.empty-wrap { text-align: center; padding: 30px; }
.empty { color: #94a3b8; font-size: 14px; }
</style>
