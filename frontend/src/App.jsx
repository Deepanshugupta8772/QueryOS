import { useEffect, useState } from "react";

import Chat from "../Chat";
import Graph from "../Graph";

const ENTITY_TYPES = [
  { color: "#3478f6", label: "Customers", type: "business_partner" },
  { color: "#20b486", label: "Sales Orders", type: "sales_order" },
  { color: "#9b5de5", label: "Products", type: "product" },
  { color: "#ff8a1f", label: "Deliveries", type: "delivery" },
  { color: "#f04444", label: "Invoices", type: "billing" },
  { color: "#22b8c7", label: "Payments", type: "payment" },
  { color: "#6755cc", label: "Journal Entries", type: "accounting" },
];

const DETAIL_TABS = ["Overview", "Raw Data"];

function Icon({ name, size = 16 }) {
  const paths = {
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></>,
    bookmark: <path d="M6 3h12v18l-6-4-6 4V3z" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    collapse: <><path d="m11 17-5-5 5-5" /><path d="m18 17-5-5 5-5" /></>,
    download: <><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></>,
    filter: <path d="M4 5h16l-6 7v6l-4-2v-4L4 5z" />,
    fullscreen: <><path d="M8 3H3v5" /><path d="M16 3h5v5" /><path d="M8 21H3v-5" /><path d="M16 21h5v-5" /></>,
    grid: <><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.7 9a2.5 2.5 0 1 1 3.4 2.3c-.8.4-1.1.9-1.1 1.7" /><path d="M12 17h.01" /></>,
    history: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
    layout: <><circle cx="6" cy="7" r="2" /><circle cx="18" cy="7" r="2" /><circle cx="12" cy="18" r="2" /><path d="m7.7 8.1 3.2 7.8M16.3 8.1l-3.2 7.8" /></>,
    link: <><path d="M10 13a5 5 0 0 0 7.1.1l2-2A5 5 0 0 0 12 4l-1 1" /><path d="M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 12 20l1-1" /></>,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6z" /><path d="M9 3v15M15 6v15" /></>,
    menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
    more: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
    overview: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M9 4v16M9 10h11" /></>,
    path: <><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M7.5 16.5 16.5 7.5" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    spark: <><path d="m12 3-1.3 4.1a5 5 0 0 1-3.2 3.2L3 12l4.5 1.7a5 5 0 0 1 3.2 3.2L12 21l1.3-4.1a5 5 0 0 1 3.2-3.2L21 12l-4.5-1.7a5 5 0 0 1-3.2-3.2L12 3z" /></>,
    x: <><path d="m6 6 12 12" /><path d="m18 6-12 12" /></>,
  };

  return (
    <svg aria-hidden="true" fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" viewBox="0 0 24 24" width={size}>
      {paths[name]}
    </svg>
  );
}

function formatLabel(value) {
  return String(value || "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function displayValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

function Sidebar({ collapsed, hiddenTypes, onToggle, onToggleType }) {
  return (
    <aside className={`entity-sidebar ${collapsed ? "is-collapsed" : ""}`}>
      {!collapsed ? (
        <>
          <section className="sidebar-group entity-type-group">
            <h3>Entity Types</h3>
            <div className="entity-filters">
              {ENTITY_TYPES.map((entity) => (
                <label key={entity.type}>
                  <input checked={!hiddenTypes.has(entity.type)} onChange={() => onToggleType(entity.type)} type="checkbox" />
                  <span className="entity-filter__dot" style={{ background: entity.color }} />
                  <span>{entity.label}</span>
                </label>
              ))}
            </div>
          </section>

          <button className="collapse-button" onClick={onToggle} type="button"><Icon name="collapse" /> Collapse</button>
        </>
      ) : (
        <div className="collapsed-nav">
          <button onClick={onToggle} type="button"><Icon name="chevron" /></button>
        </div>
      )}
    </aside>
  );
}

function DetailRows({ node }) {
  const rows = Object.entries(node.details || {}).slice(0, 11);

  return (
    <dl className="detail-rows">
      {rows.map(([key, value]) => (
        <div key={key}>
          <dt>{formatLabel(key)}</dt>
          <dd>{value && typeof value === "object" ? JSON.stringify(value) : displayValue(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

function DetailsPanel({ node, onAnalyze }) {
  const [activeTab, setActiveTab] = useState("Overview");

  useEffect(() => setActiveTab("Overview"), [node?.id]);

  return (
    <aside className="details-panel">
      <header className="details-header">
        <h2>{node ? `${formatLabel(node.type)} #${node.entityId}` : "No record selected"}</h2>
      </header>
      <nav className="details-tabs">
        {DETAIL_TABS.map((tab) => (
          <button className={activeTab === tab ? "is-active" : ""} key={tab} onClick={() => setActiveTab(tab)} type="button">{tab}</button>
        ))}
      </nav>

      <div className="details-content">
        {!node ? (
          <p>Click a node in the graph to see its details.</p>
        ) : activeTab === "Overview" ? (
          <DetailRows node={node} />
        ) : (
          <pre className="raw-data">{JSON.stringify(node.details || {}, null, 2)}</pre>
        )}
      </div>

      <footer className="details-footer">
        <button className="primary-action" disabled={!node} onClick={onAnalyze} type="button"><Icon name="spark" /> Analyze</button>
      </footer>
    </aside>
  );
}

export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedNode, setSelectedNode] = useState(null);
  const [hiddenTypes, setHiddenTypes] = useState(new Set());
  const [aiOpen, setAiOpen] = useState(false);
  const [suggestion, setSuggestion] = useState(null);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setAiOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function toggleEntityType(type) {
    setHiddenTypes((current) => {
      const next = new Set(current);
      next.has(type) ? next.delete(type) : next.add(type);
      return next;
    });
  }

  function analyze() {
    const type = formatLabel(selectedNode.type).toLowerCase();
    setSuggestion({ text: `Show details for ${type} ${selectedNode.entityId}` });
    setAiOpen(true);
  }

  return (
    <div className="app-shell">
      <header className="enterprise-header">
        <div className="product-brand">
          <span className="product-mark">QOS</span>
          <h1>Order-to-Cash Process Explorer</h1>
        </div>
      </header>

      <main className={`enterprise-layout ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
        <Sidebar collapsed={sidebarCollapsed} hiddenTypes={hiddenTypes} onToggle={() => setSidebarCollapsed((value) => !value)} onToggleType={toggleEntityType} />

        <section className="work-area">
          <div className="top-workspace">
            <section className="graph-workspace">
              <div className="workspace-breadcrumb"><span>Process Map</span><Icon name="chevron" size={13} /><strong>Document Relationship Graph</strong></div>
              <div className="graph-container">
                <Graph hiddenTypes={hiddenTypes} onSelectionChange={setSelectedNode} />
              </div>
            </section>
            <DetailsPanel node={selectedNode} onAnalyze={analyze} />
          </div>
        </section>
      </main>

      <div className="ai-sheet-backdrop" style={{ display: aiOpen ? undefined : "none" }} onMouseDown={() => setAiOpen(false)}>
        <aside className="ai-sheet" onMouseDown={(event) => event.stopPropagation()}>
          <header><div><span>Analysis Assistant</span><strong>Ask about this process</strong></div><button onClick={() => setAiOpen(false)} type="button"><Icon name="x" /></button></header>
          <Chat suggestion={suggestion} />
        </aside>
      </div>
    </div>
  );
}
