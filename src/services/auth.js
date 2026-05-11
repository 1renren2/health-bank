import { supabase } from '@/utils/supabase'

export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  return data.user
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data.user
}

export async function signOut() {
  await supabase.auth.signOut()
}

export async function createProfile(userId) {
  const { error } = await supabase.from('users').insert({ id: userId })
  if (error) throw error
}

export async function fetchProfile(userId) {
  const { data } = await supabase.from('users').select('*').eq('id', userId).single()
  return data
}

export async function updateProfile(userId, updates) {
  const { error } = await supabase.from('users').update(updates).eq('id', userId)
  if (error) throw error
}
