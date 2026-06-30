import { createFileRoute } from "@tanstack/react-router";
import { refreshFixturesInternal } from "@/lib/fixtures.functions";

export const Route = createFileRoute("/api/public/refresh-fixtures")({
  server: {
    handlers: {
      POST: async () => {
        try {
          const result = await refreshFixturesInternal();
          return Response.json({ ok: true, ...result });
        } catch (e) {
          const message = e instanceof Error ? e.message : "unknown";
          return Response.json({ ok: false, error: message }, { status: 500 });
        }
      },
      GET: async () => {
        try {
          const result = await refreshFixturesInternal();
          return Response.json({ ok: true, ...result });
        } catch (e) {
          const message = e instanceof Error ? e.message : "unknown";
          return Response.json({ ok: false, error: message }, { status: 500 });
        }
      },
    },
  },
});
