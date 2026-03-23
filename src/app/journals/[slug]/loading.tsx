export default function EditorLoading() {
  return (
    <div className="flex h-[calc(100vh-49px)]">
      <div className="w-72 border-r border-border p-4 space-y-2">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
        ))}
      </div>
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading journal...</p>
        </div>
      </div>
    </div>
  );
}
