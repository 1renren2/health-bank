function getDb() { return wx.cloud.database() }

export async function fetchLatest() {
  const db = getDb()
  const { data } = await db.collection('weight_records').orderBy('date', 'desc').limit(1).get()
  return data?.[0]?.weight || null
}

export async function fetchAll() {
  const db = getDb()
  const { data } = await db.collection('weight_records').orderBy('date', 'asc').get()
  return data || []
}

export async function addRecord(record) {
  const db = getDb()
  await db.collection('weight_records').add({ data: { ...record, createdAt: new Date() } })
}
