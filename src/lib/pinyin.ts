const MARKS: Record<string, string[]> = {
  a: ['ā', 'á', 'ǎ', 'à'], e: ['ē', 'é', 'ě', 'è'], i: ['ī', 'í', 'ǐ', 'ì'], o: ['ō', 'ó', 'ǒ', 'ò'], u: ['ū', 'ú', 'ǔ', 'ù'], ü: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
};
/** "ni3 hao3" -> "nǐ hǎo". Tone 5 / none leaves the syllable unmarked. */
export function numericToMarks(input: string): string {
  return input.split(/(\s+)/).map((syl) => {
    const m = syl.match(/^([a-zA-ZüÜv:]+?)([1-5])$/);
    if (!m) return syl;
    const base = m[1]!.replace(/v|u:/g, 'ü'); const tone = Number(m[2]);
    if (tone === 5) return base;
    const lower = base.toLowerCase();
    let idx = lower.search(/[aeo]/);
    if (lower.includes('ou')) idx = lower.indexOf('o');
    if (idx < 0) idx = Math.max(lower.lastIndexOf('i'), lower.lastIndexOf('u'), lower.lastIndexOf('ü'));
    if (idx < 0) return base;
    const ch = lower[idx]!;
    const repl = MARKS[ch]?.[tone - 1];
    return repl ? base.slice(0, idx) + repl + base.slice(idx + 1) : base;
  }).join('');
}
/** Remove tone marks and numbers: "nǐ hǎo" -> "ni hao" (for search). */
export function plainPinyin(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ü/g, 'u').replace(/[1-5]/g, '').toLowerCase().trim();
}
export const hasHanzi = (s: string) => /[\u3400-\u9fff]/.test(s);
