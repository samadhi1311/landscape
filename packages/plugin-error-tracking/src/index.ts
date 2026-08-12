import type { Plugin, PluginContext } from "@hyperreal/landscape-core";

/** Options for {@link errorTrackingPlugin}. */
export interface ErrorTrackingPluginOptions {
  /** Override the error event name. Default: `"$error"`. */
  errorEventName?: string;
  /** Override the rejection event name. Default: `"$unhandled_rejection"`. */
  rejectionEventName?: string;
}

/**
 * Plugin that tracks `window` `error` and `unhandledrejection` events.
 * @param options Optional event name overrides.
 */
export function errorTrackingPlugin(
  options: ErrorTrackingPluginOptions = {},
): Plugin {
  const errorEventName = options.errorEventName ?? "$error";
  const rejectionEventName = options.rejectionEventName ?? "$unhandled_rejection";

  return {
    name: "error-tracking",
    onInit(ctx: PluginContext) {
      if (typeof window === "undefined") return;

      const onError = (event: ErrorEvent) => {
        ctx.track(errorEventName, {
          message: event.message,
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
          ...(event.error instanceof Error && event.error.stack
            ? { stack: event.error.stack }
            : {}),
        });
      };

      const onRejection = (event: PromiseRejectionEvent) => {
        const reason = event.reason;
        ctx.track(rejectionEventName, {
          reason:
            reason instanceof Error
              ? reason.message
              : typeof reason === "string"
                ? reason
                : String(reason),
          ...(reason instanceof Error && reason.stack ? { stack: reason.stack } : {}),
        });
      };

      window.addEventListener("error", onError);
      window.addEventListener("unhandledrejection", onRejection);
    },
  };
}
