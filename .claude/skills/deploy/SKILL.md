---
name: deploy
description: "ERP backend'ni Docker Compose bilan ishga chiqarish: oldindan tekshirish, baza sxemasi, ishga tushirish, natijani tekshirish va ortga qaytarish."
disable-model-invocation: true
---

# Deploy

Avval [deploy.config.md](deploy.config.md) ni o'qi: xizmatlar, portlar, o'zgaruvchilar va server ma'lumotlari shu yerda. Unda "belgilanmagan" deb turgan qiymat kerak bo'lsa, taxmin qilma, foydalanuvchidan so'ra.

Biror qadam yiqilsa, to'xta va sababini ayt. Keyingisiga o'tma.

## 1. Oldindan tekshirish

- `git status --short` bo'sh va branch to'g'ri.
- `npm run build` xatosiz o'tadi.
- `docker-compose.yml` dagi `app` xizmati deploy.config.md dagi barcha majburiy o'zgaruvchilarni oladi. Faqat nomlarini solishtir. `docker compose config` ni ishlatma, u maxfiy qiymatlarni ekranga chiqaradi. Birortasi yetishmasa, deploy'ni boshlama.

## 2. Baza sxemasi

Oxirgi deploy'dan beri `src/prisma/contract.prisma` o'zgarmagan bo'lsa, bu qadamni o'tkazib yubor.

Konteyner har ishga tushganda `db:init` ni bajaradi, u esa faqat qo'sha oladi:

| O'zgarish | `db:init` nima qiladi |
|---|---|
| Yangi jadval yoki ustun | Qo'shadi. Majburiy matn ustuni eski qatorlarda bo'sh satr bo'ladi |
| Ustun turi yoki majburiyligi | Xato beradi, konteyner ishga tushmaydi |
| Nom, `@@check`, olib tashlangan ustun yoki jadval | Eskisini xabarsiz qoldiradi, `db:verify` ham sezmaydi |

Faqat birinchi qatordagi o'zgarish bo'lsa, 3-qadamga o't. Boshqasi ham bo'lsa:

1. Bazadan nusxa ol. Uni loyiha papkasidan tashqariga yoz, aks holda Docker image ichiga tushadi:

   ```bash
   docker compose exec -T db pg_dump -U postgres --clean --if-exists erp > ../erp-nusxa.sql
   ```

2. `docker compose build app`
3. `docker compose run --rm app npx prisma db update --dry-run` natijasini foydalanuvchiga ko'rsat.
4. Ruxsat olgandan keyin shu buyruqni `--dry-run` siz ishlat:
   - Nomi o'zgargan ustunga `--rename Employee.eski:Employee.yangi` qo'sh. Aks holda Prisma eski ustunni ma'lumoti bilan o'chirmoqchi bo'ladi.
   - `--delete Employee.ustun` ni faqat foydalanuvchi aynan shu ma'lumot yo'qolishiga rozi bo'lsa qo'sh.

## 3. Ishga tushirish

```bash
docker compose up -d --build
```

## 4. Natijani tekshirish

- `docker compose ps`: `erp_postgres` healthy, `erp_app` qayta-qayta restart bo'lmayapti.
- `docker compose logs --tail=100 app`: `Server is running on port` yozuvi bor.
- `GET /api-docs.json` 200, `GET /api/v1/employees/me` tokensiz 401 qaytaradi.
- Login'ni foydalanuvchi sinab ko'rsin. 500 chiqsa, birinchi navbatda JWT secret'larni tekshir.

Bo'sh bazada birinchi ishga tushishda logda `duplicate key ... employees_username_key` chiqishi mumkin: bir nechta pm2 jarayoni super adminni bir vaqtda yaratadi. Server keyin ishlab ketgan bo'lsa, bu xato emas.

`register` ni tekshirish uchun chaqirma, u haqiqiy SMS yuboradi.

## 5. Ortga qaytarish

2-qadamda `db update` ishlatilmagan bo'lsa, oldingi commit'ga o'tib, `docker compose up -d --build` ni qayta ishlat.

Ishlatilgan bo'lsa, sxema o'zi ortga qaytmaydi, avval bazani nusxadan tikla. Nusxadan keyin yozilgan ma'lumot yo'qoladi, shuning uchun oldin foydalanuvchidan so'ra:

```bash
docker compose stop app
docker compose exec -T db psql -U postgres -v ON_ERROR_STOP=1 -1 erp < ../erp-nusxa.sql
```

`docker compose down -v` ni ishlatma, u bazani butunlay o'chiradi.
