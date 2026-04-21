// 生成 40 位系统订单号：17 位时间戳 + 23 位随机字符
export function generateTraceNum() {
  const now = new Date()
  const pad = (n, w) => String(n).padStart(w, '0')
  const ts =
    now.getFullYear() +
    pad(now.getMonth() + 1, 2) +
    pad(now.getDate(), 2) +
    pad(now.getHours(), 2) +
    pad(now.getMinutes(), 2) +
    pad(now.getSeconds(), 2) +
    pad(now.getMilliseconds(), 3)
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let random = ''
  for (let i = 0; i < 23; i++) {
    random += chars[Math.floor(Math.random() * chars.length)]
  }
  return ts + random
}
