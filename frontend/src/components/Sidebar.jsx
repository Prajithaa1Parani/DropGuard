const LINKS = [
  { id: "dashboard", label: "Overview" },
  { id: "predict", label: "Assess a student" },
  { id: "about", label: "Model & method" },
];

const STATUS_TEXT = {
  checking: "Connecting to API",
  online: "API connected",
  offline: "API offline",
};

export default function Sidebar({ page, goTo, apiStatus, modelInfo }) {
  return (
    <aside className="sidebar">
      <button className="brand" onClick={() => goTo("dashboard")}>
        <img src="/shield.svg" alt="" width="22" height="22" />
        DropGuard
      </button>

      <nav className="nav" aria-label="Main">
        {LINKS.map((link) => (
          <button
            key={link.id}
            className={page === link.id ? "nav-link active" : "nav-link"}
            aria-current={page === link.id ? "page" : undefined}
            onClick={() => goTo(link.id)}
          >
            {link.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-foot">
        <div className={`status ${apiStatus}`}>
          <span className="status-dot" />
          {STATUS_TEXT[apiStatus]}
        </div>
        {modelInfo && (
          <div className="sidebar-meta">
            Model v{modelInfo.model_version}
            <br />
            Trained {modelInfo.trained_on}
          </div>
        )}
      </div>
    </aside>
  );
}
