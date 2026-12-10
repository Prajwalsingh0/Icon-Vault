// MCP (Model Context Protocol) agents for IconVault
// These are AI agents that can be connected to extend IconVault functionality

export const mcpAgents = [
  {
    id: "icon-search-assistant",
    name: "Icon Search Assistant",
    description: "AI-powered semantic search for icons using natural language queries",
    category: "Search",
    tags: ["ai", "search", "semantic"],
    status: "available",
    version: "1.0.0",
    author: "IconVault",
    icon: "search",
    features: [
      "Natural language icon discovery",
      "Context-aware suggestions",
      "Multi-language support"
    ],
    installCommand: "npx @iconvault/mcp-search",
    repo: "https://github.com/iconvault/mcp-search"
  },
  {
    id: "svg-optimizer",
    name: "SVG Optimizer",
    description: "Automatically optimize SVG icons for production use",
    category: "Optimization",
    tags: ["svg", "optimization", "performance"],
    status: "available",
    version: "1.2.0",
    author: "IconVault",
    icon: "zap",
    features: [
      "Remove redundant attributes",
      "Minify path data",
      "Preserve accessibility"
    ],
    installCommand: "npx @iconvault/mcp-optimizer",
    repo: "https://github.com/iconvault/mcp-optimizer"
  },
  {
    id: "icon-generator",
    name: "Icon Generator",
    description: "Generate custom icons from text descriptions using AI",
    category: "Generation",
    tags: ["ai", "generation", "custom"],
    status: "beta",
    version: "0.5.0",
    author: "IconVault",
    icon: "sparkles",
    features: [
      "Text-to-icon generation",
      "Style matching",
      "Export to multiple formats"
    ],
    installCommand: "npx @iconvault/mcp-generator",
    repo: "https://github.com/iconvault/mcp-generator"
  },
  {
    id: "color-palette",
    name: "Color Palette",
    description: "Suggest color schemes that match your brand and icon styles",
    category: "Design",
    tags: ["color", "palette", "design"],
    status: "available",
    version: "1.0.0",
    author: "IconVault",
    icon: "palette",
    features: [
      "Brand color analysis",
      "Accessible contrast ratios",
      "Export to CSS variables"
    ],
    installCommand: "npx @iconvault/mcp-palette",
    repo: "https://github.com/iconvault/mcp-palette"
  },
  {
    id: "icon-finder",
    name: "Icon Finder",
    description: "Find similar icons across different packs and styles",
    category: "Discovery",
    tags: ["discovery", "similar", "recommendations"],
    status: "available",
    version: "1.1.0",
    author: "IconVault",
    icon: "compass",
    features: [
      "Visual similarity search",
      "Cross-pack recommendations",
      "Style alternatives"
    ],
    installCommand: "npx @iconvault/mcp-finder",
    repo: "https://github.com/iconvault/mcp-finder"
  },
  {
    id: "batch-processor",
    name: "Batch Processor",
    description: "Process multiple icons at once for bulk operations",
    category: "Automation",
    tags: ["batch", "automation", "productivity"],
    status: "available",
    version: "1.0.0",
    author: "IconVault",
    icon: "layers",
    features: [
      "Bulk resize and format conversion",
      "Mass color replacement",
      "Generate icon sprites"
    ],
    installCommand: "npx @iconvault/mcp-batch",
    repo: "https://github.com/iconvault/mcp-batch"
  },
  {
    id: "accessibility-checker",
    name: "Accessibility Checker",
    description: "Validate icon accessibility and suggest improvements",
    category: "Accessibility",
    tags: ["a11y", "accessibility", "compliance"],
    status: "available",
    version: "1.0.0",
    author: "IconVault",
    icon: "shield-check",
    features: [
      "WCAG compliance checking",
      "Screen reader testing",
      "Color contrast validation"
    ],
    installCommand: "npx @iconvault/mcp-a11y",
    repo: "https://github.com/iconvault/mcp-a11y"
  },
  {
    id: "design-system-sync",
    name: "Design System Sync",
    description: "Sync icons with your design system tokens and components",
    category: "Integration",
    tags: ["design-system", "sync", "integration"],
    status: "beta",
    version: "0.8.0",
    author: "IconVault",
    icon: "sync",
    features: [
      "Figma plugin integration",
      "React component generation",
      "Token synchronization"
    ],
    installCommand: "npx @iconvault/mcp-sync",
    repo: "https://github.com/iconvault/mcp-sync"
  }
];

export const mcpCategories = [
  { id: "all", label: "All Agents" },
  { id: "Search", label: "Search" },
  { id: "Optimization", label: "Optimization" },
  { id: "Generation", label: "Generation" },
  { id: "Design", label: "Design" },
  { id: "Discovery", label: "Discovery" },
  { id: "Automation", label: "Automation" },
  { id: "Accessibility", label: "Accessibility" },
  { id: "Integration", label: "Integration" }
];

export const mcpStats = {
  totalAgents: mcpAgents.length,
  available: mcpAgents.filter(a => a.status === "available").length,
  beta: mcpAgents.filter(a => a.status === "beta").length,
  categories: mcpCategories.length - 1
};
