import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { TmuxTtyView } from "../TmuxTtyView.js";

describe("TmuxTtyView", () => {
  it("renders OpenCode terminal and details as separate panes", () => {
    const html = renderToStaticMarkup(
      <TmuxTtyView
        onScroll={vi.fn()}
        output="terminal output"
        sidebar={{ kind: "opencode", output: "Session title\n\nContext\n25,467 tokens" }}
      />
    );

    expect(html).toContain("tmux-opencode-terminal mobile-active");
    expect(html).toContain("aria-label=\"OpenCode details\"");
    expect(html).toContain("role=\"tablist\"");
    expect(html).toContain("tabindex=\"0\"");
    expect(html).toContain("tabindex=\"-1\"");
    expect(html).toContain("terminal output");
    expect(html).toContain("tmux-opencode-sidebar-header");
    expect(html).toContain("Session title");
    expect(html).toContain("tmux-opencode-sidebar-section context");
    expect(html).toContain("25,467 tokens");
  });

  it("keeps ordinary tmux captures in the standard TTY renderer", () => {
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
});
