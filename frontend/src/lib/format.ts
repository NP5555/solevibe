export function formatPkr(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function discountPercent(price: number, compareAt?: number | null): number {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export function renderPolicyMarkdown(md: string): string {
  const escaped = md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return escaped
    .split('\n')
    .map((line) => {
      const formatted = line
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-stone-200/80 text-xs font-mono">$1</code>');
      if (formatted.startsWith('### ')) {
        return `<h3 class="text-lg font-semibold text-stone-900 mt-6 mb-2">${formatted.slice(4)}</h3>`;
      }
      if (formatted.startsWith('## ')) {
        return `<h2 class="text-2xl font-serif font-semibold text-stone-900 mt-8 mb-3">${formatted.slice(3)}</h2>`;
      }
      if (formatted.startsWith('- ')) {
        return `<li class="ml-5 list-disc text-stone-700 leading-relaxed">${formatted.slice(2)}</li>`;
      }
      if (/^\d+\.\s/.test(formatted)) {
        return `<li class="ml-5 list-decimal text-stone-700 leading-relaxed">${formatted.replace(/^\d+\.\s/, '')}</li>`;
      }
      if (formatted.trim() === '') return '<div class="h-2"></div>';
      return `<p class="text-stone-700 leading-relaxed">${formatted}</p>`;
    })
    .join('\n');
}
