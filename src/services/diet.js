function getDb() { return wx.cloud.database() }

export async function fetchRecords(date) {
  const db = getDb()
  const { data } = await db.collection('diet_records').where({ date }).orderBy('createdAt', 'desc').get()
  return data || []
}

export async function addRecord(record) {
  const db = getDb()
  await db.collection('diet_records').add({ data: { ...record, createdAt: new Date() } })
}

export async function deleteRecord(id) {
  const db = getDb()
  await db.collection('diet_records').doc(id).remove()
}
