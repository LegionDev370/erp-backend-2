---
paths:
  - "src/**/*.ts"
---

# Kod uslubi

- Nisbiy import'da `.ts` kengaytmasini yoz: `import { db } from "../prisma/db.ts"`. Kengaytmasiz import `tsc` dan ham, `npm run dev` dan ham o'tadi, lekin build'dan keyin `ERR_MODULE_NOT_FOUND` beradi.
- Faqat tip kerak bo'lsa `import type` yoz, `verbatimModuleSyntax` shuni talab qiladi.
- Rol, maosh turi va status uchun `string` emas, `src/types/employees.type.ts` dagi tiplarni ishlat. Shunda xato yozilgan nomni TypeScript ushlaydi.
- `any` va `@ts-ignore` qo'shma, aniq tip yoz.
- Alohida ishga tushadigan faylda (server, seed) birinchi import `config/env.ts` bo'lsin, chunki ba'zi modullar `process.env` ni import paytida o'qiydi.
- Yangi env o'zgaruvchi qo'shilsa, nomini `.env.example` ga ham yoz.
- Format: 2 ta bo'sh joy, qo'sh tirnoq, nuqta-vergul, ko'p qatorli ro'yxat oxirida vergul. Formatter o'rnatilmagan, o'zing rioya qil.
- Fayl nomlari: `<nom>.route.ts`, `<nom>.controller.ts`, `<nom>.service.ts`, `<nom>.type.ts`.
- `employeer`, `Employess` kabi eski nomlarni so'ralmasdan o'zgartirma.
- Service'dagi xato xabarlari o'zbekcha.
- Izohni faqat sababi koddan ko'rinmaydigan joyga yoz: o'zbekcha va qisqa.
