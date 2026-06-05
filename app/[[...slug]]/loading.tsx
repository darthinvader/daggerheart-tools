export default function Loading() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4">
      <div className="bg-primary/20 size-12 animate-pulse rounded-xl" />
      <p className="text-muted-foreground text-sm">
        Loading Daggerheart Tools...
      </p>
    </div>
  );
}
