<div align="center">

# ✏️ Freehand UI

**Don't describe it. Draw it.**

![license](https://img.shields.io/badge/license-MIT-blue) ![skills](https://img.shields.io/badge/SKILL.md-ready-black)

</div>

## `/canvas`: sketch it, pin it

![Drawing an arrow and a pin, then seeing the change in the app](assets/demo-canvas.webp)

## `/place`: drag it where you want it

![Rotating and resizing elements, then seeing the new layout](assets/demo-place.webp)

## Install

Works with **Antigravity, Claude Code, Cursor, Codex, Windsurf, VS Code, Gemini CLI**, and any `SKILL.md`-compatible agent.

```bash
npx skills add Malar5717/freehand-ui -g
```

<details>
<summary>Manual install (Antigravity, Claude Code, Cursor, Codex / Windsurf / VS Code)</summary>

**Antigravity (plugin — embeds inline in chat):**
```bash
git clone https://github.com/Malar5717/freehand-ui ~/.gemini/config/plugins/freehand-ui
```

**Claude Code:**
```bash
git clone https://github.com/Malar5717/freehand-ui /tmp/freehand-ui && mkdir -p ~/.claude/skills/ && cp -r /tmp/freehand-ui/skills/* ~/.claude/skills/
```

**Cursor:**
```bash
git clone https://github.com/Malar5717/freehand-ui /tmp/freehand-ui && mkdir -p ~/.cursor/skills/ && cp -r /tmp/freehand-ui/skills/* ~/.cursor/skills/
```

**Codex / Windsurf / VS Code (`.agents/skills`):**
```bash
git clone https://github.com/Malar5717/freehand-ui /tmp/freehand-ui && mkdir -p ~/.agents/skills/ && cp -r /tmp/freehand-ui/skills/* ~/.agents/skills/
```

</details>

## Use

1. Attach a screenshot, then type `/canvas` or `/place`.
2. Draw, drag or **Pin** a note.
3. **Copy for AI**, paste, done.

<sub>Inline in Antigravity; other agents open it in your browser. · <a href="LICENSE">MIT</a></sub>
