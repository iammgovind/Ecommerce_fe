export function NotReady({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="text-muted-foreground rounded-md border border-dashed px-4 py-10 text-center text-sm">
      {title}
      {description ? <div className="mt-1 text-xs">{description}</div> : null}
    </div>
  );
}
