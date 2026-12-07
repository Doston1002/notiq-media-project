# Notiq-Kids Mobile (React Native / Expo)

Mustaqil Expo React Native mobil ilovasi (Android va iOS uchun) — **Notiq-Kids** web platformasining barcha imkoniyatlari bilan to‘liq sinxron ishlaydi.

## Asosiy imkoniyatlar
- **4 ta rol**: O‘quvchi (`student`), Ota-ona (`parent`), Logoped (`teacher`), SuperAdmin (`superadmin`).
- **4 ta til**: O‘zbek (`uz`), Русский (`ru`), English (`en`), Қарақалпақша кирилл (`kaa`).
- **To‘liq autentifikatsiya**: Parol bilan kirish, Email 6 xonali OTP kod bilan kirish, Ota-ona ro‘yxatdan o‘tishi, Parolni tiklash, Telefon orqali emailni topish, davlat kodi tanlagichi (`+998` va 11 ta davlat), SuperAdmin bootstrap.
- **Ikki kanalli jonli chat**: Ustoz ↔ Ota-ona (`teacher_parent`) va Ustoz ↔ Farzand (`teacher_student`), ovozli xabarlar (`expo-av`), bolalar va ustoz stikerlari, Ota-ona uchun bolalar xavfsizligi nazorati (faqat o‘qish rejimi), real vaqt WebSocket va o‘qilmagan xabarlar soni.
- **Ovozli uyga vazifalar**: O‘quvchi/Ota-ona ovoz yozib yuboradi, Logoped 1–5 yulduz va matn/ovozli tavsiya bilan baholaydi.
- **Barcha o‘quvchi modullari**: AI Talaffuz, 5 ta nutq o‘yini, Artikulyatsiya va sharcha nafas o‘yini, Tez aytish va 60–140 BPM metronom, 14 kunlik shaxsiy AI reja, Virtual do‘st va yulduzlar do‘koni, Audioli hikoyalar, Diagnostika, Kutubxona, AI Logoped (chat + ovozdan matnga) va Natijalar.
- **Ovoz to‘lqinli loader va shimmer skeleton**: Ilova yuklanishida, sahifa o‘tishida va AI tahlilida Notiq-Kids ovoz to‘lqinli animatsiya hamda barcha bo‘limlarda shimmer loading skeletlari.
- **Oflayn kesh**: `AsyncStorage` orqali oflayn rejimda natijalar, topshiriqlar va chat ro‘yxatini ko‘rish hamda internet qaytganda avtomatik sinxronizatsiya.

## Ishga tushirish

```bash
cd mobile
npm install
npx expo start
```

Backend manzilini sozlash uchun `EXPO_PUBLIC_API_URL` muhit o‘zgaruvchisini bering yoki Kirish sahifasidagi **Server manzili** bo‘limidan kiriting.
