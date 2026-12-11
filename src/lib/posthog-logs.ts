import "server-only";
import { SeverityNumber, type AnyValueMap, type Logger } from "@opentelemetry/api-logs";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { after } from "next/server";

// A dedicated logger for PostHog Logs. It is NOT registered as the global OpenTelemetry logger
// provider, so only lines emitted through `logToPostHog` leave the app; the app's other logs are untouched.

let provider: LoggerProvider | null | undefined;
let logger: Logger | null = null;

function init() {
  if (provider !== undefined) return;
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
  if (!token || !host) {
    provider = null;
    if (process.env.NODE_ENV !== "production") {
      const missing = !token ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN" : "NEXT_PUBLIC_POSTHOG_HOST";
      console.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
      );
    }
    return;
  }
  provider = new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "frankie" }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: `${host.replace(/\/$/, "")}/i/v1/logs`,
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        }),
      }),
    ],
  });
  // Take the logger from the provider we built, not the global `logs` API.
  logger = provider.getLogger("frankie-server");
}

/**
 * Emits one log line to PostHog Logs and schedules a flush after the response is sent.
 * Never throws and never blocks the caller. Do not pass secrets, request bodies or personal data in `attributes`.
 */
export function logToPostHog(
  body: string,
  attributes: AnyValueMap = {},
  severity: "info" | "warn" | "error" = "info",
) {
  try {
    init();
    if (!provider || !logger) return;
    logger.emit({
      body,
      severityNumber:
        severity === "error" ? SeverityNumber.ERROR : severity === "warn" ? SeverityNumber.WARN : SeverityNumber.INFO,
      severityText: severity.toUpperCase(),
      attributes,
    });
    const p = provider;
    after(async () => {
      await p.forceFlush().catch(() => {});
    });
  } catch {
    // Logging must never affect the app's own work.
  }
}
