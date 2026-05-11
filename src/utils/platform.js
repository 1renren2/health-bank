export function isH5() {
  return typeof window !== 'undefined'
}

export function isMiniProgram() {
  return typeof wx !== 'undefined'
}
