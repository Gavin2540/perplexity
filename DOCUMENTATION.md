# Perplexity AI Clone - Project Documentation

## Complete Implementation Guide

This document provides a comprehensive overview of the Perplexity AI Clone project, including architecture, file structure, and key design decisions.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [File Structure](#file-structure)
3. [Component Breakdown](#component-breakdown)
4. [Streaming Implementation](#streaming-implementation)
5. [State Management](#state-management)
6. [Styling & Animations](#styling--animations)
7. [API Integration](#api-integration)
8. [Deployment Guide](#deployment-guide)
9. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

The application follows a client-server architecture with Server-Sent Events (SSE) for real-time streaming:

```
┌─────────────────────────────────────────────────┐
│         Frontend (Next.js App Router)            │
├─────────────────────────────────────────────────┤
│ Landing Page     │ Chat Interface              │
│  ├─ Hero         │  ├─ ChatContainer           │
│  ├─ SearchBar    │  ├─ ChatMessage             │
│  └─ CTA          │  ├─ StreamingResponse       │
│                  │  ├─ URLCrawlingList         │
│                  │  ├─ LoadingStates           │
│                  │  └─ ChatInput (Sticky)      │
└─────────────────────────────────────────────────┘
                      │
                      ↓ EventSource
         ┌──────────────────────────┐
         │   API Route (/stream)     │
         │  - Handles SSE            │
         │  - Proxies to Mock API    │
         └──────────────────────────┘
                      │
                      ↓
         ┌──────────────────────────┐
         │   Mock Perplexity API     │
         │  Returns streaming events │
         └──────────────────────────┘
```

### Data Flow

1. **User Action**: User enters search query and presses Enter
2. **Navigation**: Router navigates to `/chat?q={query}`
3. **Hook Initialization**: `useStreamingChat` hook initializes
4. **Message Send**: `sendMessage()` function called with query
5. **EventSource**: Opens connection to `/api/stream?q={query}`
6. **Streaming**: Mock API streams events progressively
7. **State Update**: Each event updates `streamingState`
8. **UI Render**: Components re-render with latest state
9. **Auto-scroll**: Chat container auto-scrolls to bottom
10. **Completion**: Stream closes, messages persisted in state

---

## File Structure

### `/app`
Application routes and layouts.

**page.tsx**
- Landing page component
- Renders `HeroSection` component
- Entry point for new users

**layout.tsx**
- Root layout wrapper
- Metadata configuration
- Common styling

**chat/page.tsx**
- Chat page with Suspense boundary
- Prevents hydration errors with `useSearchParams`

**chat/ChatPageContent.tsx**
- Actual chat page content
- Manages search params and initialization
- Uses streaming chat hook

**api/stream/route.ts**
- Streaming API endpoint
- Handles GET and POST requests
- Proxies to mock Perplexity API
- Formats response as SSE

### `/components`
Reusable UI components organized by feature.

**landing/HeroSection.tsx**
- Main landing page section
- Features title, description, and search bar
- Quick suggestion cards

**landing/SearchBar.tsx**
- Reusable search input component
- Handles form submission
- Navigates to chat with query

**chat/ChatContainer.tsx**
- Scrollable message container
- Auto-scroll to bottom on new messages
- Empty state display
- Renders message list and streaming response

**chat/ChatMessage.tsx**
- Individual message display component
- Different styling for user vs assistant
- Renders source citations if available
- Shows avatars with icons

**chat/StreamingResponse.tsx**
- Wrapper for streaming UI elements
- Displays URL crawling list during search
- Shows loading/answer states

**chat/URLCrawlingList.tsx**
- Shows list of URLs being crawled
- Staggered animation for each URL
- Loading spinner and status icons
- Domain display

**chat/LoadingStates.tsx**
- Plan/thinking text display
- Streaming answer text with cursor
- Error state display
- Conditional rendering based on phase

**chat/ChatInput.tsx**
- Fixed position input bar
- Form submission handling
- Disabled state during streaming
- Send button with icon

### `/hooks`
Custom React hooks for business logic.

**useStreamingChat.ts**
- Manages chat messages and streaming state
- Opens/closes EventSource connections
- Parses streaming events
- Handles error states
- Provides `newChat()` for resetting state

### `/lib`
Utilities and type definitions.

**types.ts**
- TypeScript interfaces for all data structures
- `StreamingState` - Current streaming status
- `Message` - Chat message data
- `Citation` - Source reference data
- `URLStatus` - URL crawling status
- `APIEvent` - Streaming event structure

**streamParser.ts**
- SSE event parsing logic
- State update functions
- Initial state constant
- Event type handling

### `/styles`
Global styling.

**globals.css**
- Tailwind CSS directives
- Custom animations (fade-in, pulse)
- Scroll behavior configuration
- Theme variables

---

## Component Breakdown

### HeroSection Component

```typescript
// Purpose: Landing page display
// Location: components/landing/HeroSection.tsx
// Features:
// - Large centered heading
// - Search bar integration
// - Quick suggestion cards
// - Responsive layout

// Usage:
import { HeroSection } from '@/components/landing/HeroSection';
export default function Home() {
  return <HeroSection />;
}
```

### ChatContainer Component

```typescript
// Purpose: Main chat display area
// Location: components/chat/ChatContainer.tsx
// Features:
// - Auto-scroll to bottom
// - Message history rendering
// - Smooth fade-in animations
// - Empty state display

// Props:
interface ChatContainerProps {
  messages: Message[];
  streamingState: StreamingState;
  isStreaming: boolean;
}
```

### ChatInput Component

```typescript
// Purpose: Sticky input bar
// Location: components/chat/ChatInput.tsx
// Features:
// - Form submission
// - Loading state disabled input
// - Submit button with icon
// - Fixed position at bottom

// Props:
interface ChatInputProps {
  onSubmit: (message: string) => void;
  isLoading: boolean;
}
```

---

## Streaming Implementation

### SSE (Server-Sent Events) Flow

The streaming implementation uses native EventSource API for real-time updates:

**Step 1: API Route** (`/app/api/stream/route.ts`)
```typescript
// Receives query parameter
// Makes POST request to mock API
// Streams response as SSE events
// Each line formatted as: data: {json}\n\n
```

**Step 2: Event Parsing** (`/lib/streamParser.ts`)
```typescript
// Parses incoming SSE events
// Extracts event type and data
// Returns structured APIEvent object
// Handles JSON parsing errors
```

**Step 3: State Updates** (`/hooks/useStreamingChat.ts`)
```typescript
// Receives parsed events
// Updates streamingState based on event type
// Triggers component re-renders
// Manages chat message history
```

**Step 4: UI Rendering**
```typescript
// StreamingResponse displays current phase
// ChatContainer auto-scrolls
// LoadingStates shows thinking/plan
// URLCrawlingList shows sources
// Final ChatMessage with citations
```

### Event Types

| Event Type | Purpose | Data |
|-----------|---------|------|
| `plan` | Thinking/search planning | `{text: string}` |
| `search_urls` | URLs to search | `{urls: URLStatus[]}` |
| `url_status` | Individual URL status | `{url: string, status: "crawling"\|"found", title?: string}` |
| `answer_chunk` | Answer text chunk | `{text: string}` |
| `citations` | Source citations | `{citations: Citation[]}` |
| `done` | Stream complete | `{}` |

---

## State Management

### useStreamingChat Hook

Primary state management:

```typescript
interface StreamingChatState {
  messages: Message[]              // Chat history
  streamingState: StreamingState   // Current streaming phase
  isStreaming: boolean             // Whether currently streaming
}
```

### StreamingState Phases

```typescript
type Phase = 'idle' | 'plan' | 'urls' | 'answer' | 'citations'

// Phase transitions:
idle → plan → urls → answer → citations → (complete)
```

### Message Types

```typescript
interface Message {
  id: string                      // Unique identifier
  role: 'user' | 'assistant'     // Message author
  content: string                 // Message text
  streamingState?: StreamingState // Final streaming state (assistant only)
  createdAt: Date                 // Timestamp
}
```

---

## Styling & Animations

### CSS Architecture

Uses Tailwind CSS with custom animations:

**Animations**
- `animate-fade-in` - 300ms opacity transition
- `animate-pulse` - Blinking loader effect
- `animate-spin` - Rotating spinner
- `scroll-smooth` - Smooth scrolling

**Color Scheme** (Light Mode Only)
- Background: `#ffffff`
- Text: `#171717` (near black)
- Borders: `#e5e7eb` (gray-200)
- Primary: `#3b82f6` (blue-500)
- Accent: `#a855f7` (purple-500)

### Responsive Breakpoints

```
Mobile:   320px - 768px   → Full-width, stacked
Tablet:   768px - 1024px  → Adjusted spacing
Desktop:  1024px+         → Max-width 4xl (56rem)
```

---

## API Integration

### Mock Perplexity API

**Endpoint**: `https://mock-askperplexity.piyushhhxyz.deno.net`

**Request Format**:
```json
{
  "question": "What is artificial intelligence?"
}
```

**Response**: Server-Sent Events stream with multiple events

**Example Flow**:
```
→ POST /ask with question
← Stream: {type: "plan", data: "..."}
← Stream: {type: "search_urls", data: {...}}
← Stream: {type: "url_status", data: {...}}
← Stream: {type: "answer_chunk", data: {...}}
← Stream: {type: "citations", data: {...}}
← Stream: {type: "done"}
← Connection closes
```

### Testing API Integration

Test with curl:
```bash
curl -X POST https://mock-askperplexity.piyushhhxyz.deno.net \
  -H "Content-Type: application/json" \
  -d '{"question":"What is AI?"}'
```

---

## Deployment Guide

### Vercel Deployment

1. **Prerequisites**
   - GitHub account
   - Vercel account
   - Git repository

2. **Push to GitHub**
```bash
git add .
git commit -m "Initial Perplexity AI clone"
git push origin main
```

3. **Deploy to Vercel**
   - Visit https://vercel.com/new
   - Click "Import Git Repository"
   - Select your GitHub repo
   - Click "Deploy"

4. **Environment Setup**
   - No environment variables needed
   - Vercel auto-detects Next.js
   - Automatic deployments on push

### Production Build

```bash
# Build for production
npm run build

# Start production server locally
npm run start
```

### Performance Optimization

**Already Included**:
- ✅ Image optimization
- ✅ Code splitting
- ✅ Tree shaking
- ✅ CSS minification

**Optional Enhancements**:
- Add dynamic imports for components
- Enable compression middleware
- Add cache headers
- Implement CDN for static assets

---

## Troubleshooting

### Issue: App not loading

**Solution**:
```bash
# Clear cache and reinstall
rm -rf .next node_modules package-lock.json
npm install
npm run dev
```

### Issue: EventSource connection fails

**Cause**: CORS issues or API endpoint down
**Solution**:
1. Check API endpoint status
2. Verify `/api/stream` route is accessible
3. Check browser console for errors

### Issue: Animations feel laggy

**Solution**:
- Check GPU acceleration in DevTools
- Reduce animation duration in globals.css
- Profile with Chrome DevTools Performance

### Issue: Scroll not working

**Cause**: `useRef` not properly initialized
**Solution**:
- Clear browser cache
- Hard refresh (Ctrl+Shift+R)
- Check message length

### Issue: Types not recognized

**Solution**:
```bash
# Generate TypeScript types
npm run build

# Or manually run
npx tsc --noEmit
```

---

## Development Tips

### Local Testing

1. **Test landing page**:
   - Visit http://localhost:3000
   - Type in search bar
   - Should navigate to `/chat?q={query}`

2. **Test chat page**:
   - Visit http://localhost:3000/chat?q=hello
   - Should auto-trigger streaming
   - Watch for all phases

3. **Test without query**:
   - Visit http://localhost:3000/chat
   - Should show empty state
   - Input should work normally

### Debugging

**Enable debug logging**:
```typescript
// In useStreamingChat.ts
console.log('Event received:', parsedEvent);
console.log('Streaming state:', streamingState);
```

**Monitor network requests**:
- Open DevTools Network tab
- Check `/api/stream` request
- Verify EventSource messages

### Performance Testing

```bash
# Lighthouse audit
npm run build

# Check bundle size
npm run build -- --analyze
```

---

## Future Enhancements

Potential features to add:

1. **Dark Mode**: Add `prefers-color-scheme` support
2. **History**: Save conversations with localStorage
3. **Auth**: User accounts with Supabase
4. **Custom API**: Connect to real Perplexity API
5. **Plugins**: Plugin system for extensions
6. **Voice**: Voice input/output support
7. **Export**: Export conversations as PDF
8. **Sharing**: Share conversations with links

---

## Support & Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [EventSource API](https://developer.mozilla.org/en-US/docs/Web/API/EventSource)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

**Last Updated**: November 19, 2025
**Version**: 1.0.0
**Status**: Production Ready ✅
