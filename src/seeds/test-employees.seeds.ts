// Faqat development uchun: 20 ta test employee yaratadi (SMS/email yubormaydi).
// Ishga tushirish: npx tsx src/seeds/test-employees.seeds.ts
import "../config/env.ts";
import bcrypt from "bcrypt";
import { db } from "../prisma/db.ts";

const TEST_PASSWORD = "Test1234!";

const people = [
  ["Aziz Karimov", "BRANCH_MANAGER", "Filial rahbari"],
  ["Dilnoza Rahimova", "BRANCH_MANAGER", "Filial rahbari"],
  ["Jasur Toshmatov", "ADMIN", "Administrator"],
  ["Malika Yusupova", "ADMIN", "Administrator"],
  ["Sardor Aliyev", "ADMIN", "Administrator"],
  ["Nigora Saidova", "SALES_MANAGER", "Sotuv menejeri"],
  ["Bekzod Ergashev", "SALES_MANAGER", "Sotuv menejeri"],
  ["Otabek Nazarov", "TEACHER", "Backend o'qituvchi"],
  ["Shahzoda Umarova", "TEACHER", "Frontend o'qituvchi"],
  ["Ulug'bek Qodirov", "TEACHER", "Python o'qituvchi"],
  ["Kamola Ismoilova", "TEACHER", "Grafik dizayn o'qituvchi"],
  ["Farrux Mirzayev", "TEACHER", "Mobil dasturlash o'qituvchi"],
  ["Zilola Abdullayeva", "TEACHER", "Ingliz tili o'qituvchi"],
  ["Javohir Sobirov", "ASSISTANT", "Yordamchi o'qituvchi"],
  ["Madina Xolmatova", "ASSISTANT", "Yordamchi o'qituvchi"],
  ["Sherzod Hamidov", "ASSISTANT", "Yordamchi o'qituvchi"],
  ["Gulnora Tursunova", "ACCOUNTANT", "Buxgalter"],
  ["Rustam Jo'rayev", "ACCOUNTANT", "Buxgalter"],
  ["Doston Raximov", "DEVELOPER", "Backend dasturchi"],
  ["Sevara Mahmudova", "DEVELOPER", "Frontend dasturchi"],
] as const;

if (process.env.NODE_ENV === "production") {
  throw new Error("Test seed production'da ishlatilmaydi");
}

const password = await bcrypt.hash(TEST_PASSWORD, 10);
let created = 0;

for (const [index, [fullName, role, position]] of people.entries()) {
  const n = String(index + 1).padStart(2, "0");
  const username = `test${n}`;

  if (await db.orm.public.Employee.where({ username }).first()) continue;

  await db.orm.public.Employee.create({
    fullName,
    username,
    password,
    email: `${username}@example.com`,
    phone_number: `+9980000000${n}`,
    role,
    position,
    baseSalary: `${3_000_000 + index * 250_000}.00`,
    status: "ACTIVE",
  });
  created++;
}

console.log(`Yaratildi: ${created}, oldindan bor edi: ${people.length - created}`);

const rows = await db.orm.public.Employee.where({ deletedAt: null })
  .select("id", "username", "fullName", "role")
  .all();
console.table(rows);
process.exit(0);
