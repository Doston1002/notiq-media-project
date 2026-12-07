# Notiq-Kids Frontend (React 19 + Vite + Tailwind CSS)

Mustaqil veb frontend loyihasi (**3000-port**). Barcha `/api/*` va `/ws/*` so‘rovlari avtomatik **8000-port**dagi NestJS backendga yo‘naltiriladi.

## Ishga tushirish (Localhost)

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Brauzerda oching: **[http://localhost:3000](http://localhost:3000)**

## Muhit o‘zgaruvchisi (`.env.local`)
```env
VITE_API_URL=http://localhost:8000
```

## Buyruqlar
- `npm run dev` — Vite dev serverni `3000`-portda ishga tushiradi
- `npm run build` — Production uchun `dist/` papkasini yig‘adi
- `npm run preview` — Yig‘ilgan `dist/` ni `3000`-portda ko‘rish
- `npm run lint` — TypeScript tekshiruvi (`tsc --noEmit`)
