<template>
  <span class="badge" :class="`badge-${variant}`">
    <span class="dot"></span>
    <span>{{ label }}</span>
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  result: { type: [String, Number], default: '' }
})

const map = {
  '0': { label: '进行中', variant: 'pending' },
  '1': { label: '交易成功', variant: 'success' },
  '2': { label: '交易失败', variant: 'fail' }
}

const current = computed(() => map[String(props.result)] || { label: '未知状态', variant: 'unknown' })
const label = computed(() => current.value.label)
const variant = computed(() => current.value.variant)
</script>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
}
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.4) inset;
}
.badge-success { background: #e8f7ec; color: #16a34a; }
.badge-fail    { background: #fdecec; color: #dc2626; }
.badge-pending { background: #fff4e5; color: #d97706; }
.badge-unknown { background: #f1f2f4; color: #64748b; }
</style>
