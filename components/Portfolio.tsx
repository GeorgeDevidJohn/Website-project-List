"use client";

import { useEffect, useState } from "react";

interface Project {
  id: string;
  name: string;
  createdAt: number;
  url: string | null;
  state: string;
  commitMessage: string | null;
  repo: string | null;
}

// Pretty-print project names
function formatName(name: string): string {
  return name
    .replace(/^v0-/, "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// Infer a category tag from the project name
function getTag(name: string): { label: string; color: string } {
  const n = name.toLowerCase();
  if (n.includes("invoice") || n.includes("data")) return { label: "App", color: "#47c8ff" };
  if (n.includes("church") || n.includes("malankara") || n.includes("thomas")) return { label: "Client", color: "#b47fff" };
  if (n.includes("portfolio") || n.includes("george-website")) return { label: "Personal", color: "#e8ff47" };
  if (n.includes("landing") || n.includes("opening") || n.includes("motocross")) return { label: "Landing", color: "#ff8c47" };
  if (n.includes("hub") || n.includes("tiny")) return { label: "Platform", color: "#47ffb4" };
  return { label: "Web", color: "#ff47a0" };
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const tag = getTag(project.name);
  const displayName = formatName(project.name);
  const date = new Date(project.createdAt).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
  });

  return (
    <div
      className="project-card"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Top bar */}
      <div className="card-top">
        <span className="tag" style={{ color: tag.color, borderColor: `${tag.color}33`, background: `${tag.color}0d` }}>
          {tag.label}
        </span>
        <span className="date">{date}</span>
      </div>

      {/* Name */}
      <h3 className="project-name">{displayName}</h3>

      {/* Commit message */}
      {project.commitMessage && (
        <p className="commit-msg">
          <span className="commit-icon">↗</span>
          {project.commitMessage.split("\n")[0].slice(0, 72)}
          {project.commitMessage.length > 72 ? "…" : ""}
        </p>
      )}

      {/* Footer */}
      <div className="card-footer">
        <span className={`status-dot ${project.state === "READY" ? "ready" : "offline"}`} />
        <span className="status-text">{project.state === "READY" ? "Live" : "Offline"}</span>

        {project.url && project.state === "READY" && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="visit-btn"
          >
            Visit →
          </a>
        )}
      </div>

      {/* Hover glow */}
      <div className="card-glow" style={{ background: `radial-gradient(circle at 50% 0%, ${tag.color}18 0%, transparent 70%)` }} />
    </div>
  );
}

