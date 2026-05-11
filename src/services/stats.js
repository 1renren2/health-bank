import { supabase } from '@/utils/supabase'

export async function fetchDietByRange(userId, startDate, endDate) {
  const { data } = await supabase.from('diet_records').select('date, calories').eq('user_id', userId).gte('date', startDate).lte('date', endDate)
  return data || []
}

export async function fetchExerciseByRange(userId, startDate, endDate) {
  const { data } = await supabase.from('exercise_records').select('date, calories').eq('user_id', userId).gte('date', startDate).lte('date', endDate)
  return data || []
}

export async function fetchSleepByRange(userId, startDate, endDate) {
  const { data } = await supabase.from('sleep_records').select('date, duration').eq('user_id', userId).gte('date', startDate).lte('date', endDate)
  return data || []
}

export async function fetchRecordDates(userId, startDate, endDate) {
  const [d, ex, sl] = await Promise.all([
    supabase.from('diet_records').select('date').eq('user_id', userId).gte('date', startDate).lte('date', endDate),
    supabase.from('exercise_records').select('date').eq('user_id', userId).gte('date', startDate).lte('date', endDate),
    supabase.from('sleep_records').select('date').eq('user_id', userId).gte('date', startDate).lte('date', endDate)
  ])
  return new Set([
    ...(d.data || []).map(r => r.date),
    ...(ex.data || []).map(r => r.date),
    ...(sl.data || []).map(r => r.date)
  ])
}
