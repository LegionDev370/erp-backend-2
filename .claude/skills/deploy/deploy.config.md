# Deploy sozlamalari

Bu yerga maxfiy qiymat yozma, faqat nomlar va joylar.

## Server

| Nima | Qiymati |
|---|---|
| Server manzili (SSH) | belgilanmagan |
| Domen va HTTPS | belgilanmagan |
| Maxfiy o'zgaruvchilar saqlanadigan joy | belgilanmagan |
| Baza nusxasi saqlanadigan joy | belgilanmagan |

## Xizmatlar

| Xizmat | Konteyner | Port (tashqi:ichki) | Izoh |
|---|---|---|---|
| `db` | `erp_postgres` | 5433:5432 | PostgreSQL 17, baza `erp`, ma'lumot `postgres_data` volume'da |
| `app` | `erp_app` | 3000:3000 | Node 24, pm2 har bir yadroga bitta jarayon ochadi |

`app` ishga tushganda ketma-ket `db:init`, `db:verify` va `pm2-runtime start dist/server.js -i max` bajariladi.

## O'zgaruvchilar

`.env` image'ga kirmaydi (`.dockerignore`), shuning uchun hammasini `docker-compose.yml` uzatishi kerak.

| Nomi | Majburiy | Berilmasa |
|---|---|---|
| `DATABASE_URL` | ha | Konteyner `db:init` da to'xtaydi |
| `SUPERADMINLOGIN`, `SUPERADMINPASSWORD` | ha | Server ishga tushishi bilan to'xtaydi |
| `SUPERADMINPHONE` | ha | Bo'sh bazada super admin yaratilmaydi, server to'xtaydi |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | ha | Server ishlaydi, lekin har bir login 500 qaytaradi |
| `ESKIZ_URL`, `ESKIZ_EMAIL`, `ESKIZ_SECRET_KEY` | ha | SMS ketmaydi: register 400 qaytaradi, xodim esa bazada qoladi |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | ha | `email` berilgan register'da xuddi shu holat |
| `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN` | yo'q | 24h va 7d |
| `PORT` | yo'q | 3000 |
| `NODE_ENV` | yo'q | Dockerfile `production` qilib qo'yadi |

## Cheklovlar

- **HTTPS shart.** Production'da cookie'lar `Secure`, shuning uchun oddiy HTTP'da brauzer tokenni saqlamaydi va login ishlamaydi. `localhost` bundan mustasno.
- **CORS** manzili `src/server.ts` da yozilgan. Frontend boshqa domenda bo'lsa, shu qiymat ham o'zgarishi kerak.
- **Baza paroli** `docker-compose.yml` da ochiq yozilgan va 5433-port tashqariga ochiq. Haqiqiy serverga chiqarishdan oldin ikkalasini ham o'zgartir.
