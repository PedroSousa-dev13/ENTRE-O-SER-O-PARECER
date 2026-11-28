# Install MCP server packages globally to avoid npx/network on every run.
# Run once per machine: pwsh scripts/setup-mcps.ps1

$packages = @(
  "@playwright/mcp@0.0.85",
  "@modelcontextprotocol/server-memory",
  "mcp-server-sqlite",
  "@upstash/context7-mcp"
)

foreach ($p in $packages) {
  Write-Host "Installing $p ..."
  npm install -g $p
}

Write-Host "Done. Update .opencode/opencode.json / .vscode/mcp.json to call the global binaries if desired."