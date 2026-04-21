async function postJson(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
  }
  return res.json()
}

export const paymentApi = {
  pay: (body) => postJson('/api/payment/pay', body),
  queryStatus: (body) => postJson('/api/payment/query/status', body),
  refund: (body) => postJson('/api/payment/refund', body)
}
