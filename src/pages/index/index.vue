<template>
  <view class="page">
    <text>健康银行 - 今日</text>
  </view>
</template>
<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore()
onMounted(async () => { await auth.login() })
</script>
<style scoped>
.page { padding: 16px; background: var(--color-bg); min-height: 100vh; }
</style>
