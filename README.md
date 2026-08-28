# srib-sub-tracking

## Figma plugin

This project includes the [official Figma Cursor plugin](https://cursor.com/marketplace/figma) for design-to-code workflows.

### What's included

- **MCP server** — `.cursor/mcp.json` configures the remote Figma MCP server (`https://mcp.figma.com/mcp`)
- **Agent skills** — `.cursor-plugins/figma/skills/` includes workflows for design-to-code, Code Connect, FigJam, and more
- **Rules** — `.cursor/rules/figma-mcp.mdc` ensures Figma assets are handled correctly

### Setup

1. Open **Cursor Settings → Tools & MCP**
2. Under **Installed MCP Servers**, find **figma** and click **Connect**
3. Complete the Figma OAuth flow

After connecting, you can paste a Figma frame URL and ask the agent to implement the design.

### Usage examples

- "Implement this Figma design: `https://www.figma.com/design/...`"
- "Get the design context for this frame and build a React component"
- "Create a new Figma file for this feature"
