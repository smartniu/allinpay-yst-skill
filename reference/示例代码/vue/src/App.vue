<template>
  <div class="page">
    <header class="hero">
      <div class="hero-inner">
        <div class="brand">
          <div class="brand-mark">
            <svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="7" width="26" height="18" rx="3" />
              <path d="M3 13h26" />
              <path d="M8 19h6" />
            </svg>
          </div>
          <div class="brand-text">
            <h1>云商通 2.0 · 综合支付版</h1>
            <p>对外接口运行演示</p>
          </div>
        </div>
        <nav class="tabs">
          <a href="#pay" :class="{ active: active === 'pay' }" @click.prevent="go('pay')">消费申请</a>
          <a href="#query" :class="{ active: active === 'query' }" @click.prevent="go('query')">订单查询</a>
          <a href="#refund" :class="{ active: active === 'refund' }" @click.prevent="go('refund')">退款申请</a>
        </nav>
      </div>
    </header>

    <main class="content">
      <div id="pay" class="anchor"></div>
      <PayCard @paid="onPaid" />

      <div id="query" class="anchor"></div>
      <QueryCard :prefill="queryPrefill" />

      <div id="refund" class="anchor"></div>
      <RefundCard :prefill="refundPrefill" />
    </main>

    <footer class="footer">
      <span>© {{ year }} 运行演示 · 仅用于展示通联云商通 2.0 对外接口调用流程</span>
    </footer>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import PayCard from './components/PayCard.vue'
import QueryCard from './components/QueryCard.vue'
import RefundCard from './components/RefundCard.vue'

const active = ref('pay')
const queryPrefill = ref(null)
const refundPrefill = ref(null)
const year = new Date().getFullYear()

function onPaid(payload) {
  queryPrefill.value = { respTraceNum: payload.respTraceNum }
  refundPrefill.value = {
    respTraceNum: payload.respTraceNum,
    orderAmount: payload.orderAmount
  }
}

function go(id) {
  active.value = id
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

let observer
onMounted(() => {
  const sections = ['pay', 'query', 'refund']
    .map(id => document.getElementById(id))
    .filter(Boolean)
  observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter(e => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
    if (visible) active.value = visible.target.id
  }, { rootMargin: '-40% 0px -55% 0px', threshold: [0, 0.2, 0.6] })
  sections.forEach(s => observer.observe(s))
})
onBeforeUnmount(() => observer && observer.disconnect())
</script>

<style>
* { box-sizing: border-box; }
html, body, #app { margin: 0; padding: 0; }
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
               'Hiragino Sans GB', 'Microsoft YaHei', Roboto, sans-serif;
  background: #f4f6fb;
  color: #0f172a;
  -webkit-font-smoothing: antialiased;
}
.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.hero {
  background: linear-gradient(135deg, #0b2557 0%, #1e40af 55%, #2563eb 100%);
  color: #fff;
  position: sticky;
  top: 0;
  z-index: 10;
  box-shadow: 0 1px 0 rgba(255,255,255,0.08), 0 6px 18px rgba(10, 22, 60, 0.15);
}
.hero-inner {
  max-width: 980px;
  margin: 0 auto;
  padding: 18px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}
.brand { display: flex; align-items: center; gap: 14px; }
.brand-mark {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: rgba(255,255,255,0.12);
  border: 1px solid rgba(255,255,255,0.18);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}
.brand-text h1 { font-size: 18px; font-weight: 600; margin: 0; letter-spacing: 0.2px; }
.brand-text p { margin: 2px 0 0; font-size: 12px; opacity: 0.75; letter-spacing: 1px; }

.tabs {
  display: flex;
  gap: 4px;
  background: rgba(255,255,255,0.08);
  padding: 4px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.12);
}
.tabs a {
  padding: 7px 18px;
  font-size: 13px;
  color: rgba(255,255,255,0.82);
  text-decoration: none;
  border-radius: 999px;
  transition: all .15s;
}
.tabs a:hover { color: #fff; }
.tabs a.active {
  background: #fff;
  color: #1e3a8a;
  font-weight: 600;
  box-shadow: 0 3px 10px rgba(0,0,0,0.12);
}

.content {
  max-width: 980px;
  width: 100%;
  margin: 0 auto;
  padding: 36px 24px 48px;
  display: flex;
  flex-direction: column;
  gap: 28px;
  flex: 1;
}
.anchor {
  height: 0;
  scroll-margin-top: 96px;
}

.footer {
  padding: 28px 24px 32px;
  text-align: center;
  font-size: 12px;
  color: #94a3b8;
}

@media (max-width: 720px) {
  .hero-inner { flex-direction: column; align-items: flex-start; gap: 14px; }
  .tabs { width: 100%; justify-content: space-between; }
  .tabs a { flex: 1; text-align: center; padding: 7px 8px; }
  .content { padding: 24px 16px 36px; }
}
</style>
