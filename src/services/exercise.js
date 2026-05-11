const db = wx.cloud.database()

export async function fetchRecords(date) {
  const { data } = await db.collection('exercise_records').where({ date }).orderBy('createdAt', 'desc').get()
  return data || []
}

export async function addRecord(record) {
  await db.collection('exercise_records').add({ data: { ...record, createdAt: new Date() } })
}

export async function deleteRecord(id) {
  await db.collection('exercise_records').doc(id).remove()
}
