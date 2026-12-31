export function downloadTextFallback(
  text: string,
  filenameBase: string,
  format: 'md' | 'txt' = 'md',
): void {
  const normalized = text.trim();
  if (!normalized) return;

  const mime = format === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8';
  const blob = new Blob([normalized], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filenameBase}.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
