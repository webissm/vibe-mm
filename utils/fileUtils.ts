export function extractKeywords(content: string): [string, string] {
  const match = content.match(/\[핵심 키워드\]\s*\n([^\n]+)/);
  if (match) {
    const keywords = match[1].split(',').map((k) => k.trim().replace(/[\s\W]+/g, ''));
    const k1 = keywords[0] || '정리';
    const k2 = keywords[1] || '수업';
    return [k1, k2];
  }
  return ['정리', '수업'];
}

export function removeKeywordsSection(content: string): string {
  return content.replace(/\n*\[핵심 키워드\]\s*\n[^\n]+\n?/, '').trim();
}

export function downloadTxt(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
