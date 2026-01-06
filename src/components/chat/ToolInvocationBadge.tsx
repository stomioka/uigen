import { Loader2 } from "lucide-react";

interface ToolInvocationBadgeProps {
  toolName: string;
  args: Record<string, any>;
  state: "partial-call" | "call" | "result";
}

/**
 * Formats tool invocation into a user-friendly message
 */
function formatToolMessage(toolName: string, args: Record<string, any>): string {
  if (toolName === "str_replace_editor") {
    const { command, path } = args;
    const fileName = path?.split("/").pop() || path;

    switch (command) {
      case "create":
        return `Creating ${fileName}`;
      case "str_replace":
        return `Editing ${fileName}`;
      case "insert":
        return `Editing ${fileName}`;
      case "view":
        return `Viewing ${fileName}`;
      case "undo_edit":
        return `Undoing changes to ${fileName}`;
      default:
        return `Editing ${fileName}`;
    }
  }

  if (toolName === "file_manager") {
    const { command, path, new_path } = args;
    const fileName = path?.split("/").pop() || path;
    const newFileName = new_path?.split("/").pop() || new_path;

    switch (command) {
      case "rename":
        return newFileName ? `Renaming ${fileName} to ${newFileName}` : `Renaming ${fileName}`;
      case "delete":
        return `Deleting ${fileName}`;
      default:
        return `Managing ${fileName}`;
    }
  }

  // Fallback for unknown tools
  return toolName;
}

export function ToolInvocationBadge({ toolName, args, state }: ToolInvocationBadgeProps) {
  const message = formatToolMessage(toolName, args);
  const isComplete = state === "result";

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200">
      {isComplete ? (
        <>
          <div className="w-2 h-2 rounded-full bg-emerald-500" aria-label="Complete" />
          <span className="text-neutral-700">{message}</span>
        </>
      ) : (
        <>
          <Loader2 className="w-3 h-3 animate-spin text-blue-600" aria-label="Loading" />
          <span className="text-neutral-700">{message}</span>
        </>
      )}
    </div>
  );
}
