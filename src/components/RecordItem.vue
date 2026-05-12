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
.record-item { background: #ffffff; border-radius: 8px; padding: 12px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 1px 3px rgba(0,0,0,0.06); }
.name { font-size: 14px; font-weight: 500; color: #1e293b; }
.meta { font-size: 12px; color: #94a3b8; display: block; margin-top: 2px; }
.delete { color: #ef4444; font-size: 13px; }
</style>
