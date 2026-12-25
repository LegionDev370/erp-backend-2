# ZARBA ERP backend

O'quv markazi uchun ERP API: Express 5, TypeScript 7 (ESM), PostgreSQL, Prisma 8.

- Frontend alohida repoda: `../erp-frontend`. U API qaytaradigan maydon nomlariga tayanadi, shuning uchun javob shakli o'zgarsa, buni foydalanuvchiga ayt.
- `README.md` eskirgan va boshqa loyihani tasvirlaydi. Unga tayanma.

## Buyruqlar

| Buyruq | Vazifasi |
|---|---|
| `npx tsc --noEmit` | Tiplarni tekshiradi (1-2 soniya). Har bir o'zgarishdan keyin ishlat |
| `npm run dev` | Serverni hot-reload bilan ishga tushiradi, Swagger `/api-docs` da |
| `npm run build` | Contract'ni yangilaydi va `dist/` ga yig'adi |
| `npm run contract:emit` | `contract.prisma` dan `contract.json` va `contract.d.ts` ni yaratadi |
| `npm run db:init` | Bazaga faqat yetishmayotgan narsani qo'shadi |
| `npm run db:update` | Bazani contract'ga to'liq moslaydi, ustun yoki jadvalni o'chirishi mumkin |
| `npm run db:verify` | Baza contract'ga mosligini tekshiradi |

## Tuzilishi

So'rov `src/routes`, `src/middlewares`, `src/controllers`, `src/services` tartibida o'tadi. Barcha yo'llar `/api/v1` ostida.

- `src/server.ts`: Express sozlamalari, umumiy xato handleri, ishga tushirish
- `src/config/roles.ts`: qaysi amalga qaysi rol ruxsat oladi
- `src/prisma/contract.prisma`: baza sxemasining yagona manbasi
- `src/docs/swagger.ts`: OpenAPI hujjati, qo'lda yoziladi
- `src/seeds`: super admin (server har ishga tushganda) va test xodimlar (qo'lda)

## Prisma 8

Bu yerda Prisma'ning eski API'si yo'q: `prisma.employee.findMany()`, `@prisma/client`, `schema.prisma` va `prisma migrate dev` ishlamaydi.

- So'rovlar `db.orm.public.<Model>` orqali yoziladi. Namuna: `src/services/employeer.service.ts`.
- Sxemani o'zgartirish: `contract.prisma` ni tahrirla, `npm run contract:emit` ni ishlat, keyin `npx prisma db update --dry-run` natijasini foydalanuvchiga ko'rsat.
- `contract.json`, `contract.d.ts` va `migrations/` ni qo'lda tahrirlama, ularni Prisma CLI yaratadi.
- `db:init` faqat qo'sha oladi. Ustun turi yoki majburiyligi o'zgarsa, xato beradi. Nom yoki `@@check` ro'yxati (masalan, yangi rol) o'zgarsa yoki ustun olib tashlansa, eskisini xabarsiz qoldiradi va `db:verify` ham sezmaydi. Bularga `db:update` kerak.
- Ustun nomi o'zgarsa, `npx prisma db update --rename Employee.eski:Employee.yangi` ishlat. Bayroqsiz Prisma eski ustunni ma'lumoti bilan o'chirmoqchi bo'ladi.

## Ehtiyot bo'l

- `POST /auth/employees/register` haqiqiy SMS va email yuboradi. Sinash uchun uni chaqirma, xavfsiz yo'li `.claude/rules/testing.md` da.
- Server har ishga tushganda `.env` dagi bazaga ulanadi va super admin bo'lmasa, uni yaratadi.
- Development'da `.env` terminaldagi qiymatlardan ustun turadi (`src/config/env.ts`). Shuning uchun `ESKIZ_URL=... npm run dev` baribir haqiqiy Eskiz'ga ulanadi.
- `.env` ni o'qish taqiqlangan. O'zgaruvchi nomlarini `.env.example` dan ol.

## Git

- Commit xabari inglizcha, conventional commits uslubida: `feat: add ...`, `fix: return 401 ...`.
- Yangi ish uchun `feat/...` ko'rinishidagi branch och.
