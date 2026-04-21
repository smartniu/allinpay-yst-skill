<template>
  <section class="feature">
    <header class="feature-head">
      <span class="step">01</span>
      <div>
        <h2>消费申请</h2>
        <p>调起 H5 收银台，客户通过微信 / 支付宝扫码完成支付。</p>
      </div>
    </header>

    <div class="grid">
      <div class="field">
        <label>商品名称</label>
        <input type="text" v-model="form.goodsName" />
      </div>
      <div class="field">
        <label>订单金额（元）</label>
        <input type="number" v-model.number="form.orderAmount" min="0" />
      </div>
      <div class="field">
        <label>支付金额（元）</label>
        <input type="number" v-model.number="form.payAmount" min="0" />
      </div>
      <div class="field">
        <label>异步通知地址</label>
        <input type="text" v-model="form.respUrl" />
      </div>
      <div class="field span-2">
        <label>商户订单号</label>
        <div class="input-addon">
          <input type="text" v-model="reqTraceNum" readonly />
          <button type="button" class="addon-btn" @click="copy(reqTraceNum)" title="复制">复制</button>
          <button type="button" class="addon-btn" @click="refresh" title="刷新">刷新</button>
        </div>
      </div>
    </div>

    <div class="actions">
      <button class="btn-primary" :disabled="loading" @click="submit">
        <span v-if="loading" class="spin" aria-hidden="true"></span>
        {{ loading ? '请求中...' : '发起支付' }}
      </button>
    </div>

    <ResultPanel
      :data="result"
      :tone="resultTone"
      :title="resultTitle"
      :rows="resultRows"
    />

    <div v-if="payUrl" class="pay-target">
      <div class="pay-target-text">
        <h4>请使用微信 / 支付宝扫码完成支付</h4>
        <p>扫码后在客户端内完成收银台操作；支付完成后可在下方「订单查询」中确认状态。</p>
        <a class="pay-link" :href="payUrl" target="_blank" rel="noopener">在新窗口打开收银台</a>
      </div>
      <div class="qr">
        <QrcodeVue :value="payUrl" :size="170" level="M" />
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import QrcodeVue from 'qrcode.vue'
import ResultPanel from './ResultPanel.vue'
import { payTestParams } from '../config/testParams.js'
import { generateTraceNum } from '../utils/traceNum.js'
import { paymentApi } from '../api/payment.js'

const emit = defineEmits(['paid'])

const form = reactive({ ...payTestParams.form })
const reqTraceNum = ref(generateTraceNum())
const loading = ref(false)
const result = ref(null)
const payUrl = ref(null)

const resultTone = computed(() => {
  if (!result.value) return 'info'
  return result.value.code === 0 ? 'success' : 'error'
})
const resultTitle = computed(() => {
  if (!result.value) return ''
  return result.value.code === 0 ? '业务已受理' : '调用失败'
})
const resultRows = computed(() => {
  const d = result.value
  if (!d) return []
  if (d.code !== 0 || !d.data) {
    return [{ label: '错误信息', value: d.msg || '调用失败' }]
  }
  const p = d.data
  return [
    { label: '响应码', value: `${p.respCode || '-'}  ${p.respMsg || ''}` },
    { label: '商户订单号', value: p.reqTraceNum },
    { label: '通联流水号', value: p.respTraceNum },
    { label: '订单金额', value: p.orderAmount },
    { label: '支付金额', value: p.payAmount },
    { label: '交易日期', value: p.transDate }
  ]
})

async function submit() {
  loading.value = true
  result.value = null
  payUrl.value = null
  try {
    const body = {
      ...payTestParams.hidden,
      ...form,
      reqTraceNum: reqTraceNum.value
    }
    const data = await paymentApi.pay(body)
    result.value = data
    if (data.code === 0 && data.data && data.data.chnlFrontParamInfo) {
      const info = typeof data.data.chnlFrontParamInfo === 'string'
        ? JSON.parse(data.data.chnlFrontParamInfo)
        : data.data.chnlFrontParamInfo
      payUrl.value = info.chnlPayInfo
      emit('paid', {
        respTraceNum: data.data.respTraceNum,
        reqTraceNum: data.data.reqTraceNum,
        orderAmount: data.data.orderAmount
      })
    }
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
  background: linear-gradient(135deg, #1e6feb, #4f8fff);
  box-shadow: 0 6px 18px rgba(30, 111, 235, 0.28);
}
.feature-head h2 {
  font-size: 18px;
  font-weight: 600;
  color: #0f172a;
  margin: 2px 0 4px;
}
.feature-head p {
  font-size: 13px;
  color: #6b7280;
  margin: 0;
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 24px;
}
.span-2 { grid-column: span 2; }

.field label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #475569;
}
.field input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #dfe3ea;
  border-radius: 8px;
  font-size: 14px;
  color: #111827;
  background: #fff;
  transition: border-color .15s, box-shadow .15s;
}
.field input:focus {
  outline: none;
  border-color: #1e6feb;
  box-shadow: 0 0 0 3px rgba(30, 111, 235, 0.12);
}
.field input[readonly] { background: #f8fafc; color: #475569; }

.input-addon {
  display: flex;
  gap: 8px;
}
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
.addon-btn:hover { border-color: #1e6feb; color: #1e6feb; }

.actions { margin-top: 24px; display: flex; gap: 12px; }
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
  background: linear-gradient(135deg, #1e6feb, #4f8fff);
  box-shadow: 0 6px 16px rgba(30, 111, 235, 0.28);
  transition: transform .15s, box-shadow .15s, filter .15s;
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

.pay-target {
  margin-top: 22px;
  display: flex;
  gap: 24px;
  align-items: center;
  padding: 22px;
  border-radius: 12px;
  background: linear-gradient(135deg, #eff5ff, #f7faff);
  border: 1px dashed #bcd1f7;
}
.pay-target-text { flex: 1; }
.pay-target h4 { font-size: 15px; color: #1e3a8a; margin: 0 0 6px; }
.pay-target p { font-size: 13px; color: #475569; margin: 0 0 10px; line-height: 1.6; }
.pay-link {
  display: inline-block;
  font-size: 13px;
  color: #1e6feb;
  text-decoration: none;
  font-weight: 500;
}
.pay-link:hover { text-decoration: underline; }
.qr {
  padding: 12px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.08);
}

@media (max-width: 720px) {
  .feature { padding: 22px; }
  .grid { grid-template-columns: 1fr; }
  .span-2 { grid-column: span 1; }
  .pay-target { flex-direction: column; text-align: center; }
}
</style>
