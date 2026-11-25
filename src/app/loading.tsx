
export default function Loading() {
  return (
    <main
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="grid w-full min-w-0 place-items-center px-4 py-8 bg-estimate-canvas min-h-screen"
      style={{
        minHeight: "calc(100svh - var(--site-header-height, 80px))",
      }}
    >
      <div className="flex max-w-full flex-col items-center justify-center gap-4 text-center">
        <span
          aria-hidden="true"
          className="size-9 shrink-0 animate-spin rounded-full border-[3px] border-current/15 border-t-[#f08a24] motion-reduce:animate-none"
        />

        <p className="text-sm font-semibold leading-6 tracking-[0.015em] text-inherit sm:text-base">
          Preparing your page
        </p>
      </div>
    </main>
  );
}
