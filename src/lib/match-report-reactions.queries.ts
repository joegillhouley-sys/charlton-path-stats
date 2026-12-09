import { queryOptions } from "@tanstack/react-query";
import { getReportReactions } from "./match-report-reactions.functions";

export function reportReactionsQuery(reportId: string, visitorToken?: string) {
  return queryOptions({
    queryKey: ["match-report-reactions", reportId, visitorToken ?? "public"],
    queryFn: () => getReportReactions({ data: { reportId, ...(visitorToken ? { visitorToken } : {}) } }),
    staleTime: 10_000,
  });
}