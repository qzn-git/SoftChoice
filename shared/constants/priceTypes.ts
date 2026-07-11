export const PRICE_TYPES = [
  { value: '', label: '全部价格' },
  { value: '免费', label: '免费' },
  { value: '订阅', label: '订阅' },
  { value: '买断', label: '买断' },
  { value: '免费增值', label: '免费增值' },
];

export const PRICE_COLORS: Record<string, { bg: string; text: string }> = {
  免费: { bg: 'bg-green-50', text: 'text-green-600' },
  买断: { bg: 'bg-blue-50', text: 'text-blue-600' },
  订阅: { bg: 'bg-purple-50', text: 'text-purple-600' },
  免费增值: { bg: 'bg-amber-50', text: 'text-amber-600' },
};