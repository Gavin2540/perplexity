# Perplexity AI Clone

A pixel-perfect Perplexity AI clone built with Next.js App Router, TailwindCSS, and streaming responses. Light mode optimized.

## 🎯 Project Overview

This is a production-ready implementation of a Perplexity AI search interface with:
- **Real-time streaming responses** using Server-Sent Events (SSE)
- **Progressive plan/thinking display**
- **URL crawling animation** showing sources being researched
- **Word-by-word answer streaming** with typing effect
- **Source citations** with metadata (title, domain, favicon)
- **Responsive design** for mobile, tablet, and desktop
- **Smooth animations** and transitions throughout

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Navigate to the project:**
```bash
cd d:\PERPLEXITY\perplexity-clone
```

2. **Install dependencies (already done):**
```bash
npm install
```

3. **Run the development server:**
```bash
npm run dev
```

4. **Open in browser:**
Navigate to `http://localhost:3000`

## 📁 Project Structure

```
perplexity-clone/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── layout.tsx               # Root layout
│   ├── chat/
│   │   ├── page.tsx            # Chat page wrapper (with Suspense)
│   │   └── ChatPageContent.tsx  # Chat page content (uses hooks)
│   └── api/
│       └── stream/
│           └── route.ts         # SSE streaming API endpoint
├── components/
│   ├── landing/
│   │   ├── HeroSection.tsx      # Landing page hero
│   │   └── SearchBar.tsx        # Search input component
│   └── chat/
│       ├── ChatContainer.tsx    # Message container with auto-scroll
│       ├── ChatMessage.tsx      # Individual message component
│       ├── ChatInput.tsx        # Input bar (sticky bottom)
│       ├── StreamingResponse.tsx # Streaming response display
│       ├── URLCrawlingList.tsx  # URL fetching animation
│       └── LoadingStates.tsx    # Loading/thinking states
├── hooks/
│   └── useStreamingChat.ts      # Custom hook for chat logic
├── lib/
│   ├── types.ts                 # TypeScript type definitions
│   └── streamParser.ts          # SSE event parser
├── app/globals.css              # Global styles + animations
└── package.json
```

## 🔧 Architecture

### Streaming Flow

1. **User submits question** → Navigation to `/chat?q={query}`
2. **Chat component receives query** → Calls `sendMessage()`
3. **EventSource opens** → `/api/stream?q={query}`
4. **API streams events:**
   - `plan` - Thinking/planning updates
   - `search_urls` - List of URLs to search
   - `url_status` - Individual URL crawling status
   - `answer_chunk` - Progressive answer text
   - `citations` - Final source citations
   - `done` - Stream completion

### Components

**useStreamingChat Hook**
- Manages messages state
- Opens EventSource connection
- Parses streaming events
- Handles auto-scroll on new messages
- Manages error states

**StreamingResponse Component**
- Displays current streaming phase
- Shows URL crawling animation
- Renders answer with typing effect
- Displays loading states

**ChatContainer Component**
- Auto-scrolls to latest message
- Shows empty state initially
- Renders all messages with smooth fade-in

## 🎨 Animations

The application includes smooth animations for:
- **Fade-in animations** (300ms) on all new elements
- **Pulse loader** for loading indicators
- **Typing cursor** during answer streaming
- **URL list animation** with staggered reveals
- **Smooth scroll behavior** when navigating

All animations use Tailwind CSS and CSS keyframes.

## 🌐 API Integration

### API Endpoint

The application connects to: `https://mock-askperplexity.piyushhhxyz.deno.net`

**POST endpoint expects:**
```json
{
  "question": "What is artificial intelligence?"
}
```

**Response format (Server-Sent Events):**
Each event is sent as a separate SSE message

## 🧪 Testing Checklist

Before deployment, verify:

- [ ] **Landing Page**
  - [ ] Hero section displays correctly
  - [ ] Search bar is functional
  - [ ] Navigation to chat works on search submit

- [ ] **Chat Interface**
  - [ ] Messages render with avatars
  - [ ] Input bar stays at bottom while scrolling
  - [ ] "New Chat" button works and resets state
  - [ ] Auto-scroll activates during streaming

- [ ] **Streaming Behavior**
  - [ ] Plan text appears first
  - [ ] URL list appears after plan
  - [ ] URLs animate in with staggered timing
  - [ ] Answer text streams word-by-word
  - [ ] Typing cursor appears during streaming
  - [ ] Source citations appear after answer

- [ ] **Animations**
  - [ ] Fade-in animations are smooth (60fps)
  - [ ] Scroll animations work properly
  - [ ] Loader pulse is continuous
  - [ ] No jank or lag

- [ ] **Responsive Design**
  - [ ] Mobile (320px): Stacked layout, full-width inputs
  - [ ] Tablet (768px): Adjusted spacing
  - [ ] Desktop (1024px+): Full layout with max-width

- [ ] **Error Handling**
  - [ ] Network errors display gracefully
  - [ ] Stream interruptions handled
  - [ ] Empty responses handled

## 📦 Build & Deploy

### Local Build

```bash
npm run build
npm run start
```

### Deploy to Vercel

1. **Push to GitHub:**
```bash
git add .
git commit -m "Initial Perplexity AI clone"
git push
```

2. **Import to Vercel:**
- Visit https://vercel.com/import
- Select your GitHub repository
- Click Deploy

## 🔨 Available Scripts

- `npm run dev` - Start development server (port 3000)
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 📱 Browser Support

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support (iOS 14+)

## 🎯 Key Features Implemented

✅ **Landing Page**
- Clean hero section with centered search
- Quick suggestion cards
- Smooth transitions

✅ **Chat Interface**
- Sticky input bar at bottom
- Auto-scrolling during streaming
- Message history with avatars
- New Chat button

✅ **Streaming**
- Server-Sent Events (SSE) implementation
- Incremental event parsing
- Progressive UI updates

✅ **Loading States**
- Plan/thinking text animation
- URL crawling animation with icons
- Typing effect for answers
- Smooth transitions between states

✅ **Source Citations**
- Clickable citation cards
- Domain and title display
- Favicon support
- Hover effects

✅ **Responsive Design**
- Mobile-optimized layout
- Touch-friendly buttons (48px min)
- Full-width on mobile
- Adaptive font sizes

✅ **Animations**
- Fade-in animations (300ms)
- Pulse loader
- Smooth scroll
- Typing cursor

## 📝 Notes

- All animations use CSS for better performance
- Components are fully type-safe with TypeScript
- State management is handled with React hooks
- Streaming is handled with native EventSource API

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
