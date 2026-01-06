# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component generator with live preview. It uses Claude AI (via Vercel AI SDK) to generate React components through a chat interface, with real-time preview in an isolated iframe using a virtual file system (no files written to disk).

**Key Concepts:**
- **Virtual File System (VFS):** All generated code lives in memory (`VirtualFileSystem` class in `src/lib/file-system.ts`), serialized to database for persistence
- **Tool-Based Generation:** AI uses `str_replace_editor` and `file_manager` tools to manipulate the VFS
- **Live Preview:** Components are transformed using Babel and rendered in sandboxed iframe with import maps
- **Optional Authentication:** Users can work anonymously (ephemeral) or sign up (persistent projects)

## Common Commands

### Development
```bash
npm run dev          # Start Next.js dev server with Turbopack
npm run dev:daemon   # Start dev server in background, logs to logs.txt
```

### Database
```bash
npm run setup        # Install deps, generate Prisma client, run migrations
npm run db:reset     # Reset database (force migrate reset)
npx prisma migrate dev          # Create new migration
npx prisma studio              # Open Prisma Studio GUI
```

### Testing
```bash
npm test            # Run Vitest tests
npm test -- --ui    # Run with Vitest UI
npm test -- path/to/file.test.tsx    # Run specific test file
```

### Build & Lint
```bash
npm run build       # Build for production
npm run start       # Start production server
npm run lint        # Run ESLint
```

## Architecture

### Core Data Flow

1. **Chat API Route** (`src/app/api/chat/route.ts`)
   - Receives messages + serialized VFS from client
   - Reconstructs `VirtualFileSystem` from JSON
   - Streams AI responses using Vercel AI SDK (`streamText`)
   - AI invokes tools (`str_replace_editor`, `file_manager`) to modify VFS
   - On completion, saves messages + VFS to database (if authenticated project)

2. **Virtual File System** (`src/lib/file-system.ts`)
   - In-memory file tree with Map-based storage
   - Implements file/directory CRUD operations
   - Serialization: `serialize()` returns `Record<string, FileNode>` for JSON
   - Deserialization: `deserializeFromNodes()` rebuilds Map structure from JSON
   - Path normalization: all paths start with `/`, no trailing slashes

3. **Client Context Layers** (all in `src/lib/contexts/`)
   - **FileSystemContext:** Manages VFS instance, selected file, triggers UI refreshes, handles tool calls
   - **ChatContext:** Wraps Vercel AI SDK's `useChat`, syncs VFS to API, tracks anonymous work
   - Tool calls flow: AI response → `onToolCall` → `FileSystemContext.handleToolCall` → VFS update → UI refresh

4. **Preview System** (`src/components/preview/PreviewFrame.tsx` + `src/lib/transform/jsx-transformer.ts`)
   - Transforms JSX/TSX to JS using Babel Standalone (React automatic runtime)
   - Creates blob URLs for each transformed module
   - Generates import map: local files → blob URLs, npm packages → `esm.sh` CDN
   - Injects import map + code into iframe `srcdoc` with Tailwind CDN
   - Auto-discovers entry point: `/App.jsx`, `/App.tsx`, `/index.jsx`, or first .jsx/.tsx
   - Handles `@/` import alias (maps to root `/`)

### AI Tools

**`str_replace_editor`** (`src/lib/tools/str-replace.ts`):
- `view`: View file contents with line numbers (optionally with range)
- `create`: Create new file (auto-creates parent directories)
- `str_replace`: Replace all occurrences of exact string match
- `insert`: Insert text at specific line number
- `undo_edit`: Not supported (returns error message)

**`file_manager`** (`src/lib/tools/file-manager.ts`):
- `rename`: Move/rename files or directories (auto-creates parent dirs)
- `delete`: Delete files or directories (recursive)

### Authentication & Persistence

- **JWT-based sessions** (`src/lib/auth.ts`): 7-day tokens stored in httpOnly cookies
- **Anonymous work tracking** (`src/lib/anon-work-tracker.ts`): Stores messages/files in sessionStorage to transfer to account on signup
- **Database schema** (`prisma/schema.prisma`):
  - `User`: email, password (bcrypt hashed)
  - `Project`: belongs to User (optional), stores `messages` (JSON array), `data` (serialized VFS as JSON)
- **Server actions** (`src/actions/`): `create-project`, `get-projects`, `get-project`

### Mock Provider

When `ANTHROPIC_API_KEY` is not set, app uses `MockLanguageModel` (`src/lib/provider.ts`):
- Generates static Counter/Form/Card components based on user prompt keywords
- Simulates multi-step tool calls (create component → enhance → create App.jsx → finish)
- Limits to 4 steps to avoid repetition (real provider uses 40 steps)

## Import Alias

All local imports use `@/` alias (maps to `src/` in tsconfig, `/` in VFS runtime):
```tsx
import Counter from '@/components/Counter'  // Correct
import Counter from './components/Counter'  // Avoid
```

## Testing Strategy

- **Unit tests:** Vitest + React Testing Library
- **Test location:** Co-located with source in `__tests__` directories
- **Coverage:** VFS operations, context hooks, JSX transformer, React components
- **Run single suite:** `npm test -- src/lib/__tests__/file-system.test.ts`

## Important Constraints

1. **No Real Filesystem:** All code generation happens in VFS, never write to disk during generation
2. **Entry Point Convention:** AI must create `/App.jsx` as default export for preview to work
3. **Tailwind Only:** Generated components should use Tailwind classes, not inline styles
4. **Import Maps:** Preview relies on browser import maps (requires modern browsers with `importmap` support)
5. **Security:** Preview iframe is sandboxed with `allow-scripts allow-same-origin allow-forms`
6. **AI Prompt:** System prompt in `src/lib/prompts/generation.tsx` instructs AI to use `@/` imports and create `/App.jsx`

## Database Migrations

**Note:** The database schema is defined in `prisma/schema.prisma`. Reference it anytime you need to understand the structure of data stored in the database.

When modifying `prisma/schema.prisma`:
```bash
npx prisma migrate dev --name descriptive_name
npx prisma generate  # Regenerate client
```

Prisma client is generated to `src/generated/prisma` (not default `node_modules/.prisma`).

## Environment Variables

Optional `.env` file:
```
ANTHROPIC_API_KEY=sk-ant-...      # Optional, uses mock provider if missing
JWT_SECRET=your-secret-key        # Defaults to 'development-secret-key'
```

## Component Preview Debugging

If preview doesn't render:
1. Check browser console in iframe (right-click iframe → Inspect)
2. Verify `/App.jsx` exists and has default export
3. Check import map in Network tab (blob: URLs should resolve)
4. Look for Babel transform errors in `jsx-transformer.ts`
5. Verify Tailwind CDN loaded (`<script src="https://cdn.tailwindcss.com">`)
