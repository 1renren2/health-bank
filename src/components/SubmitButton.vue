<template>
  <button class="submit-btn" :style="{ background: color }" @click="$emit('click')">
    <slot>提交</slot>
  </button>
</template>

<script setup>
defineProps({ color: { type: String, default: '#3b82f6' } })
defineEmits(['click'])
</script>

<style scoped>
.submit-btn { color: white; border: none; border-radius: 8px; padding: 14px; font-size: 16px; width: 100%; }
</style>
