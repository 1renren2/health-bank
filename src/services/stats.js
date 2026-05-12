function getDb() { return wx.cloud.database() }
function getCmd() { return getDb().command }

export async function fetchDietByRange(startDate, endDate) {
  const db = getDb()
  const _ = getCmd()
  const { data } = await db.collection('diet_records').where({ date: _.gte(startDate).and(_.lte(endDate)) }).get()
  return data || []
}

export async function fetchExerciseByRange(startDate, endDate) {
  const db = getDb()
  const _ = getCmd()
  const { data } = await db.collection('exercise_records').where({ date: _.gte(startDate).and(_.lte(endDate)) }).get()
  return data || []
}

export async function fetchSleepByRange(startDate, endDate) {
  const db = getDb()
  const _ = getCmd()
  const { data } = await db.collection('sleep_records').where({ date: _.gte(startDate).and(_.lte(endDate)) }).get()
  return data || []
}

export async function fetchRecordDates(startDate, endDate) {
  const [d, ex, sl] = await Promise.all([
    fetchDietByRange(startDate, endDate),
    fetchExerciseByRange(startDate, endDate),
    fetchSleepByRange(startDate, endDate)
  ])
  return new Set([
    ...d.map(r => r.date),
    ...ex.map(r => r.date),
    ...sl.map(r => r.date)
  ])
}
