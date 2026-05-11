const db = wx.cloud.database()

export async function login() {
  const { result } = await wx.cloud.callFunction({ name: 'login' })
  return result.openid
}

export async function getProfile() {
  const { data } = await db.collection('users').where({}).get()
  return data[0] || null
}

export async function updateProfile(updates) {
  const profile = await getProfile()
  if (profile) {
    await db.collection('users').doc(profile._id).update({ data: updates })
  }
}

export async function ensureUser() {
  const profile = await getProfile()
  if (!profile) {
    await db.collection('users').add({ data: { target_calories: 2000, created_at: new Date() } })
    return await getProfile()
  }
  return profile
}
