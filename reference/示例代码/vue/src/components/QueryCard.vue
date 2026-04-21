<template>
  <section class="feature">
    <header class="feature-head">
      <span class="step">02</span>
      <div>
        <h2>订单查询</h2>
        <p>根据通联订单流水号查询订单当前状态，用于确认支付是否完成。</p>
      </div>
    </header>

    <div class="grid">
      <div class="field span-2">
        <label>通联订单流水号 (respTraceNum)</label>
        <input
          type="text"
          v-model="form.respTraceNum"
          placeholder="消费申请成功后返回的 respTraceNum"
        />
      </div>
    </div>

    <div class="actions">
      <button class="btn-primary" :disabled="loading" @click="submit">
        <span v-if="loading" class="spin" aria-hidden="true"></span>
        {{ loading ? '查询中...' : '查询订单' }}
      </button>
    </div>

    <div v-if="data" class="status-summary" :class="statusClass">
      <div class="status-left">
        <div class="status-label">订单状态</div>
        <StatusBadge :result="data.result" />
      </div>
      <div class="status-right">
        <div class="s-item"><span>订单金额</span><strong>{{ data.orderAmount ?? '-' }}</strong></div>
        <div class="s-item"><span>完成时间</span><strong>{{ data.finishTime || '-' }}</strong></div>
      </div>
    </div>

    <ResultPanel
      :data="raw"
      :tone="tone"
      :title="title"
      :rows="rows"
    />
  </section>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import ResultPanel from './ResultPanel.vue'
import StatusBadge from './StatusBadge.vue'
import { queryTestParams } from '../config/testParams.js'
import { paymentApi } from '../api/payment.js'

const props = defineProps({
  prefill: { type: Object, default: null }
})

const form = reactive({ ...queryTestParams.form })
const loading = ref(false)
const raw = ref(null)
const data = ref(null)

const tone = computed(() => {
  if (!raw.value) return 'info'
  if (raw.value.code !== 0) return 'error'
  return String(data.value?.result) === '2' ? 'error' : 'success'
})
const title = computed(() => {
  if (!raw.value) return ''
  return raw.value.code === 0 ? '查询成功' : '查询失败'
})
const rows = computed(() => {
  const r = raw.value
  if (!r) return []
  if (r.code !== 0 || !data.value) {
    return [{ label: '错误信息', value: r.msg || '查询失败' }]
  }
  const d = data.value
  return [
    { label: '响应码', value: `${d.respCode || '-'}` },
    { label: '商户订单号', value: d.reqTraceNum },
    { label: '通联流水号', value: d.respTraceNum },
    { label: '订单金额', value: d.orderAmount },
    { label: '交易码', value: d.transCode },
    { label: '完成时间', value: d.finishTime }
  ]
})

const statusClass = computed(() => {
  if (!data.value) return ''
  return `status-${tone.value}`
})

async function submit() {
  if (!form.respTraceNum) { return }
  loading.value = true
  raw.value = null
  data.value = null
  try {
    const body = {
      ...queryTestParams.hidden,
      respTraceNum: form.respTraceNum
    }
    const res = await paymentApi.queryStatus(body)
    raw.value = res
    if (res.code === 0) data.value = res.data
  } catch (e) {
    raw.value = { code: -1, msg: e.message }
  } finally {
    loading.value = false
  }
}

// 支付成功后父组件注入订单号
import { watch } from 'vue'
watch(() => props.prefill, (val) => {
  if (val && val.respTraceNum) form.respTraceNum = val.respTraceNum
})
</script>

<style scoped>
.feature {
  background: #fff;
  border-radius: 14px;
  padding: 28px 32px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.04);
  border: 1px solid #eef1f6;
}
.feature-head {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f1f3f7;
}
.step {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 15px;
  color: #fff;
  border-radius: 12px;
  background: linear-gradient(135deg, #16a34a, #22c55e);
  box-shadow: 0 6px 18px rgba(22, 163, 74, 0.28);
}
.feature-head h2 { font-size: 18px; font-weight: 600; color: #0f172a; margin: 2px 0 4px; }
.feature-head p { font-size: 13px; color: #6b7280; margin: 0; }

.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 24px; }
.span-2 { grid-column: span 2; }
.field label { display: block; margin-bottom: 6px; font-size: 13px; font-weight: 500; color: #475569; }
.field input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #dfe3ea;
  border-radius: 8px;
  font-size: 14px;
  color: #111827;
  transition: border-color .15s, box-shadow .15s;
}
.field input:focus {
  outline: none;
  border-color: #16a34a;
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.12);
}

.actions { margin-top: 24px; }
.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 22px;
  border-radius: 8px;
  border: none;
  font-size: 14px;
  font-weight: 500;
  color: #fff;
  cursor: pointer;
  background: linear-gradient(135deg, #16a34a, #22c55e);
  box-shadow: 0 6px 16px rgba(22, 163, 74, 0.28);
  transition: transform .15s, filter .15s;
}
.btn-primary:hover:not(:disabled) { filter: brightness(1.05); transform: translateY(-1px); }
.btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }

.spin {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255,255,255,0.45);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.status-summary {
  margin-top: 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 22px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px solid #e6eaf0;
}
.status-summary.status-success { background: #f2faf5; border-color: #cbead4; }
.status-summary.status-error { background: #fdf4f4; border-color: #f4c9c9; }
.status-left { display: flex; flex-direction: column; gap: 6px; }
.status-label { font-size: 12px; color: #64748b; }
.status-right { display: flex; gap: 28px; }
.s-item { display: flex; flex-direction: column; align-items: flex-end; }
.s-item span { font-size: 12px; color: #64748b; }
.s-item strong { font-size: 15px; color: #0f172a; margin-top: 4px; }

@media (max-width: 720px) {
  .feature { padding: 22px; }
  .grid { grid-template-columns: 1fr; }
  .span-2 { grid-column: span 1; }
  .status-summary { flex-direction: column; align-items: flex-start; gap: 14px; }
  .status-right { width: 100%; justify-content: space-between; gap: 12px; }
}
</style>
