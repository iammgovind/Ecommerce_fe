import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, FileText, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorAlert } from "@/components/shared/error-alert";
import { PageHeader } from "@/components/shared/page-header";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import * as miscApi from "@/api/misc";
import type { KnowledgeDocument } from "@/api/types";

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

export function KnowledgePage() {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [docType, setDocType] = useState<"ALL" | "runbook" | "incident">("ALL");

  const search = useQuery({
    queryKey: ["knowledge", submittedQuery, docType],
    queryFn: () =>
      miscApi.searchKnowledge({
        query: submittedQuery,
        doc_type: docType === "ALL" ? undefined : docType,
      }),
    enabled: submittedQuery.length > 0,
  });

  const documents = useQuery({
    queryKey: ["knowledge-documents"],
    queryFn: miscApi.listKnowledgeDocuments,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Knowledge"
        description="Runbooks and past incidents the agent cites when it plans a recovery."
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
            placeholder="Search runbooks and past incidents… e.g. payment captured but order missing"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Select
          value={docType}
          onValueChange={(v) => setDocType(v as "ALL" | "runbook" | "incident")}
        >
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All types</SelectItem>
            <SelectItem value="runbook">Runbooks</SelectItem>
            <SelectItem value="incident">Incidents</SelectItem>
          </SelectContent>
        </Select>
        <Button type="submit" disabled={!query.trim()}>
          <Search />
          Search
        </Button>
      </form>

      {submittedQuery ? (
        <div className="space-y-3">
          {search.isLoading ? (
            <TableSkeleton columns={2} rows={4} />
          ) : search.isError ? (
            <ErrorAlert title="Search failed" error={search.error} />
          ) : search.data && search.data.items.length === 0 ? (
            <EmptyState
              icon={<Search className="size-10" />}
              title="No matches"
              description={`Nothing found for “${submittedQuery}”.`}
            />
          ) : (
            search.data?.items.map((hit, index) => (
              <Card key={`${hit.doc_id}-${hit.section}-${index}`}>
                <CardContent className="space-y-2 pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={hit.doc_type === "runbook" ? "info" : "secondary"}
                    >
                      {hit.doc_type}
                    </Badge>
                    <span className="font-mono text-xs">{hit.doc_id}</span>
                    <span className="text-muted-foreground text-xs">
                      § {hit.section}
                    </span>
                    <span className="text-muted-foreground ml-auto text-xs">
                      {hit.source}
                    </span>
                  </div>
                  <div className="text-sm font-medium">{hit.title}</div>
                  <p className="text-muted-foreground text-sm">{hit.text}</p>
                  <div className="flex items-center gap-2">
                    <ScoreBar score={hit.score} />
                    <span className="text-muted-foreground text-xs tabular-nums">
                      {Math.round(hit.score * 100)}%
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      ) : (
        <Tabs defaultValue="runbooks">
          <TabsList>
            <TabsTrigger value="runbooks">
              <BookOpen />
              Runbooks
            </TabsTrigger>
            <TabsTrigger value="incidents">
              <FileText />
              Incidents
            </TabsTrigger>
          </TabsList>
          <TabsContent value="runbooks" className="mt-4">
            <DocumentsList
              type="runbook"
              documents={documents.data}
              isLoading={documents.isLoading}
              error={documents.error}
            />
          </TabsContent>
          <TabsContent value="incidents" className="mt-4">
            <DocumentsList
              type="incident"
              documents={documents.data}
              isLoading={documents.isLoading}
              error={documents.error}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function DocumentsList({
  type,
  documents,
  isLoading,
  error,
}: {
  type: "runbook" | "incident";
  documents: KnowledgeDocument[] | undefined;
  isLoading: boolean;
  error: unknown;
}) {
  if (isLoading) return <TableSkeleton columns={4} rows={6} />;
  if (error)
    return <ErrorAlert title="Could not load documents" error={error} />;

  const items = (documents ?? []).filter((doc) => doc.doc_type === type);

  if (items.length === 0) {
    return (
      <EmptyState
        icon={type === "runbook" ? <BookOpen className="size-10" /> : <FileText className="size-10" />}
        title={`No ${type}s indexed`}
        description="The agent will index documents as it runs investigations."
      />
    );
  }

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {items.map((doc) => (
        <div key={doc.doc_id} className="rounded-md border p-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs">{doc.doc_id}</span>
            <Badge variant="outline" className="text-[10px]">
              {doc.chunks} chunks
            </Badge>
          </div>
          <div className="mt-1 text-sm font-medium">{doc.title}</div>
          <div className="text-muted-foreground text-xs">{doc.source}</div>
        </div>
      ))}
    </div>
  );
}
