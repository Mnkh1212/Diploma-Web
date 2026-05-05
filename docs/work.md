# FinTrack Web — Ажлын бүртгэл (Work Log)

## Төслийн тодорхойлолт
**Сэдэв:** Хиймэл оюун ухаанд суурилсан хувийн санхүүгийн хяналт ба зөвлөмжийн систем — Web client
**Repo:** Mnkh1212/Diploma-Web
**Backend:** Mnkh1212/Diploma-Backend
**Mobile:** Mnkh1212/Diploma-Frontend (React Native + Expo)

---

## 2026-05-05 — Web client бүтээгдсэн (v1.0.0)

Mobile app (React Native)-тай ижил үндсэн функцтэй responsive web client.

### Tech Stack

| Layer | Технологи |
|---|---|
| Framework | React 18.3 + Vite 5.4 |
| Language | TypeScript 5.6 (strict mode) |
| Styling | Tailwind CSS 3.4 (Figma-based dark theme) |
| Routing | React Router 6.27 |
| HTTP | Axios 1.7 (token-aware interceptor) |
| Charts | Recharts 2.13 (PieChart, BarChart) |
| State | React Context (AuthContext) |

### Дэлгэцүүд (7)

| Зам | Тайлбар |
|---|---|
| `/login` | Email + нууц үгээр нэвтрэх |
| `/register` | Шинэ хэрэглэгч бүртгүүлэх |
| `/` | Dashboard — балlance, орлого/зарлага stat card, сүүлийн гүйлгээ, ангилал pie chart, дансны жагсаалт |
| `/transactions` | Гүйлгээний жагсаалт — paginated, type filter (Бүгд/Орлого/Зарлага), шинэ гүйлгээ нэмэх modal, устгах |
| `/ai-chat` | AI санхүүгийн зөвлөгчтэй чат — session sidebar, optimistic UI, новый чат + устгах |
| `/ai-analysis` | Банкны хуулга AI шинжилгээ — upload, 4 stat card (балланс/орлого/зарлага/цэвэр), орлого vs зарлага BarChart, ангилал PieChart, AI зөвлөмж, гүйлгээний дэлгэрэнгүй хүснэгт |
| `/settings` | Профайл (нэр, email, утас, валют), гарах |

### Архитектур

```
Diploma-Web/
├── src/
│   ├── config/
│   │   └── network.ts          # API host тохиргоо (env)
│   ├── context/
│   │   └── AuthContext.tsx     # JWT token + user state
│   ├── components/
│   │   ├── Layout.tsx          # Sidebar + bottom-nav layout
│   │   └── formatters.ts       # ₮ форматтай дүн / огноо
│   ├── services/
│   │   └── api.ts              # Axios client + бүх API call
│   ├── types/
│   │   └── index.ts            # User, Account, Transaction, AIChat ...
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── TransactionsPage.tsx
│   │   ├── AIChatPage.tsx
│   │   ├── AIAnalysisPage.tsx
│   │   └── SettingsPage.tsx
│   ├── App.tsx                 # Routes (Protected / PublicOnly)
│   ├── main.tsx                # Entry + AuthProvider + BrowserRouter
│   └── index.css               # Tailwind directives + custom scroll
├── index.html
├── vite.config.ts
├── tailwind.config.js          # Figma color tokens
├── postcss.config.js
├── tsconfig.json
├── package.json
└── .env.example                # VITE_API_BASE_URL
```

### Дизайн (Figma-based dark theme)

Mobile app-тай ижил палитр:
- Background: `#0D0D0D`
- Card: `#1A1A2E`
- Surface: `#16213E`
- Border: `#2A2A3E`
- Accent (green): `#00C853`
- Warning (orange): `#FF6B35`
- Danger (red): `#FF4444`
- Info (blue): `#448AFF`
- Purple: `#7C4DFF`

### Responsive

- Desktop (≥768px): vertical sidebar nav зүүн талд
- Mobile (<768px): top header + bottom nav 5 icon

### Backend integration

Web client нь `Mnkh1212/Diploma-Backend`-ийн **бүх endpoint-уудыг** ашигладаг:
- Auth: `/auth/login`, `/auth/register`, `/profile`
- Dashboard: `/dashboard`, `/expenses/summary`
- Transactions: CRUD + pagination
- Accounts / Categories
- AI Chat: chat session, send message, history
- **AI Analysis: `/ai/analysis` (multipart upload), `/ai/analyses` history**

### AI зарчим

**Бүх AI ажил backend-д хийгдэнэ.** Web нь зөвхөн API дуудна:
- AI Chat — `POST /ai/chat` (чатын history-тай хамт Gemini-руу backend дамжуулна)
- AI Analysis — `POST /ai/analysis` (банкны хуулга → Python parser → Gemini → structured JSON)

Web дээр Gemini-ийн SDK эсвэл API key байхгүй — энэ нь security & cost-ийн талаасаа аюулгүй.

### Эхлүүлэх

```bash
cp .env.example .env
# VITE_API_BASE_URL-ыг тохируул (default: http://localhost:8080/api/v1)
npm install
npm run dev
```

Default port: `5173`.

Production build:
```bash
npm run build
npm run preview
```

---

## Дараагийн алхам

- [ ] Бусад дэлгэц нэмэх: Budgets, Statistics, Scheduled Payments, Notifications
- [ ] Mobile app-тай ижил Эрүүл хэлний (i18n) дэмжлэг (MN/EN)
- [ ] Light theme toggle
- [ ] PWA support (offline, installable)
- [ ] Cypress / Playwright E2E test
- [ ] CI/CD (Vercel / Netlify deploy)
