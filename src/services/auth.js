function getDb() { return wx.cloud.database() }

function getUserId() {
  let id = wx.getStorageSync('user_id')
  if (!id) {
    id = 'u' + Date.now() + Math.random().toString(36).slice(2, 9)
    wx.setStorageSync('user_id', id)
  }
  return id
}

export async function ensureUser() {
  const db = getDb()
  const { data } = await db.collection('users').limit(1).get()
  if (data.length > 0) return data[0]

  const newUser = { target_calories: 2000, created_at: new Date() }
  const res = await db.collection('users').add({ data: newUser })
  return { _id: res._id, ...newUser }
}

export async function getProfile() {
  const db = getDb()
  const { data } = await db.collection('users').limit(1).get()
  return data[0] || null
}

export async function updateProfile(updates) {
  const db = getDb()
  const profile = await getProfile()
  if (profile) {
    await db.collection('users').doc(profile._id).update({ data: updates })
  }
}
