import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

import { TmuxTtyView } from "../TmuxTtyView.js";

describe("TmuxTtyView", () => {
  it("renders the OpenCode stream separately from its details panel", () => {
    const html = renderToStaticMarkup(
      <TmuxTtyView
        onScroll={vi.fn()}
        output="assistant stream"
        sidebar={{ kind: "opencode", output: "Context\n25,467 tokens" }}
      />
    );

    expect(html).toContain("tmux-opencode-terminal mobile-active");
    expect(html).toContain("aria-label=\"OpenCode details\"");
    expect(html).toContain("role=\"tablist\"");
    expect(html).toContain("assistant stream");
    expect(html).toContain("25,467 tokens");
  });

  it("keeps ordinary captures in the selectable TTY renderer", () => {
    const html = renderToStaticMarkup(<TmuxTtyView onScroll={vi.fn()} output="shell output" />);

    expect(html).toContain("<pre class=\"tmux-output\"");
    expect(html).not.toContain("tmux-opencode-layout");
  });

  it("renders selectable content in both positions of a left/right split", () => {
    const html = renderToStaticMarkup(
      <TmuxTtyView onScroll={vi.fn()} output="active history" layout={{
        cols: 120,
        rows: 24,
        panes: [
          { id: "%2", left: 0, top: 0, width: 40, height: 24, active: true, output: "active history" },
          { id: "%4", left: 41, top: 0, width: 79, height: 24, active: false, output: "right shell" }
        ]
      }} />
    );
    expect(html).toContain('aria-label="Active pane %2"');
    expect(html).toContain("active history");
    expect(html).toContain("grid-column:42 / span 79");
    expect(html).toContain("right shell");
  });

  it("clears whichever mobile pane owns the forwarded scroll ref", () => {
    const source = readFileSync(join(process.cwd(), "src/client/TmuxTtyView.tsx"), "utf8");

    expect(source).toMatch(/function assignDetails[\s\S]*mobilePane === "details"[\s\S]*assignForwardedRef\(ref, node\)/);
  });
});
