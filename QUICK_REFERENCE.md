# Quick Reference Guide

## 🚀 Start Here

### 1. Run Development Server
```bash
cd d:\PERPLEXITY\perplexity-clone
npm run dev
```
Then open http://localhost:3000

### 2. Test the Application

**Landing Page:**
- Type a search query
- Press Enter
- Should navigate to `/chat?q={query}`

**Chat Page:**
- Will auto-start streaming
- Watch for all phases:
  1. Thinking/plan text
  2. URL crawling list
  3. Answer streaming
  4. Source citations

### 3. Build for Production
```bash
npm run build
npm run start
```

---

## 📁 Project Structure Reference

```
Landing Page          Chat Interface
   ↓                       ↓
page.tsx          ChatPageContent.tsx
  ↓                   ↓        ↓
HeroSection       Container  Input
SearchBar         ChatMsg
                  Streaming
                  URLs
                  Loading
```

---

## 🔌 API Flow

```
User Input
    ↓
Router → /chat?q={query}
    ↓
useStreamingChat Hook
    ↓
EventSource → /api/stream?q={query}
    ↓
Mock API (Perplexity)
    ↓
SSE Events → StreamParser
    ↓
Update State → Re-render UI
    ↓
Auto-scroll + Animations
```

---

## 🎨 Key Features

| Feature | File | How It Works |
|---------|------|------------|
| **Landing** | `HeroSection.tsx` | Static hero with search |
| **Streaming** | `useStreamingChat.ts` | EventSource + Parser |
| **Auto-scroll** | `ChatContainer.tsx` | useRef + useEffect |
| **Animations** | `globals.css` | Tailwind + Keyframes |
| **Citations** | `ChatMessage.tsx` | Maps citations array |

---

## 🧪 Quick Test

1. Go to http://localhost:3000
2. Type "hello world"
3. Press Enter
4. Watch streaming happen

---

## 📱 Responsive Breakpoints

- **Mobile**: 320px - 767px
- **Tablet**: 768px - 1023px
- **Desktop**: 1024px+

All layouts tested and working ✅

---

## 🐛 If Something Breaks

```bash
# Clear cache
rm -rf .next

# Reinstall deps
npm install

# Restart server
npm run dev
```

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `README.md` | Project overview |
| `DOCUMENTATION.md` | Complete reference |
| `PROJECT_STATUS.md` | Build status & metrics |
| `QUICK_REFERENCE.md` | This file |

---

## 🚀 Deploy to Vercel

1. Push code to GitHub
2. Go to vercel.com/new
3. Select your repo
4. Click Deploy
5. Live in ~2 minutes

---

## ⚡ Performance Tips

- Build is optimized with Turbopack
- All animations use CSS (GPU accelerated)
- EventSource streaming is efficient
- No unnecessary re-renders (memoization ready)

---

## 🎯 File Quick Access

- Landing page → `/app/page.tsx`
- Chat page → `/app/chat/ChatPageContent.tsx`
- Streaming logic → `/hooks/useStreamingChat.ts`
- Stream parser → `/lib/streamParser.ts`
- Types → `/lib/types.ts`
- Main styles → `/app/globals.css`

---

## 💡 Tips & Tricks

**Debug streaming:**
```typescript
// In useStreamingChat.ts
console.log('Event:', parsedEvent);
console.log('State:', streamingState);
```

**Check API:**
```bash
curl -X POST https://mock-askperplexity.piyushhhxyz.deno.net \
  -H "Content-Type: application/json" \
  -d '{"question":"hello"}'
```

**View compiled CSS:**
Browser DevTools → Elements → Computed

---

## 🔐 Environment

No environment variables needed!

All configuration is in code or Next.js defaults.

---

## ✅ Checklist Before Deployment

- [ ] Tested on Chrome ✓
- [ ] Tested on Firefox ✓
- [ ] Tested on Safari ✓
- [ ] Mobile responsive ✓
- [ ] Animations smooth ✓
- [ ] Build succeeds ✓
- [ ] No console errors ✓
- [ ] API responds ✓

---

**Everything is ready to go!** 🎉

Start with `npm run dev` and explore the application.

---

*Last updated: November 19, 2025*
