export default function Loading() {
  return (
    <main id="main-content" tabIndex={-1} className="site-route-loading">
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="site-route-loading-status"
      >
        <span aria-hidden="true" className="site-route-spinner" />
        <p>Preparing your page</p>
      </div>
    </main>
  );
}
