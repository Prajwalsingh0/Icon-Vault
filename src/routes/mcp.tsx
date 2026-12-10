import { createFileRoute } from "@tanstack/react-router";
import { MCPPage } from "@/components/pages/MCPPage";

export const Route = createFileRoute("/mcp")({
  component: MCPPage,
  head: () => ({
    meta: [{ title: "MCP Agents — IconVault" }],
  }),
});
