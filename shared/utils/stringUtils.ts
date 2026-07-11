export function getInitial(name: string): string {
  return name.charAt(0);
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function formatNumber(num: number | string): string {
  const n = typeof num === 'string' ? parseInt(num, 10) : num;
  if (n >= 10000000) {
    return (n / 10000000).toFixed(1) + '千万';
  }
  if (n >= 10000) {
    return (n / 10000).toFixed(1) + '万';
  }
  return n.toLocaleString();
}