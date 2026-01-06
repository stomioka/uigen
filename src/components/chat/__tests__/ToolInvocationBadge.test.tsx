import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge } from "../ToolInvocationBadge";

afterEach(() => {
  cleanup();
});

describe("ToolInvocationBadge", () => {
  describe("str_replace_editor tool", () => {
    it("displays 'Creating' message for create command", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{ command: "create", path: "/components/Card.tsx" }}
          state="result"
        />
      );

      expect(screen.getByText("Creating Card.tsx")).toBeDefined();
    });

    it("displays 'Editing' message for str_replace command", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{ command: "str_replace", path: "/App.jsx" }}
          state="result"
        />
      );

      expect(screen.getByText("Editing App.jsx")).toBeDefined();
    });

    it("displays 'Editing' message for insert command", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{ command: "insert", path: "/components/Button.tsx" }}
          state="result"
        />
      );

      expect(screen.getByText("Editing Button.tsx")).toBeDefined();
    });

    it("displays 'Viewing' message for view command", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{ command: "view", path: "/utils/helpers.ts" }}
          state="result"
        />
      );

      expect(screen.getByText("Viewing helpers.ts")).toBeDefined();
    });

    it("displays 'Undoing changes' message for undo_edit command", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{ command: "undo_edit", path: "/App.tsx" }}
          state="result"
        />
      );

      expect(screen.getByText("Undoing changes to App.tsx")).toBeDefined();
    });

    it("extracts filename from nested path", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{ command: "create", path: "/components/ui/dialog/Modal.tsx" }}
          state="result"
        />
      );

      expect(screen.getByText("Creating Modal.tsx")).toBeDefined();
    });

    it("handles path without directory separator", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{ command: "create", path: "App.tsx" }}
          state="result"
        />
      );

      expect(screen.getByText("Creating App.tsx")).toBeDefined();
    });
  });

  describe("file_manager tool", () => {
    it("displays 'Renaming' message for rename command", () => {
      render(
        <ToolInvocationBadge
          toolName="file_manager"
          args={{
            command: "rename",
            path: "/Card.tsx",
            new_path: "/NewCard.tsx",
          }}
          state="result"
        />
      );

      expect(screen.getByText("Renaming Card.tsx to NewCard.tsx")).toBeDefined();
    });

    it("displays 'Deleting' message for delete command", () => {
      render(
        <ToolInvocationBadge
          toolName="file_manager"
          args={{ command: "delete", path: "/temp.jsx" }}
          state="result"
        />
      );

      expect(screen.getByText("Deleting temp.jsx")).toBeDefined();
    });

    it("handles rename without new_path", () => {
      render(
        <ToolInvocationBadge
          toolName="file_manager"
          args={{ command: "rename", path: "/Card.tsx" }}
          state="result"
        />
      );

      expect(screen.getByText("Renaming Card.tsx")).toBeDefined();
    });

    it("extracts filenames from nested paths in rename", () => {
      render(
        <ToolInvocationBadge
          toolName="file_manager"
          args={{
            command: "rename",
            path: "/components/old/Card.tsx",
            new_path: "/components/new/Card.tsx",
          }}
          state="result"
        />
      );

      expect(screen.getByText("Renaming Card.tsx to Card.tsx")).toBeDefined();
    });
  });

  describe("loading states", () => {
    it("shows loading spinner when state is not 'result'", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{ command: "create", path: "/App.tsx" }}
          state="call"
        />
      );

      const spinner = screen.getByLabelText("Loading");
      expect(spinner).toBeDefined();
      expect(spinner.classList.contains("animate-spin")).toBe(true);
    });

    it("shows green checkmark when state is 'result'", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{ command: "create", path: "/App.tsx" }}
          state="result"
        />
      );

      const checkmark = screen.getByLabelText("Complete");
      expect(checkmark).toBeDefined();
      expect(checkmark.classList.contains("bg-emerald-500")).toBe(true);
    });

    it("shows loading spinner for partial-call state", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{ command: "create", path: "/App.tsx" }}
          state="partial-call"
        />
      );

      const spinner = screen.getByLabelText("Loading");
      expect(spinner).toBeDefined();
    });
  });

  describe("unknown tools", () => {
    it("displays tool name as fallback for unknown tools", () => {
      render(
        <ToolInvocationBadge
          toolName="unknown_tool"
          args={{ some: "data" }}
          state="result"
        />
      );

      expect(screen.getByText("unknown_tool")).toBeDefined();
    });
  });

  describe("edge cases", () => {
    it("handles missing path gracefully", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{ command: "create" }}
          state="result"
        />
      );

      // Should still render without crashing
      expect(screen.getByText(/Creating/)).toBeDefined();
    });

    it("handles empty args object", () => {
      render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{}}
          state="result"
        />
      );

      // Should still render without crashing
      expect(screen.getByText(/Editing/)).toBeDefined();
    });
  });

  describe("styling and accessibility", () => {
    it("applies correct CSS classes", () => {
      const { container } = render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{ command: "create", path: "/App.tsx" }}
          state="result"
        />
      );

      const badge = container.querySelector(".inline-flex");
      expect(badge).toBeDefined();
      expect(badge?.classList.contains("items-center")).toBe(true);
      expect(badge?.classList.contains("gap-2")).toBe(true);
    });

    it("has proper text size and color", () => {
      const { container } = render(
        <ToolInvocationBadge
          toolName="str_replace_editor"
          args={{ command: "create", path: "/App.tsx" }}
          state="result"
        />
      );

      const text = container.querySelector("span");
      expect(text).toBeDefined();
      expect(text?.classList.contains("text-neutral-700")).toBe(true);
    });
  });
});
