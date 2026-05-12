function getDb() { return wx.cloud.database() }

export async function fetchRecord(date) {
  const db = getDb()
  const { data } = await db.collection('sleep_records').where({ date }).limit(1).get()
  return data?.[0] || null
}

export async function addRecord(record) {
  const db = getDb()
  await db.collection('sleep_records').add({ data: { ...record, createdAt: new Date() } })
}
