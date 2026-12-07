# Notiq-Kids — Bolalar nutqini rivojlantirish platformasi

Boshlang‘ich sinf o‘quvchilari uchun nutq o‘stirish, 2 bosqichli talaffuz mashqlari, 30 soniyalik audio qizdirish, logopedik diagnostika, real-vaqt kuzatuv hamda Gemini AI (o‘zbekcha ovoz, transkripsiya, jonli suhbat va logoped chatboti) ta’lim platformasi.

---

## Localhostda ishga tushirish (Backend: 8000 · Frontend: 3000)

Loyiha mustaqil **NestJS backend** (`/backend` — `8000`-port) va **React + Vite frontend** (`3000`-port) ko‘rinishida ishga tushishga to‘liq tayyor.

### 1. Talablar
- **Node.js** v18+ ([nodejs.org](https://nodejs.org))
- **MongoDB** (ixtiyoriy): `mongodb://127.0.0.1:27017/nutqmedia` (MongoDB ishlamagan bo‘lsa, backend avtomatik lokal zaxira rejimiga o‘tadi)

### 2. Muhit fayllarini sozlash (`.env` va `.env.local`)

#### Backend (`/backend/.env`)
```bash
cp backend/.env.example backend/.env
```
`backend/.env` ichiga o‘zingizning qiymatlaringizni kiriting:
```env
PORT=8000
MONGODB_URI=mongodb://127.0.0.1:27017/nutqmedia
CORS_ORIGIN=http://localhost:3000
GEMINI_API_KEY="SIZNING_GEMINI_API_KALITINGIZ"
SUPERADMIN_EMAIL="SIZNING_SUPERADMIN_EMAILINGIZ"
SUPERADMIN_PASSWORD="SIZNING_SUPERADMIN_PAROLINGIZ"
```

#### Frontend (`/.env.local`)
```bash
cp .env.example .env.local
```
`/.env.local` ichida frontend manzili tayyor belgilangan:
```env
VITE_API_URL=http://localhost:8000
```

### 3. Mustaqil NestJS Backendni ishga tushirish (`http://localhost:8000`)
Birinchi terminalda:
```bash
cd backend
npm install
npm run start:dev
```
Backend ishga tushgach quyidagi manzilda faol bo‘ladi:
- REST API: `http://localhost:8000/api`
- Sog‘liq tekshiruvi: `http://localhost:8000/api/health`
- WebSocket (rol sinxronizatsiyasi): `ws://localhost:8000/ws/realtime`
- WebSocket (Jonli ovozli AI): `ws://localhost:8000/ws/live`

### 4. Frontendni ishga tushirish (`http://localhost:3000`)
Ikkinchi terminalda (mustaqil `/frontend` papkasida):
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
Brauzerda oching: **[http://localhost:3000](http://localhost:3000)**

*(Vite dev server barcha `/api/*` va `/ws/*` so‘rovlarini avtomatik `http://localhost:8000` dagi NestJS backendga yo‘naltiradi. Shuningdek, ildiz papkadan `npm run dev:frontend` bilan ham ishga tushirish mumkin.)*

---

## Mavjud buyruqlar

| Buyruq | Vazifasi |
| :--- | :--- |
| `cd backend && npm run start:dev` | Mustaqil NestJS backendni `8000`-portda ishga tushiradi |
| `npm run dev:frontend` | Vite frontendni `3000`-portda (`:8000` ga proxy bilan) ishga tushiradi |
| `npm run dev:backend` | Ildiz papkadan turib NestJS backendni `8000`-portda ishga tushiradi |
| `npm run dev` | Yagona birlashgan server (NestJS + Vite) `3000`-portda (AI Studio preview rejimi) |
| `npm run build` | Frontendni ishlab chiqarish uchun yig‘adi (`dist/`) |
| `npm run lint` | TypeScript tekshiruvi (`tsc --noEmit`) |

---

## React Native (`/mobile`) ilovasini 8000-portga ulash
`mobile/.env.example` dan `mobile/.env` yaratib, `EXPO_PUBLIC_API_URL=http://localhost:8000` (yoki telefonda test qilish uchun kompyuteringizning lokal IP manzili `http://192.168.x.x:8000`) ko‘rsating.
