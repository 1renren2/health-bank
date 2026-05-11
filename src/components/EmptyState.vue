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
.empty text { color: var(--color-text-muted); font-size: 14px; }
</style>
