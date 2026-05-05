# FinTrack — Web client (React)

Mobile app-тай ижил функцтэй хариу үзүүлэгч (responsive) web client.
React + Vite + TypeScript + Tailwind CSS + Recharts.

## Дэлгэцүүд

| Замчилгаа | Тайлбар |
|-----------|---------|
| `/login`, `/register` | Нэвтрэх / бүртгүүлэх |
| `/` | Нүүр (баланс, гүйлгээ, ангилалын pie chart) |
| `/transactions` | Гүйлгээний жагсаалт + шинэ гүйлгээ нэмэх |
| `/ai-chat` | AI санхүүгийн чат (хэрэглэгчийн хуулга context-той) |
| `/ai-analysis` | Банкны хуулга оруулмагц AI structured анализ + графикууд |
| `/settings` | Профайл / валют / гарах |

## AI

Бүх AI ажил backend-д хийгдэнэ (Go + Python parser). Web нь:
- `/ai/chat` endpoint-руу мессеж илгээнэ
- `/ai/analysis` endpoint-руу банкны хуулга upload хийнэ → JSON → recharts-аар чарт зурна

## Эхлүүлэх

```bash
cp .env.example .env
# VITE_API_BASE_URL-ыг хэрэгцээтэй backend-руу заана. Default: localhost:8080
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Mobile vs Web

- Mobile (Expo, `Diploma-Frontend`) ба web (`Diploma-Web`) ижил backend (Go) дээр ажиллана.
- AI-тай холбоотой бүхэн backend-д. Frontend нь зөвхөн API дуудна.
- Charts: react-native-svg → recharts (web).
