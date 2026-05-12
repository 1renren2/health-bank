<template>
  <view class="empty">
    <text>{{ text }}</text>
  </view>
</template>

<script setup>
defineProps({ text: { type: String, default: '暂无记录' } })
</script>

<style scoped>
.empty { text-align: center; padding: 30px; }
.empty text { color: #94a3b8; font-size: 14px; }
</style>
