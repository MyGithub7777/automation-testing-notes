// Keep the user's editorial removals when the original capture is reimported.
export function removeRequestedPassages(html) {
  const passages = [
    /<h2\b[^>]*id="ai-heading-2"[^>]*>Topic 1 – Generative AI \(GenAI\)<\/h2>[\s\S]*?<div\b[^>]*class="ai-28"><\/div>/,
    /<p\b[^>]*class="ai-2393">[\s\S]*?<\/p><p\b[^>]*class="ai-2395">[\s\S]*?<\/p>/,
  ];
  for (const passage of passages) {
    if (!passage.test(html)) throw new Error('Expected GenAI editorial passage was not found');
    html = html.replace(passage, '');
  }
  return html;
}
