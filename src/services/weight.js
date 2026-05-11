import { supabase } from '@/utils/supabase'

export async function fetchLatest(userId) {
  const { data } = await supabase.from('weight_records').select('*').eq('user_id', userId).order('date', { ascending: false }).limit(1)
  return data?.[0]?.weight || null
}

export async function fetchAll(userId) {
  const { data } = await supabase.from('weight_records').select('*').eq('user_id', userId).order('date', { ascending: true })
  return data || []
}

export async function addRecord(record) {
  const { error } = await supabase.from('weight_records').insert(record)
  if (error) throw error
}
