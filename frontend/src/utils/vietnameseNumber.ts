const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín']
const SCALES = ['', ' nghìn', ' triệu', ' tỷ', ' nghìn tỷ', ' triệu tỷ']

function readGroup(value: number, isLeading: boolean): string {
  const hundreds = Math.floor(value / 100)
  const tens = Math.floor((value % 100) / 10)
  const ones = value % 10
  const words: string[] = []
  if (hundreds > 0 || !isLeading) words.push(DIGITS[hundreds], 'trăm')
  if (tens === 0) {
    if (ones > 0) {
      if (words.length > 0) words.push('lẻ')
      words.push(DIGITS[ones])
    }
    return words.join(' ')
  }
  words.push(...(tens === 1 ? ['mười'] : [DIGITS[tens], 'mươi']))
  if (ones === 1 && tens > 1) words.push('mốt')
  else if (ones === 5) words.push('lăm')
  else if (ones > 0) words.push(DIGITS[ones])
  return words.join(' ')
}

export function numToVietnameseWords(amount: number): string {
  if (amount === 0) return 'Không đồng'
  const groups: number[] = []
  for (let rest = Math.round(amount); rest > 0; rest = Math.floor(rest / 1000)) groups.push(rest % 1000)
  const parts: string[] = []
  for (let i = groups.length - 1; i >= 0; i--) {
    if (groups[i] > 0) parts.push(readGroup(groups[i], i === groups.length - 1) + SCALES[i])
  }
  const text = parts.join(' ')
  return text.charAt(0).toUpperCase() + text.slice(1) + ' đồng'
}
