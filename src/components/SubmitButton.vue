<template>
  <button class="submit-btn" :style="{ background: color }" @click="$emit('click')">
    <slot>提交</slot>
  </button>
</template>

<script setup>
defineProps({ color: { type: String, default: 'var(--color-primary)' } })
defineEmits(['click'])
</script>

<style scoped>
.submit-btn { color: white; border: none; border-radius: var(--radius-sm); padding: 14px; font-size: 16px; width: 100%; }
</style>
