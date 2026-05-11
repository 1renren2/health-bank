const db = wx.cloud.database()

export async function fetchRecord(date) {
  const { data } = await db.collection('sleep_records').where({ date }).limit(1).get()
  return data?.[0] || null
}

export async function addRecord(record) {
  await db.collection('sleep_records').add({ data: { ...record, createdAt: new Date() } })
}