export default function Portfolio() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((d) => {
        setProjects(d.projects || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const tags = ["All", "App", "Platform", "Landing", "Client", "Personal", "Web"];

  const filtered =
    filter === "All"
      ? projects
      : projects.filter((p) => getTag(p.name).label === filter);

  const liveCount = projects.filter((p) => p.state === "READY").length;

  return (
    <>
      <style>{`
        .portfolio-wrap {
          min-height: 100vh;
          background: var(--bg);
          position: relative;
          overflow: hidden;
        }

        /* Grid noise background */
        .portfolio-wrap::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(232,255,71,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(232,255,71,0.03) 1px, transparent 1px);
          background-size: 60px 60px;
          pointer-events: none;
          z-index: 0;
        }

        .portfolio-wrap::after {
          content: '';
          position: fixed;
          top: -30%;
          right: -20%;
          width: 700px;
          height: 700px;
          background: radial-gradient(circle, rgba(232,255,71,0.06) 0%, transparent 60%);
          pointer-events: none;
          z-index: 0;
        }

        .content {
          position: relative;
          z-index: 1;
          max-width: 1100px;
          margin: 0 auto;
          padding: 0 24px;
        }

        /* Header */
        .header {
          padding: 72px 0 48px;
          border-bottom: 1px solid var(--border);
        }

        .header-eyebrow {
          font-family: var(--font-mono);
          font-size: 11px;
          letter-spacing: 0.2em;
          color: var(--accent);
          text-transform: uppercase;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .header-eyebrow::after {
          content: '';
          flex: 1;
          max-width: 80px;
          height: 1px;
          background: var(--accent);
          opacity: 0.4;
        }

        .header-name {
          font-size: clamp(48px, 8vw, 88px);
          font-weight: 800;
          line-height: 0.95;
          letter-spacing: -0.03em;
          margin-bottom: 24px;
        }

        .header-name .accent-word {
          color: var(--accent);
          display: block;
        }

        .header-bio {
          font-family: var(--font-mono);
          font-size: 14px;
          color: var(--muted);
          max-width: 480px;
          line-height: 1.7;
          margin-bottom: 32px;
        }

        .header-stats {
          display: flex;
          gap: 40px;
        }

        .stat {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .stat-num {
          font-size: 28px;
          font-weight: 800;
          color: var(--text);
        }

        .stat-label {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--muted);
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        /* Filter bar */
        .filter-bar {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          padding: 32px 0;
          border-bottom: 1px solid var(--border);
          margin-bottom: 40px;
        }

        .filter-btn {
          font-family: var(--font-mono);
          font-size: 12px;
          letter-spacing: 0.08em;
          padding: 6px 16px;
          border-radius: 2px;
          border: 1px solid var(--border);
          background: transparent;
          color: var(--muted);
          cursor: pointer;
          transition: all 0.15s ease;
          text-transform: uppercase;
        }

        .filter-btn:hover {
          border-color: var(--accent);
          color: var(--accent);
        }

        .filter-btn.active {
          background: var(--accent);
          border-color: var(--accent);
          color: #0a0a0a;
          font-weight: 500;
        }

        /* Project grid */
        .projects-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 16px;
          padding-bottom: 80px;
        }

        /* Project card */
        .project-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 4px;
          padding: 24px;
          position: relative;
          overflow: hidden;
          cursor: default;
          transition: border-color 0.2s ease, transform 0.2s ease;
          animation: fadeUp 0.5s ease both;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .project-card:hover {
          border-color: #333333;
          transform: translateY(-2px);
        }

        .card-glow {
          position: absolute;
          inset: 0;
          opacity: 0;
          transition: opacity 0.3s ease;
          pointer-events: none;
        }

        .project-card:hover .card-glow {
          opacity: 1;
        }

        .card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .tag {
          font-family: var(--font-mono);
          font-size: 10px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          padding: 3px 10px;
          border-radius: 2px;
          border: 1px solid;
          font-weight: 500;
        }

        .date {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--muted);
        }

        .project-name {
          font-size: 20px;
          font-weight: 700;
          letter-spacing: -0.02em;
          line-height: 1.2;
          margin-bottom: 12px;
          color: var(--text);
        }

        .commit-msg {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--muted);
          line-height: 1.5;
          margin-bottom: 20px;
          display: flex;
          gap: 8px;
        }

        .commit-icon {
          color: var(--accent);
          flex-shrink: 0;
          margin-top: 1px;
        }

        .card-footer {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: auto;
        }

        .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .status-dot.ready {
          background: #47ff8c;
          box-shadow: 0 0 6px #47ff8c;
          animation: pulse 2s ease infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .status-dot.offline {
          background: var(--muted);
        }

        .status-text {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--muted);
          flex: 1;
        }

        .visit-btn {
          font-family: var(--font-mono);
          font-size: 11px;
          letter-spacing: 0.08em;
          padding: 5px 12px;
          border-radius: 2px;
          border: 1px solid var(--border);
          color: var(--text);
          text-decoration: none;
          transition: all 0.15s ease;
          background: var(--surface2);
        }

        .visit-btn:hover {
          background: var(--accent);
          border-color: var(--accent);
          color: #0a0a0a;
        }

        /* Loading */
        .loading-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 16px;
        }

        .skeleton-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 4px;
          padding: 24px;
          height: 160px;
          position: relative;
          overflow: hidden;
        }

        .skeleton-card::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.03) 50%, transparent 100%);
          animation: shimmer 1.4s ease infinite;
        }

        @keyframes shimmer {
          from { transform: translateX(-100%); }
          to { transform: translateX(100%); }
        }

        /* Footer */
        .footer {
          border-top: 1px solid var(--border);
          padding: 32px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .footer-left {
          font-family: var(--font-mono);
          font-size: 12px;
          color: var(--muted);
        }

        .footer-right {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--muted);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .footer-dot {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: var(--accent);
        }

        .github-link {
          color: var(--accent);
          text-decoration: none;
          letter-spacing: 0.05em;
        }

        .github-link:hover { text-decoration: underline; }

        .empty-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: 80px 0;
          font-family: var(--font-mono);
          color: var(--muted);
          font-size: 14px;
        }

        @media (max-width: 600px) {
          .header { padding: 48px 0 32px; }
          .header-stats { gap: 24px; }
          .filter-bar { gap: 6px; }
          .projects-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="portfolio-wrap">
        <div className="content">
          {/* Header */}
          <header className="header">
            <div className="header-eyebrow">
              georgedevops · builder
            </div>
            <h1 className="header-name">
              George
              <span className="accent-word">Devid.</span>
            </h1>
            <p className="header-bio">
              Full-stack developer shipping real products with Next.js, Vercel, and modern web tooling. Every project below is live.
            </p>
            <div className="header-stats">
              <div className="stat">
                <span className="stat-num">{loading ? "—" : projects.length}</span>
                <span className="stat-label">Projects</span>
              </div>
              <div className="stat">
                <span className="stat-num">{loading ? "—" : liveCount}</span>
                <span className="stat-label">Live now</span>
              </div>
              <div className="stat">
                <span className="stat-num">100%</span>
                <span className="stat-label">On Vercel</span>
              </div>
            </div>
          </header>

          {/* Filters */}
          <div className="filter-bar">
            {tags.map((t) => (
              <button
                key={t}
                className={`filter-btn ${filter === t ? "active" : ""}`}
                onClick={() => setFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Grid */}
          {loading ? (
            <div className="loading-grid">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="skeleton-card" />
              ))}
            </div>
          ) : (
            <div className="projects-grid">
              {filtered.length === 0 ? (
                <div className="empty-state">No projects in this category yet.</div>
              ) : (
                filtered.map((p, i) => (
                  <ProjectCard key={p.id} project={p} index={i} />
                ))
              )}
            </div>
          )}

          {/* Footer */}
          <footer className="footer">
            <span className="footer-left">© 2025 George Devid John</span>
            <div className="footer-right">
              <span className="footer-dot" />
              <a href="https://github.com/GeorgeDevidJohn" target="_blank" rel="noopener noreferrer" className="github-link">
                github.com/GeorgeDevidJohn
              </a>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}
