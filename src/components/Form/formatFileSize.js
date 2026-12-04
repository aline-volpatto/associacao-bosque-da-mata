const UNITS = ['bytes', 'KB', 'MB', 'GB'];

/** Tamanho legível em português do Brasil: 512 bytes, 1,5 KB, 2,3 MB. */
export function formatFileSize(bytes) {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const formatted = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: unit === 0 ? 0 : 1 }).format(value);
  return `${formatted} ${UNITS[unit]}`;
}
