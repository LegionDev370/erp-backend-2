---
paths:
  - "src/routes/**/*.ts"
  - "src/controllers/**/*.ts"
  - "src/services/**/*.ts"
  - "src/middlewares/**/*.ts"
  - "src/config/roles.ts"
  - "src/docs/**/*.ts"
---

# API qoidalari

## Endpoint qo'shish

1. Route'ni `src/routes/<nom>.route.ts` ga yoz, yangi fayl bo'lsa `src/routes/index.ts` ga qo'sh. `/api/v1` prefiksini `server.ts` qo'shadi, route ichida takrorlama.
2. Login va logout'dan boshqa har bir route'da `AuthMiddleware` tursin, rol cheklansa undan keyin `RoleMiddleware(...)`. Himoyasiz qoldirsang, sababini foydalanuvchiga ayt.
3. Controller so'rovni o'qiydi, service'ni chaqiradi va javob qaytaradi. Xatoni `next(error)` ga beradi. Logika va baza so'rovlari service'da.
4. `src/docs/swagger.ts` ni shu o'zgarish bilan birga yangila.

`/employees/me` kabi aniq yo'l `/employees/:id` dan oldin yozilsin.

## Javob shakli

Muvaffaqiyatli javob:

```ts
res.status(200).json({ status: true, message: "success", data: response });
```

Service'dan tashlanadigan xato:

```ts
throw {
  status: false,
  status_code: 404,
  error: { message: "Employee topilmadi" },
};
```

- `status_code` ni hech qachon tushirib qoldirma: umumiy handler (`src/server.ts`) HTTP kodni shundan oladi.
- Kodlar: 400 noto'g'ri ma'lumot, 401 token yo'q yoki yaroqsiz, 403 rol ruxsat etilmagan yoki hisob bloklangan, 404 topilmadi, 409 takror qiymat.
- Baza yoki tashqi xizmat xatosining matnini client'ga qaytarma.

## Ma'lumotlar

- `req.body` ni `...data` qilib bazaga berma. Ruxsat etilgan maydonlarni nomma-nom ol, aks holda client `id` yoki `status` ni ham o'zi belgilaydi.
- Body yuborilmasa `req.body` `undefined` bo'ladi, ishlatishdan oldin tekshir.
- Xodimlarni o'qiganda `deletedAt: null` shartini qo'y. O'chirish soft delete: `deletedAt` ga sana yoziladi.
- `password` javobda chiqmasin: `.select(...)` yoki aniq maydonlar ro'yxatini ishlat.
- `baseSalary` va `percentageRate` decimal, API'da string bo'lib yuradi: `"5000000.00"`.
- Ro'yxat, qidiruv va sahifalashda `getAllService` dagi shaklni takrorla: `page`, `limit`, `total`, `totalPages`, qidiruvda `%`, `_` va `\` escape qilinadi.
- `:id` ni `deleteService` dagidek tekshir: butun son, 1 dan 2147483647 gacha.

## Rollar

Rol nomi uch joyda bir xil bo'lishi shart: `EmployeeRole` tipi (`src/types/employees.type.ts`), `contract.prisma` dagi `employees_role_allowed` cheklovi va `src/config/roles.ts`. Cheklovda yo'q rol bazaga yozilmaydi, ya'ni unga berilgan ruxsatdan hech kim foydalana olmaydi.

## Token, SMS va email

- Tokenlar faqat `httpOnly` cookie'da bo'ladi, body'da qaytarma. Cookie sozlamalari `src/utils/cookie.options.ts` da.
- Axios so'rovlariga `timeout` ber, standart holatda u cheksiz kutadi.
- Axios xatosini butunligicha logga yozma: ichida SMS matni (login va parol) va Eskiz tokeni bo'ladi. Faqat `error.message` va `error.response?.status` ni yoz.
