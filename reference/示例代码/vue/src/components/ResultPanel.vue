<template>
  <div v-if="shown" class="panel" :class="`panel-${tone}`">
    <div class="panel-head">
      <div class="panel-title">
        <span class="panel-icon" :class="`icon-${tone}`" aria-hidden="true">
          <svg v-if="tone === 'success'" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          <svg v-else-if="tone === 'error'" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          <svg v-else viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </span>
        <span>{{ title }}</span>
      </div>
      <button class="raw-toggle" type="button" @click="expanded = !expanded">
        {{ expanded ? '收起原始响应' : '查看原始响应' }}
      </button>
    </div>

    <dl v-if="rows.length" class="kv">
      <template v-for="row in rows" :key="row.label">
        <dt>{{ row.label }}</dt>
        <dd>
          <slot :name="row.slot" v-if="row.slot" :row="row" />
          <template v-else>{{ row.value }}</template>
        </dd>
      </template>
    </dl>

    <pre v-if="expanded" class="raw">{{ prettyJson }}</pre>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  data: { type: Object, default: null },
  tone: { type: String, default: 'success' }, // success | error | info
  title: { type: String, default: '响应结果' },
  rows: { type: Array, default: () => [] }
})

const expanded = ref(false)
const shown = computed(() => props.data !== null && props.data !== undefined)
const prettyJson = computed(() => {
  try { return JSON.stringify(props.data, null, 2) } catch { return String(props.data) }
})
</script>

<style scoped>
.panel {
  margin-top: 18px;
  border-radius: 10px;
  padding: 16px 18px;
  border: 1px solid transparent;
  background: #fff;
}
.panel-success { background: #f2faf5; border-color: #cbead4; }
.panel-error   { background: #fdf4f4; border-color: #f4c9c9; }
.panel-info    { background: #f3f7fc; border-color: #cddbef; }

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.panel-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}
.panel-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  color: #fff;
}
.icon-success { background: #16a34a; }
.icon-error   { background: #dc2626; }
.icon-info    { background: #2563eb; }

.raw-toggle {
  background: none;
  border: none;
  color: #2563eb;
  font-size: 13px;
  cursor: pointer;
  padding: 2px 4px;
}
.raw-toggle:hover { text-decoration: underline; }

.kv {
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 8px 18px;
  margin: 0;
  font-size: 13px;
}
.kv dt { color: #6b7280; }
.kv dd {
  margin: 0;
  color: #111827;
  word-break: break-all;
  font-family: 'SF Mono', Menlo, Consolas, monospace;
}

.raw {
  margin-top: 12px;
  background: #0f172a;
  color: #e2e8f0;
  padding: 12px 14px;
  border-radius: 8px;
  font-size: 12px;
  line-height: 1.55;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
