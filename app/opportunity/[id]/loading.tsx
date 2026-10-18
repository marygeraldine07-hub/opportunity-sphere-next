
export default function OpportunityLoading() {
  return (
    <main
      className="min-h-screen bg-gray-50"
      aria-busy="true"
      aria-label="Loading opportunity details"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb placeholder */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <div className="h-4 w-12 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-4 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-4 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-36 animate-pulse rounded bg-gray-200" />
        </div>

        {/* Opportunity heading */}
        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-4 h-5 w-28 animate-pulse rounded-full bg-blue-100" />
          <div className="mb-3 h-8 w-full max-w-3xl animate-pulse rounded bg-gray-200 sm:h-10" />
          <div className="mb-2 h-5 w-2/3 max-w-xl animate-pulse rounded bg-gray-200" />
          <div className="mt-5 flex flex-wrap gap-3">
            <div className="h-9 w-28 animate-pulse rounded-lg bg-gray-200" />
            <div className="h-9 w-32 animate-pulse rounded-lg bg-gray-200" />
            <div className="h-9 w-24 animate-pulse rounded-lg bg-gray-200" />
          </div>
        </div>

        {/* Main content and sidebar */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          <section className="min-w-0 space-y-6 lg:col-span-2">
            {/* Opportunity image placeholder */}
            <div className="h-52 w-full animate-pulse rounded-2xl bg-gray-200 sm:h-72" />

            {/* Description placeholder */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
              <div className="mb-6 h-7 w-48 animate-pulse rounded bg-gray-200" />

              <div className="space-y-3">
                <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-11/12 animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-gray-200" />
              </div>

              <div className="mb-4 mt-8 h-6 w-44 animate-pulse rounded bg-gray-200" />

              <div className="space-y-3">
                <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-11/12 animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-gray-200" />
              </div>

              <div className="mt-8 h-12 w-48 animate-pulse rounded-xl bg-blue-100" />
            </div>
          </section>

          <aside className="min-w-0 space-y-6">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-5 h-6 w-36 animate-pulse rounded bg-gray-200" />
              <div className="space-y-4">
                <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-gray-200" />
              </div>
              <div className="mt-6 h-11 w-full animate-pulse rounded-xl bg-blue-100" />
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-5 h-6 w-40 animate-pulse rounded bg-gray-200" />
              <div className="space-y-3">
                <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
              </div>
            </div>
          </aside>
        </div>

        <p className="mt-8 text-center text-sm text-gray-500">
          Loading opportunity details…
        </p>
      </div>
    </main>
  );
}
