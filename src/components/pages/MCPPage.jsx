// @ts-nocheck
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { IconGlyph } from "@/components/icons/IconGlyph";
import { Button } from "@/components/ui/button";
import { mcpAgents, mcpCategories, mcpStats } from "@/data/mcp-agents";
import { showcase } from "@/data/showcase";

const categoryIcons = {
  "Search": "search",
  "Optimization": "zap",
  "Generation": "sparkles",
  "Design": "palette",
  "Discovery": "compass",
  "Automation": "layers",
  "Accessibility": "shield-check",
  "Integration": "sync"
};

export function MCPPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredAgents = mcpAgents.filter((agent) => {
    const matchesCategory = selectedCategory === "all" || agent.category === selectedCategory;
    const matchesSearch = searchQuery === "" ||
      agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const featuredAgents = mcpAgents.slice(0, 2);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-16">
          {/* Left Sidebar */}
          <aside className="w-full lg:w-64 lg:shrink-0">
            <nav className="sticky top-24 space-y-8">
              <div>
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Explore
                </h3>
                <ul className="space-y-1">
                  <li>
                    <Link to="/library" className="block py-2 text-sm text-muted-foreground hover:text-foreground">
                      Library
                    </Link>
                  </li>
                  <li>
                    <Link to="/collections" className="block py-2 text-sm text-muted-foreground hover:text-foreground">
                      Collections
                    </Link>
                  </li>
                  <li>
                    <Link to="/packs" className="block py-2 text-sm text-muted-foreground hover:text-foreground">
                      Packs
                    </Link>
                  </li>
                  <li>
                    <Link to="/mcp" className="block py-2 text-sm font-medium text-foreground">
                      MCP Agents
                    </Link>
                  </li>
                  <li>
                    <Link to="/docs" className="block py-2 text-sm text-muted-foreground hover:text-foreground">
                      Docs
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Categories
                </h3>
                <ul className="space-y-1">
                  {mcpCategories.slice(1).map((cat) => (
                    <li key={cat.id}>
                      <button
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`block w-full py-2 text-left text-sm transition-colors ${
                          selectedCategory === cat.id
                            ? "font-medium text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {cat.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-border bg-card p-4">
                <h3 className="mb-3 text-sm font-semibold">Subscribe for updates</h3>
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="mb-3 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                />
                <Button size="sm" className="w-full">
                  Subscribe
                </Button>
              </div>

              <div className="space-y-2">
                <Link to="/docs" className="block py-2 text-sm text-muted-foreground hover:text-foreground">
                  Submit an agent
                </Link>
                <Link to="/docs" className="block py-2 text-sm text-muted-foreground hover:text-foreground">
                  MCP Documentation
                </Link>
              </div>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <div className="mb-8">
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                MCP Agents
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
                Connect AI agents to extend IconVault with powerful capabilities like semantic search, icon generation, and automation.
              </p>
            </div>

            {/* Stats */}
            <div className="mb-8 flex flex-wrap gap-6 font-mono text-sm tabular-nums text-muted-foreground">
              <div>
                <span className="text-foreground">{mcpStats.totalAgents}</span> agents
              </div>
              <div>
                <span className="text-foreground">{mcpStats.available}</span> available
              </div>
              <div>
                <span className="text-foreground">{mcpStats.beta}</span> in beta
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="mb-8 flex flex-wrap gap-2">
              {mcpCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    selectedCategory === cat.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Search Bar */}
            <div className="mb-8">
              <input
                type="text"
                placeholder="Try: icon generator, svg optimizer, accessibility..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Featured Cards */}
            <div className="mb-12 grid gap-4 sm:grid-cols-2">
              {featuredAgents.map((agent) => (
                <MCPFeaturedCard key={agent.id} agent={agent} />
              ))}
            </div>

            {/* Agent Grid */}
            <div className="mb-12">
              <h2 className="mb-4 text-xl font-semibold tracking-tight">
                {selectedCategory === "all" ? "All Agents" : mcpCategories.find(c => c.id === selectedCategory)?.label}
                <span className="ml-2 font-mono text-sm font-normal text-muted-foreground">
                  ({filteredAgents.length})
                </span>
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredAgents.map((agent) => (
                  <MCPAgentCard key={agent.id} agent={agent} />
                ))}
              </div>
              {filteredAgents.length === 0 && (
                <div className="rounded-xl border border-border bg-card p-8 text-center">
                  <p className="text-muted-foreground">No agents found matching your criteria.</p>
                </div>
              )}
            </div>

            {/* Getting Started */}
            <div className="rounded-2xl border border-border bg-card p-8">
              <h2 className="mb-4 text-xl font-semibold tracking-tight">Getting Started with MCP</h2>
              <p className="mb-6 text-muted-foreground">
                Model Context Protocol (MCP) allows AI assistants to connect to external tools and data sources. 
                IconVault MCP agents enable intelligent icon operations directly from your AI workflow.
              </p>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
                    1
                  </div>
                  <div>
                    <h4 className="font-medium">Install an MCP agent</h4>
                    <p className="text-sm text-muted-foreground">
                      Run the install command for your chosen agent using npm or your package manager.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
                    2
                  </div>
                  <div>
                    <h4 className="font-medium">Configure your AI assistant</h4>
                    <p className="text-sm text-muted-foreground">
                      Add the agent to your MCP server configuration in your AI assistant settings.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
                    3
                  </div>
                  <div>
                    <h4 className="font-medium">Start using icons with AI</h4>
                    <p className="text-sm text-muted-foreground">
                      Ask your AI assistant to search, generate, or optimize icons using the connected agent.
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-6">
                <Link to="/docs" className="inline-flex items-center text-sm font-medium text-primary hover:underline">
                  Read full documentation →
                </Link>
              </div>
            </div>
          </main>
        </div>
      </section>
    </div>
  );
}

function MCPFeaturedCard({ agent }) {
  const statusColor = agent.status === "available" ? "text-green-500" : "text-yellow-500";
  const statusLabel = agent.status === "available" ? "Available" : "Beta";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-border">
      <div className="absolute right-4 top-4 font-mono text-xs text-muted-foreground">
        <span className={statusColor}>●</span> {statusLabel}
      </div>
      <div className="mb-4 flex size-16 items-center justify-center rounded-xl bg-muted">
        <MCPIcon name={agent.icon} size={32} />
      </div>
      <h3 className="mb-2 text-xl font-semibold">{agent.name}</h3>
      <p className="mb-4 text-sm text-muted-foreground">{agent.description}</p>
      <div className="mb-4 flex flex-wrap gap-2">
        {agent.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">
            {tag}
          </span>
        ))}
      </div>
      <div className="rounded-lg bg-muted/50 p-3 font-mono text-xs text-muted-foreground">
        {agent.installCommand}
      </div>
    </div>
  );
}

function MCPAgentCard({ agent }) {
  const statusColor = agent.status === "available" ? "text-green-500" : "text-yellow-500";
  const statusLabel = agent.status === "available" ? "Available" : "Beta";

  return (
    <div className="group rounded-xl border border-border bg-card p-5 shadow-border transition-all hover:shadow-border-hover">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
          <MCPIcon name={agent.icon} size={24} />
        </div>
        <span className={`font-mono text-xs ${statusColor}`}>
          ● {statusLabel}
        </span>
      </div>
      <h3 className="mb-2 font-semibold">{agent.name}</h3>
      <p className="mb-4 text-sm text-muted-foreground line-clamp-2">{agent.description}</p>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {agent.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {tag}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-border pt-3">
        <span className="font-mono text-xs text-muted-foreground">v{agent.version}</span>
        <Button size="sm" variant="outline" asChild>
          <a href={agent.repo} target="_blank" rel="noopener noreferrer">
            View
          </a>
        </Button>
      </div>
    </div>
  );
}

function MCPIcon({ name, size }) {
  const icons = {
    search: (
      <svg viewBox="0 0 24 24" className={size} fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
    ),
    zap: (
      <svg viewBox="0 0 24 24" className={size} fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
    sparkles: (
      <svg viewBox="0 0 24 24" className={size} fill="none" stroke="currentColor" strokeWidth="2">
        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3z" />
        <path d="M5 3v4" />
        <path d="M9 5H5" />
        <path d="M19 19v-4" />
        <path d="M15 17h4" />
      </svg>
    ),
    palette: (
      <svg viewBox="0 0 24 24" className={size} fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor" />
        <circle cx="17.5" cy="10.5" r="0.5" fill="currentColor" />
        <circle cx="8.5" cy="7.5" r="0.5" fill="currentColor" />
        <circle cx="6.5" cy="12.5" r="0.5" fill="currentColor" />
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
      </svg>
    ),
    compass: (
      <svg viewBox="0 0 24 24" className={size} fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
      </svg>
    ),
    layers: (
      <svg viewBox="0 0 24 24" className={size} fill="none" stroke="currentColor" strokeWidth="2">
        <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
        <path d="m22 12-8.58 3.91a2 2 0 0 1-1.66 0L3.4 12a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0L22 13.83a1 1 0 0 0 0-1.83Z" />
        <path d="m22 17-8.58 3.91a2 2 0 0 1-1.66 0L3.4 17a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0L22 18.83a1 1 0 0 0 0-1.83Z" />
      </svg>
    ),
    "shield-check": (
      <svg viewBox="0 0 24 24" className={size} fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
    sync: (
      <svg viewBox="0 0 24 24" className={size} fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
        <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
        <path d="M16 21h5v-5" />
      </svg>
    )
  };

  return icons[name] || icons.search;
}
