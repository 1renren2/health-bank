<template>
  <view class="profile-page">
    <view class="header">
      <view class="avatar">{{ initial }}</view>
      <text class="nickname">{{ auth.profile?.nickname || '未设置昵称' }}</text>
    </view>

    <view class="form">
      <view class="field">
        <text class="label">昵称</text>
        <input v-model="form.nickname" placeholder="输入昵称" />
      </view>
      <view class="field-row">
        <view class="field half">
          <text class="label">身高 (cm)</text>
          <input v-model.number="form.height" type="digit" placeholder="如：170" />
        </view>
        <view class="field half">
          <text class="label">体重 (kg)</text>
          <input v-model.number="form.weight" type="digit" placeholder="如：65" />
        </view>
      </view>
      <view class="field-row">
        <view class="field half">
          <text class="label">年龄</text>
          <input v-model.number="form.age" type="number" placeholder="如：25" />
        </view>
        <view class="field half">
          <text class="label">性别</text>
          <view class="gender-row">
            <view :class="['gender', form.gender === 'male' && 'active']" @click="form.gender = 'male'">男</view>
            <view :class="['gender', form.gender === 'female' && 'active']" @click="form.gender = 'female'">女</view>
          </view>
        </view>
      </view>
      <view class="field">
        <text class="label">每日目标热量 (kcal)</text>
        <input v-model.number="form.target_calories" type="number" placeholder="默认 2000" />
      </view>
      <button class="submit" @click="save">保存</button>
    </view>
  </view>
</template>

<script setup>
import { reactive, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

const form = reactive({
  nickname: '',
  height: null,
  weight: null,
  age: null,
  gender: '',
  target_calories: 2000
})

const initial = computed(() => (form.nickname || '?')[0])

async function save() {
  await auth.updateProfile({ ...form })
  uni.showToast({ title: '保存成功', icon: 'success' })
}

onMounted(() => {
  if (auth.profile) {
    form.nickname = auth.profile.nickname || ''
    form.height = auth.profile.height
    form.weight = auth.profile.weight
    form.age = auth.profile.age
    form.gender = auth.profile.gender || ''
    form.target_calories = auth.profile.target_calories || 2000
  }
})
</script>

<style scoped>
.profile-page { padding: 16px; background: #f8fafc; min-height: 100vh; }
.header { text-align: center; padding: 20px 0; }
.avatar { width: 64px; height: 64px; border-radius: 50%; background: #3b82f6; color: white; font-size: 24px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }
.nickname { font-size: 18px; font-weight: 600; color: #1e293b; display: block; margin-top: 8px; }
.form { background: #ffffff; border-radius: 12px; padding: 16px; }
.field { margin-bottom: 12px; }
.field-row { display: flex; gap: 12px; }
.half { flex: 1; }
.label { font-size: 13px; color: #64748b; margin-bottom: 4px; display: block; }
.field input { border: 1px solid #e5e7eb; border-radius: 8px; padding: 10px; font-size: 14px; width: 100%; box-sizing: border-box; }
.gender-row { display: flex; gap: 8px; }
.gender { flex: 1; text-align: center; padding: 10px; border-radius: 8px; background: #f1f5f9; font-size: 14px; }
.gender.active { background: #dbeafe; color: #3b82f6; }
.submit { background: #3b82f6; color: white; border: none; border-radius: 8px; padding: 14px; font-size: 16px; width: 100%; margin-top: 4px; }
</style>
