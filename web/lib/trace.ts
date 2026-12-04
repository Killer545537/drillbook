import { type Attributes, type Span, SpanStatusCode, trace } from "@opentelemetry/api";

const tracer = trace.getTracer("drillbook");

/** Runs fn inside a span, a child of whatever span is active; a no-op when no tracer is registered (just seed).
 * Attributes are ids and counts only: never emails, names, answers, search text or tokens. */
export function traced<T>(name: string, attributes: Attributes, fn: (span: Span) => Promise<T>) {
  return tracer.startActiveSpan(name, { attributes }, async (span) => {
    try {
      return await fn(span);
    } catch (error) {
      // Only the error's class: a failed query's message carries its parameters, which include answers.
      span.setAttribute("error.type", error instanceof Error ? error.name : typeof error);
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw error;
    } finally {
      span.end();
    }
  });
}

/** Cuts the query strings off a finished span's URLs, in place. Next puts the whole URL on its request spans, and
 * ours carry mock answers, search text and OAuth codes. */
export function dropQueries(attributes: Attributes) {
  for (const key of ["http.target", "http.url"]) {
    const url = attributes[key];
    if (typeof url === "string") attributes[key] = url.split("?", 1).join("");
  }
}
