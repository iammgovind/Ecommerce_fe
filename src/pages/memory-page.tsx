import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Brain, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorAlert } from "@/components/shared/error-alert";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import * as miscApi from "@/api/misc";
import { fmtDateTime } from "@/lib/format";

const PAGE_SIZE = 10;

function ScoreBar({ score }: { score: number }) {
  return (
    <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
      <div
        className="bg-chart-2 h-full rounded-full"
        style={{ width: `${Math.round(score * 100)}%` }}
      />
    </div>
  );
}

export function MemoryPage() {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [offset, setOffset] = useState(0);

  const recall = useQuery({
    queryKey: ["memory-recall", submittedQuery],
    queryFn: () => miscApi.recallMemory({ query: submittedQuery }),
    enabled: submittedQuery.length > 0,
  });

  const lessons = useQuery({
    queryKey: ["lessons", offset],
    queryFn: () => miscApi.listLessons({ limit: PAGE_SIZE, offset }),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Memory"
        description="Lessons the agent learns from finalized runs, and semantic recall."
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmittedQuery(query.trim());
        }}
        className="flex flex-wrap items-center gap-3"
      >
        <div className="relative min-w-64 flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            className="pl-8"
            placeholder="Recall similar incidents… e.g. replay rejected"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Button type="submit" disabled={!query.trim()}>
          <Search />
          Recall
        </Button>
      </form>

      {submittedQuery ? (
        <div className="space-y-3">
          {recall.isLoading ? (
            <TableSkeleton columns={2} rows={3} />
          ) : recall.isError ? (
            <ErrorAlert title="Recall failed" error={recall.error} />
          ) : recall.data && recall.data.items.length === 0 ? (
            <EmptyState
              icon={<Brain className="size-10" />}
              title="Nothing recalled"
              description={`No lessons match “${submittedQuery}”.`}
            />
          ) : (
            recall.data?.items.map((hit) => (
              <Card key={hit.lesson_id}>
                <CardContent className="space-y-2 pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="info">{hit.root_cause_id}</Badge>
                    <span className="font-mono text-xs">{hit.lesson_id}</span>
                    <span className="text-muted-foreground ml-auto text-xs tabular-nums">
                      score {Math.round(hit.score * 100)}%
                    </span>
                  </div>
                  <div className="text-sm font-medium">{hit.title}</div>
                  <p className="text-muted-foreground text-sm">
                    {hit.what_fixed}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {hit.tricky.map((item) => (
                      <Badge key={item} variant="outline" className="text-[10px]">
                        {item}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <ScoreBar score={hit.score} />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      ) : (
        <>
          {lessons.isError ? (
            <ErrorAlert title="Could not load lessons" error={lessons.error} />
          ) : lessons.isLoading && !lessons.data ? (
            <TableSkeleton columns={5} rows={6} />
          ) : lessons.data && lessons.data.items.length === 0 ? (
            <EmptyState
              icon={<Brain className="size-10" />}
              title="No lessons yet"
              description="Finalize an incident and its lesson is saved here."
            />
          ) : (
            <>
              <div className="overflow-x-auto rounded-md border">
                <Table className="min-w-[960px] table-fixed">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[20%]">Lesson</TableHead>
                      <TableHead className="w-[9%]">Run</TableHead>
                      <TableHead className="w-[19%]">Root cause</TableHead>
                      <TableHead className="w-[17%]">Signals</TableHead>
                      <TableHead className="w-[15%]">What fixed it</TableHead>
                      <TableHead className="w-[10%]">Approved by</TableHead>
                      <TableHead className="w-[10%] text-right">Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lessons.data?.items.map((lesson) => (
                      <TableRow key={lesson.lesson_id}>
                        <TableCell className="align-top whitespace-normal">
                          <div className="font-mono text-xs">{lesson.lesson_id}</div>
                          <div
                            className="line-clamp-3 text-sm font-medium break-words"
                            title={lesson.title}
                          >
                            {lesson.title}
                          </div>
                        </TableCell>
                        <TableCell className="align-top whitespace-nowrap">
                          <Link
                            to={`/incidents/${lesson.run_id}`}
                            className="text-primary font-mono text-xs hover:underline"
                          >
                            {lesson.run_id}
                          </Link>
                        </TableCell>
                        <TableCell className="align-top whitespace-normal">
                          <Badge variant="info" className="mb-1">
                            {lesson.root_cause_id}
                          </Badge>
                          <span
                            className="text-muted-foreground line-clamp-3 block text-xs break-words"
                            title={lesson.root_cause}
                          >
                            {lesson.root_cause}
                          </span>
                        </TableCell>
                        <TableCell className="align-top whitespace-normal">
                          <div className="flex min-w-0 flex-col gap-1">
                            {lesson.signals.map((signal) => (
                              <span
                                key={signal}
                                className="border-border text-muted-foreground block truncate rounded-sm border px-1.5 py-0.5 text-[10px]"
                                title={signal}
                              >
                                {signal}
                              </span>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="align-top whitespace-normal">
                          <span
                            className="line-clamp-4 block text-xs break-words"
                            title={lesson.what_fixed}
                          >
                            {lesson.what_fixed}
                          </span>
                        </TableCell>
                        <TableCell className="align-top whitespace-normal">
                          <span
                            className="block truncate text-xs"
                            title={lesson.approved_by ?? undefined}
                          >
                            {lesson.approved_by ?? "—"}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground align-top text-right text-xs tabular-nums whitespace-nowrap">
                          {fmtDateTime(lesson.created_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <Pagination
                total={lessons.data?.total ?? 0}
                limit={PAGE_SIZE}
                offset={offset}
                onChange={setOffset}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
