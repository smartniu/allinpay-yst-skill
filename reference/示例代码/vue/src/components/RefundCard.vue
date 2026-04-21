<template>
  <section class="feature">
    <header class="feature-head">
      <span class="step">03</span>
      <div>
        <h2>退款申请</h2>
        <p>针对已支付成功的订单发起原路退款。</p>
      </div>
    </header>

    <div class="grid">
      <div class="field span-2">
        <label>原通联订单流水号 (orgRespTraceNum)</label>
        <input type="text" v-model="form.orgRespTraceNum" placeholder="原订单 respTraceNum" />
      </div>
      <div class="field">
        <label>原订单金额（元）</label>
        <input type="number" v-model.number="form.orderAmount" min="0" />
      </div>
      <div class="field">
        <label>退款商户订单号</label>
        <div class="input-addon">
          <input type="text" v-model="reqTraceNum" readonly />
          <button type="button" class="addon-btn" @click="copy(reqTraceNum)">复制</button>
          <button type="button" class="addon-btn" @click="refresh">刷新</button>
        </div>
      </div>
    </div>

    <div class="actions">
      <button class="btn-primary" :disabled="loading" @click="submit">
        <span v-if="loading" class="spin" aria-hidden="true"></span>
        {{ loading ? '请求中...' : '发起退款' }}
      </button>
    </div>

    <ResultPanel
      :data="result"
      :tone="resultTone"
      :title="resultTitle"
      :rows="resultRows"
    />
  </section>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import ResultPanel from './ResultPanel.vue'
import { refundTestParams } from '../config/testParams.js'
import { generateTraceNum } from '../utils/traceNum.js'
import { paymentApi } from '../api/payment.js'

const props = defineProps({
  prefill: { type: Object, default: null }
})

const form = reactive({ ...refundTestParams.form })
const reqTraceNum = ref(generateTraceNum())
const loading = ref(false)
const result = ref(null)

watch(() => props.prefill, (val) => {
  if (!val) return
  if (val.respTraceNum) form.orgRespTraceNum = val.respTraceNum
  if (val.orderAmount !== undefined) form.orderAmount = val.orderAmount
})

const resultTone = computed(() => {
  if (!result.value) return 'info'
  return result.value.code === 0 ? 'success' : 'error'
})
const resultTitle = computed(() => {
  if (!result.value) return ''
  return result.value.code === 0 ? '退款业务已受理' : '退款调用失败'
})
const resultRows = computed(() => {
  const d = result.value
  if (!d) return []
  if (d.code !== 0 || !d.data) return [{ label: '错误信息', value: d.msg || '调用失败' }]
  const p = d.data
  return [
    { label: '响应码', value: `${p.respCode || '-'}  ${p.respMsg || ''}` },
    { label: '退款商户订单号', value: p.reqTraceNum },
    { label: '通联退款流水号', value: p.respTraceNum },
    { label: '退款金额', value: p.orderAmount },
    { label: '交易日期', value: p.transDate }
  ]
})

async function submit() {
  loading.value = true
  result.value = null
  try {
    const body = {
      ...refundTestParams.hidden,
      orgRespTraceNum: form.orgRespTraceNum,
      orderAmount: form.orderAmount,
      reqTraceNum: reqTraceNum.value
    }
    const data = await paymentApi.refund(body)
    result.value = data
  } catch (e) {
    result.value = { code: -1, msg: e.message }
  } finally {
    loading.value = false
    refresh()
  }
}

function refresh() {
  reqTraceNum.value = generateTraceNum()
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text) } catch {}
}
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
  background: linear-gradient(135deg, #d97706, #f59e0b);
  box-shadow: 0 6px 18px rgba(217, 119, 6, 0.28);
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
  border-color: #d97706;
  box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.12);
}
.field input[readonly] { background: #f8fafc; color: #475569; }

.input-addon { display: flex; gap: 8px; }
.input-addon input { flex: 1; }
.addon-btn {
  padding: 0 14px;
  border-radius: 8px;
  border: 1px solid #dfe3ea;
  background: #fff;
  color: #475569;
  font-size: 13px;
  cursor: pointer;
  transition: all .15s;
}
.addon-btn:hover { border-color: #d97706; color: #d97706; }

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
  background: linear-gradient(135deg, #d97706, #f59e0b);
  box-shadow: 0 6px 16px rgba(217, 119, 6, 0.28);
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

@media (max-width: 720px) {
  .feature { padding: 22px; }
  .grid { grid-template-columns: 1fr; }
  .span-2 { grid-column: span 1; }
}
</style>
