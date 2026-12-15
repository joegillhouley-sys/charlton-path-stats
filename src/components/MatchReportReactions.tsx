import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reactionLabels, setReactionSchema, type Reaction } from "@/lib/match-report-reactions";
import { setReportReaction } from "@/lib/match-report-reactions.functions";
import { burstConfetti } from "@/lib/confetti";
import { reportReactionsQuery } from "@/lib/match-report-reactions.queries";

export function MatchReportReactions({ reportId }: { reportId: string }) {
  const [visitorToken, setVisitorToken] = useState<string>();
  const [storageFailed, setStorageFailed] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const queryClient = useQueryClient();
  const saveReaction = useServerFn(setReportReaction);
  const { data: publicData } = useSuspenseQuery(reportReactionsQuery(reportId));
  const ownQuery = reportReactionsQuery(reportId, visitorToken);
  const own = useQuery({ ...ownQuery, enabled: Boolean(visitorToken), refetchOnWindowFocus: true });

  useEffect(() => {
    try {
      const key = "charlton-match-report-visitor";
      const stored = localStorage.getItem(key);
      const valid = stored && setReactionSchema.shape.visitorToken.safeParse(stored).success;
      const token = valid ? stored : crypto.randomUUID();
      localStorage.setItem(key, token);
      setVisitorToken(token);
    } catch {
      setStorageFailed(true);
    }
  }, []);

  const mutation = useMutation({
    mutationFn: (reaction: Reaction) => {
      const data = setReactionSchema.parse({ reportId, visitorToken, emoji: reaction.emoji, active: !reaction.selected });
      return saveReaction({ data });
    },
    onMutate: () => setSaveError(false),
    onSuccess: (result) => {
      queryClient.setQueryData(ownQuery.queryKey, result);
      queryClient.setQueryData(reportReactionsQuery(reportId).queryKey, {
        ...result,
        reactions: result.reactions.map((reaction) => ({ ...reaction, selected: false })),
      });
    },
    onError: () => setSaveError(true),
  });

  const data = own.data ?? publicData;
  const ready = Boolean(visitorToken && own.data?.available);
  return (
    <div className="border-t border-border px-4 py-4" aria-label="Match report reactions">
      <p className="mb-2 text-xs font-bold uppercase text-muted-foreground">Reactions</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {data.reactions.map((reaction) => (
          <Button
            key={reaction.emoji}
            type="button"
            variant={reaction.selected ? "default" : "outline"}
            className="h-10 gap-2 px-2 tabular-nums"
            title={reactionLabels[reaction.emoji]}
            aria-label={`${reactionLabels[reaction.emoji]} reaction`}
            aria-pressed={reaction.selected}
            disabled={!ready || mutation.isPending}
            onClick={(event) => {
              if (!reaction.selected) burstConfetti(event.clientX, event.clientY);
              mutation.mutate(reaction);
            }}
          >
            <span aria-hidden="true" className="text-xl leading-none">{reaction.emoji}</span>
            <span className="min-w-4 text-center">{reaction.total}</span>
          </Button>
        ))}
      </div>
      <div role="status" aria-live="polite">
        {storageFailed && <p className="mt-2 text-xs text-muted-foreground">Allow browser storage to react.</p>}
        {saveError && <p className="mt-2 text-xs text-destructive">Couldn't save your reaction. Please try again.</p>}
        {(!data.available || own.isError) && (
          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            Reactions are temporarily unavailable.
            <Button type="button" variant="ghost" size="icon" title="Retry reactions" aria-label="Retry reactions" onClick={() => { void own.refetch(); }}>
              <RefreshCw />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}