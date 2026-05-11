export function getToday() {
  return new Date().toISOString().split('T')[0]
}

export function formatDisplayDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${d.getMonth() + 1}月${d.getDate()}日 ${weekdays[d.getDay()]}`
}

export function getGreeting() {
  const h = new Date().getHours()
  return h < 12 ? '早上好' : h < 18 ? '下午好' : '晚上好'
}

export function getDateRange(type) {
  const end = new Date()
  const start = new Date()
  if (type === 'week') start.setDate(end.getDate() - 6)
  else start.setDate(end.getDate() - 29)
  return { start: start.toISOString().split('T')[0], end: end.toISOString().split('T')[0] }
}
