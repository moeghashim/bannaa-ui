---
name: bannaa-ui
description: Build and check Arabic right-to-left React screens with Bannaa UI, shadcn and UI SDK. Use for Arabic forms, dashboards, charts, theme selection and constrained JSON screen generation.
---

Read the app's components.json, existing provider and registry before editing.
Reuse installed components. Load only the reference needed for the task.

- For installation, component choice, themes and MCP, read [setup](references/setup.md).
- For Arabic copy, formatting, layout and verification, read [quality](references/quality.md).
- For a chat that answers with charts, tables or forms, install `assistant` and replace only its `respond` function. Keep model keys on the server.
- For a chat box that floats above a page, install `chat-bar`. The dashboard already includes it.
- For a generated screen, inspect the installed screen-catalogue module. Use its systemPrompt and screenJSONSchema. Pass partial snapshots to GeneratedScreen with streaming enabled and validate the final object with validateScreen. Keep field names unique across all sections. Pass a fresh generationId per request and keep it stable through the final snapshot, including when replacing an unfinished stream or repeating an identical screen. Actions stay disabled until the full screen validates and streaming ends. Allowlist actions and validate field values on the server.

Run the project's type checks and test the requested interaction before reporting results.
