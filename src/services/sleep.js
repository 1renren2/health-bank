import { supabase } from '@/utils/supabase'

export async function fetchRecord(userId, date) {
  const { data } = await supabase.from('sleep_records').select('*').eq('user_id', userId).eq('date', date).limit(1)
  return data?.[0] || null
}

export async function addRecord(record) {
  const { error } = await supabase.from('sleep_records').insert(record)
  if (error) throw error
}
