import { supabase } from '@/utils/supabase'

export async function fetchRecords(userId, date) {
  const { data } = await supabase.from('exercise_records').select('*').eq('user_id', userId).eq('date', date).order('created_at', { ascending: false })
  return data || []
}

export async function addRecord(record) {
  const { error } = await supabase.from('exercise_records').insert(record)
  if (error) throw error
}

export async function deleteRecord(id) {
  const { error } = await supabase.from('exercise_records').delete().eq('id', id)
  if (error) throw error
}
