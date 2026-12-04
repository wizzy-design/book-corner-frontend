export default function BooksSkeleton() {
  return (
    <section className="site-container pt-4 pb-12 animate-pulse">
      <div className="mb-8 flex items-center justify-between border-b border-border-subtle/80 pb-4">
        <div className="h-3.5 w-24 rounded bg-surface-muted" />
        <div className="h-3.5 w-16 rounded bg-surface-muted" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 gap-y-14">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex flex-col pt-6">
            <div className="relative aspect-[1/0.92] w-full rounded-2xl bg-brand-pink/60 flex items-center justify-center">
              <div className="relative -top-6 h-[96%] w-[74%] rounded-md bg-stone-200/70 shadow-sm" />
            </div>
            <div className="mt-3 h-4 w-3/4 rounded bg-surface-muted" />
            <div className="mt-1.5 h-3 w-1/2 rounded bg-surface-muted" />
            <div className="mt-2.5 flex items-center justify-between">
              <div className="h-4 w-16 rounded bg-surface-muted" />
              <div className="h-3 w-12 rounded bg-surface-muted" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

