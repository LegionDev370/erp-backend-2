---
paths:
  - "src/**/*.ts"
---

# O'zgarishni tekshirish

Loyihada avtomatik test, linter va CI yo'q. So'ralmasa, ularni qo'shma.

1. Har bir o'zgarishdan keyin `npx tsc --noEmit`.
2. Import yoki paketlar o'zgarsa, `npm run build` ham.
3. Endpoint o'zgarsa, uni haqiqiy so'rov bilan sina: to'g'ri so'rov, tokensiz (401), ruxsatsiz rol (403), noto'g'ri ma'lumot (400).

Javobda nimani tekshirganingni va nimani tekshira olmaganingni ayt.

## Test xodimlar

`npx tsx src/seeds/test-employees.seeds.ts` 20 ta xodim yaratadi va SMS yubormaydi. Loginlar `test01` dan `test20` gacha, parol shu faylda. Masalan, `test01` BRANCH_MANAGER, `test03` ADMIN, `test08` TEACHER.

Seed `.env` dagi bazaga yozadi, shuning uchun oldin foydalanuvchidan so'ra.

## SMS va emailga tegadigan kod

Yig'ilgan serverni `.env` yo'q papkadan ishga tushir. Shunda haqiqiy kalitlar yuklanmaydi, unutilgan o'zgaruvchi esa haqiqiy SMS o'rniga xato beradi:

```bash
npm run build
LOYIHA="$PWD"
cd "$(mktemp -d)"
PORT=3100 DATABASE_URL="<sinov bazasi>" \
  SUPERADMINLOGIN=root SUPERADMINPASSWORD=root SUPERADMINPHONE=+998000000000 \
  JWT_ACCESS_SECRET=a JWT_REFRESH_SECRET=b \
  ESKIZ_URL=http://127.0.0.1:9999 \
  node "$LOYIHA/dist/server.js"
```

- `<sinov bazasi>` alohida bo'sh baza. Sxemasini `DATABASE_URL="<sinov bazasi>" npm run db:init` yaratadi.
- 9999-portda kichik soxta server kerak: `POST /auth/login` ga `{ "data": { "token": "x" } }`, `POST /message/sms/send` ga `{}` qaytarsin.
- Register'ni `email` siz chaqir. Emailni ham sinash kerak bo'lsa, `SMTP_HOST` va `SMTP_PORT` ni soxta SMTP serverga qarat.
