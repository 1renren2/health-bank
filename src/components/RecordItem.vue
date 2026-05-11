<template>
  <view class="record-item">
    <view class="info">
      <text class="name">{{ name }}</text>
      <text class="meta">{{ meta }}</text>
    </view>
    <text v-if="deletable" class="delete" @click="$emit('delete')">删除</text>
  </view>
</template>

<script setup>
defineProps({ name: String, meta: String, deletable: { type: Boolean, default: true } })
defineEmits(['delete'])
</script>

<style scoped>
.record-item { background: var(--color-card); border-radius: var(--radius-sm); padding: 12px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; box-shadow: var(--shadow-card); }
.name { font-size: 14px; font-weight: 500; color: var(--color-text); }
.meta { font-size: 12px; color: var(--color-text-muted); display: block; margin-top: 2px; }
.delete { color: var(--color-danger); font-size: 13px; }
</style>
