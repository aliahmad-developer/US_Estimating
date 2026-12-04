export default function Loading() {
  return (
    <main id="main-content" tabIndex={-1} className="site-route-loading">
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="site-route-loading-status"
      >
        <svg
          aria-hidden="true"
          className="site-route-building"
          viewBox="0 0 160 112"
          fill="none"
        >
          <path
            className="site-route-building-grid"
            d="M8 104H152M16 96V24M48 96V16M80 96V8M112 96V16M144 96V24"
          />
          <path
            className="site-route-building-frame"
            d="M28 96V47H132V96M20 96H140M40 47V30H120V47M52 30V18H108V30"
          />
          <path
            className="site-route-building-floor site-route-building-floor--one"
            d="M28 78H132"
          />
          <path
            className="site-route-building-floor site-route-building-floor--two"
            d="M28 61H132"
          />
          <path
            className="site-route-building-window site-route-building-window--one"
            d="M42 70H57V61H42V70Z"
          />
          <path
            className="site-route-building-window site-route-building-window--two"
            d="M72 70H88V61H72V70Z"
          />
          <path
            className="site-route-building-window site-route-building-window--three"
            d="M103 70H118V61H103V70Z"
          />
          <path
            className="site-route-building-window site-route-building-window--four"
            d="M42 87H57V78H42V87Z"
          />
          <path
            className="site-route-building-window site-route-building-window--five"
            d="M103 87H118V78H103V87Z"
          />
          <path className="site-route-building-door" d="M72 96V79H88V96" />
          <path className="site-route-building-accent" d="M80 8V1M67 18H93" />
        </svg>
        <p>Preparing your page</p>
      </div>
    </main>
  );
}
