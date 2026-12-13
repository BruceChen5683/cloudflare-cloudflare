import { createReview, reviewText } from "./incident-core.js";

self.onmessage = async ({ data: { file, text, source, at } }) => {
  if (!file) {
    postMessage(reviewText(text, source, at));
    return;
  }
  const size = file.size,
    review = createReview(source, at, size);
  let bytes = 0,
    tail = "";
  const progress = (stage) =>
    postMessage({ stage, bytes, size, count: review.count() });
  try {
    progress("read");
    const decoder = new TextDecoder("utf-8", { fatal: true });
    for (let i = 0; i < size; i += 131072) {
      const buf = await file.slice(i, i + 131072).arrayBuffer();
      bytes += buf.byteLength;
      const lines = (tail + decoder.decode(buf, { stream: true })).split("\n");
      tail = lines.pop();
      lines.forEach(review.parse);
      progress("validate");
    }
    review.parse(tail + decoder.decode());
    progress("aggregate");
    postMessage({ result: review.finish() });
  } catch (e) {
    postMessage(review.failure(e));
  }
};
