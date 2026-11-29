function splitSentences(text = "") {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);
}

function shorten(sentence, maxLen = 115) {
  const clean = sentence.replace(/[.!?]+$/, "");
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen).trim()}...`;
}

export async function generateThreeBulletSummary({ title = "", text = "" }) {
  const cleanTitle = String(title).trim();
  const cleanText = String(text).trim();

  if (!cleanTitle && !cleanText) {
    throw new Error("Article title or text is required for summarization.");
  }

  // Simulated async AI processing delay
  await new Promise((resolve) => setTimeout(resolve, 250));

  const sentences = splitSentences(cleanText);
  const b1 = shorten(cleanTitle || sentences[0] || "Key story highlight");
  const b2 = shorten(
    sentences[0] || "Core context and primary impact outlined in the report."
  );
  const b3 = shorten(
    sentences[1] ||
      sentences[sentences.length - 1] ||
      "Follow-up developments and practical takeaways for readers."
  );

  return [b1, b2, b3];
}