# Notiq-Kids Backend (Mustaqil NestJS · Port 8000)

Auth (RBAC: SuperAdmin, Logoped, Ota-ona, O‘quvchi), foydalanuvchilar, o‘quvchi progressi, real-vaqt WebSocket (`/ws/realtime`), Gemini AI (o‘zbekcha TTS, transkripsiya, talaffuz baholash, chat) va Jonli Ovozli Suhbat (`/ws/live`) modullarini o‘z ichiga olgan to‘liq mustaqil NestJS backend.

## Ishga tushirish (Localhost)

```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```

Server manzili: **[http://localhost:8000](http://localhost:8000)**
Sog‘liq tekshiruvi: **[http://localhost:8000/api/health](http://localhost:8000/api/health)**

## `.env` sozlamalari
`backend/.env` faylini ochib o‘zingizning qiymatlaringizni kiriting:
```env
PORT=8000
MONGODB_URI=mongodb://127.0.0.1:27017/nutqmedia
CORS_ORIGIN=http://localhost:3000
GEMINI_API_KEY="SIZNING_GEMINI_API_KALITINGIZ"
SUPERADMIN_EMAIL="SIZNING_SUPERADMIN_EMAILINGIZ"
SUPERADMIN_PASSWORD="SIZNING_SUPERADMIN_PAROLINGIZ"
```

> **MongoDB haqida:** Backend avval `MONGODB_URI` (`nutqmedia`) bazasiga ulanadi. Agar kompyuteringizda MongoDB yoqilmagan bo‘lsa, xato bermasdan avtomatik `.data/` lokal zaxira rejimida ishlaydi.

## Buyruqlar
- `npm run start:dev` — NestJS serverni `8000`-portda avtomatik qayta yuklash (`watch`) bilan ishga tushiradi
- `npm start` — NestJS serverni oddiy rejimda ishga tushiradi
- `npm run lint` — TypeScript tekshiruvi (`tsc --noEmit`)
