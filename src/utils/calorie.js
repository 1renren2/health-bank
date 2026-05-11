export function calcCaloriesFromPreset(caloriesPerMin, durationMin) {
  return Math.round(caloriesPerMin * durationMin)
}

export function calcBarcodeCalories(caloriesPer100g, weightGrams) {
  return Math.round(caloriesPer100g * weightGrams / 100)
}

export function calcSleepDuration(bedTime, wakeTime) {
  const parse = (t) => { const [h, m] = t.split(':').map(Number); return h + m / 60 }
  let d = parse(wakeTime) - parse(bedTime)
  if (d < 0) d += 24
  return Math.round(d * 10) / 10
}
