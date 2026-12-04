import { registerOTel, type SpanProcessorOrName } from "@vercel/otel";

import { dropQueries } from "./lib/trace.ts";

const withoutQueries: SpanProcessorOrName = {
  onStart() {
    // Nothing to do until a span has all its attributes.
  },
  onEnd(span) {
    dropQueries(span.attributes);
  },
  forceFlush: () => Promise.resolve(),
  shutdown: () => Promise.resolve(),
};

// Next calls this once per server instance. Where spans go is set by the standard OTEL_EXPORTER_OTLP_* variables,
// which the library reads itself (see .env.example); "auto" is its exporter for them, defaulting to localhost:4318.
export function register() {
  registerOTel({ serviceName: "drillbook", spanProcessors: [withoutQueries, "auto"] });
}
