import type { JsonObject } from "swagger-ui-express";
import type {
  EmployeeRole,
  EmployeeSalaryType,
  EmployeeStatus,
} from "../types/employees.type.ts";

const roles: EmployeeRole[] = [
  "SUPER_ADMIN",
  "BRANCH_MANAGER",
  "ADMIN",
  "SALES_MANAGER",
  "TEACHER",
  "ASSISTANT",
  "ACCOUNTANT",
  "DEVELOPER",
];
const salaryTypes: EmployeeSalaryType[] = [
  "FIXED",
  "PERCENTAGE",
  "PER_HOUR",
  "HYBRID",
];
const statuses: EmployeeStatus[] = ["ACTIVE", "BLOCKED"];

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });

const json = (description: string, schema: object, example?: unknown) => ({
  description,
  content: {
    "application/json": { schema, ...(example ? { example } : {}) },
  },
});

// Muvaffaqiyatli javob: { status: true, message: "success", data: ... }
const success = (description: string, data: object) =>
  json(description, {
    type: "object",
    required: ["status", "message", "data"],
    properties: {
      status: { type: "boolean", example: true },
      message: { type: "string", example: "success" },
      data,
    },
  });

// Service'lardan keladigan xato: { status: false, error: { message } }
const serviceError = (description: string, message: string) =>
  json(description, ref("ErrorResponse"), {
    status: false,
    error: { message },
  });

// Auth va Role middleware'dan keladigan xato: { status: false, data: { message } }
const middlewareError = (description: string, message: string) =>
  json(description, ref("MiddlewareErrorResponse"), {
    status: false,
    data: { message },
  });

const unauthorized = middlewareError(
  "Token yo'q, buzilgan yoki muddati tugagan",
  "Token invalid",
);
const forbidden = middlewareError("Rol ruxsat etilmagan", "Forbidden Resource");

const idParam = {
  name: "id",
  in: "path",
  required: true,
  description: "Employee id",
  schema: { type: "integer", minimum: 1 },
  example: 1,
};

export const swaggerDocument: JsonObject = {
  openapi: "3.0.3",
  info: {
    title: "ZARBA ERP API",
    version: "1.0.0",
    description: [
      "O'quv markazi ERP tizimi uchun backend API.",
      "",
      "**Qanday sinab ko'rish mumkin:** avval `POST /auth/employees/login` ni bajaring. Server `access_token` va `refresh_token` cookie'larini o'rnatadi, brauzer ularni keyingi so'rovlarda o'zi yuboradi. `Authorize` tugmasi kerak emas: brauzer cookie'ni qo'lda yozishga ruxsat bermaydi.",
      "",
      'Boshqa domendagi frontend so\'rovlarni `credentials: "include"` bilan yuborishi kerak.',
    ].join("\n"),
  },
  servers: [{ url: "/api/v1" }],
  tags: [
    { name: "Employee Auth", description: "Xodimlar uchun kirish va chiqish" },
    { name: "Employees", description: "Xodimlar bilan ishlash" },
    { name: "Student Auth", description: "O'quvchilar uchun, hali yozilmagan" },
  ],
  paths: {
    "/auth/employees/register": {
      post: {
        tags: ["Employee Auth"],
        summary: "Yangi xodim qo'shish",
        description: [
          "Ruxsat: `SUPER_ADMIN`, `COORDINATOR`, `DIRECTOR`.",
          "",
          "Username va parolni server o'zi yaratadi va `phone_number` ga SMS, `email` berilgan bo'lsa emailga ham yuboradi.",
          "",
          "**Diqqat:** bu yerdan yuborilgan so'rov ham haqiqiy SMS va email jo'natadi.",
        ].join("\n"),
        operationId: "registerEmployee",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: ref("RegisterEmployee") } },
        },
        responses: {
          201: success("Xodim yaratildi", {
            type: "object",
            required: ["id"],
            properties: { id: { type: "integer", example: 62 } },
          }),
          400: json(
            "Ma'lumot noto'g'ri yoki SMS/email yuborilmadi. SMS/email xatosida xodim bazaga yozilgan bo'ladi, shuning uchun qayta yuborishdan oldin ro'yxatni tekshiring",
            ref("ErrorResponse"),
            {
              status: false,
              error: {
                message: "Employee yaratishda xatolik yuz berdi",
                details: "Request failed with status code 422",
              },
            },
          ),
          401: unauthorized,
          403: forbidden,
          409: serviceError(
            "Email band",
            "Bunday email bilan employee tizimda mavjud",
          ),
        },
      },
    },
    "/auth/employees/login": {
      post: {
        tags: ["Employee Auth"],
        summary: "Tizimga kirish",
        description:
          "Tokenlar javob body'sida emas, `httpOnly` cookie'da qaytadi: `access_token` va `refresh_token`.",
        operationId: "loginEmployee",
        requestBody: {
          required: true,
          content: { "application/json": { schema: ref("LoginEmployee") } },
        },
        responses: {
          200: {
            ...success("Kirish muvaffaqiyatli", {
              type: "object",
              properties: { message: { type: "string", example: "success" } },
            }),
            headers: {
              "Set-Cookie": {
                description: "`access_token` va `refresh_token` (httpOnly)",
                schema: { type: "string" },
              },
            },
          },
          400: serviceError(
            "Username yoki parol yuborilmagan",
            "Username va parol kiritilishi shart",
          ),
          401: serviceError(
            "Username yoki parol xato",
            "Username yoki parol noto'g'ri",
          ),
          403: serviceError("Hisob bloklangan", "Hisobingiz bloklangan"),
        },
      },
    },
    "/auth/employees/logout": {
      post: {
        tags: ["Employee Auth"],
        summary: "Tizimdan chiqish",
        description:
          "`access_token` va `refresh_token` cookie'larini o'chiradi.",
        operationId: "logoutEmployee",
        responses: {
          200: json("Chiqish muvaffaqiyatli", {
            type: "object",
            properties: {
              status: { type: "boolean", example: true },
              message: { type: "string", example: "Employee logout" },
            },
          }),
        },
      },
    },
    "/employees": {
      get: {
        tags: ["Employees"],
        summary: "Xodimlar ro'yxati",
        description: [
          "Ruxsat: `SUPER_ADMIN`, `COORDINATOR`, `DIRECTOR`.",
          "",
          "Filtrlar AND bilan qo'shiladi. `total` va `totalPages` filtrlangan natija bo'yicha hisoblanadi.",
        ].join("\n"),
        operationId: "getEmployees",
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: "page",
            in: "query",
            description: "Sahifa raqami",
            schema: { type: "integer", minimum: 1, default: 1 },
          },
          {
            name: "limit",
            in: "query",
            description: "Bir sahifadagi xodimlar soni",
            schema: { type: "integer", minimum: 1, maximum: 100, default: 10 },
          },
          {
            name: "search",
            in: "query",
            description:
              "Ism, email yoki lavozim bo'yicha qidiruv. Katta-kichik harf farqi yo'q",
            schema: { type: "string" },
          },
          {
            name: "role_type",
            in: "query",
            description: "Rol bo'yicha filtr",
            schema: ref("EmployeeRole"),
          },
          {
            name: "salary_type",
            in: "query",
            description: "Maosh turi bo'yicha filtr",
            schema: ref("EmployeeSalaryType"),
          },
        ],
        responses: {
          200: success("Xodimlar ro'yxati", ref("EmployeesPage")),
          401: unauthorized,
          403: forbidden,
        },
      },
    },
    "/employees/me": {
      get: {
        tags: ["Employees"],
        summary: "Joriy xodim profili",
        operationId: "getMe",
        security: [{ cookieAuth: [] }],
        responses: {
          200: success("Token egasining profili", ref("EmployeeProfile")),
          401: serviceError(
            "Token yo'q, buzilgan yoki muddati tugagan",
            "Token yaroqsiz yoki muddati tugagan",
          ),
          403: serviceError("Hisob bloklangan", "Hisobingiz bloklangan"),
          404: serviceError("Xodim topilmadi", "Employee topilmadi"),
        },
      },
    },
    "/employees/{id}": {
      parameters: [idParam],
      get: {
        tags: ["Employees"],
        summary: "Bitta xodim (hali yozilmagan)",
        description:
          "Hozircha bazaga murojaat qilmaydi, faqat yuborilgan `id` ni qaytaradi.",
        operationId: "getEmployeeById",
        responses: { 200: success("Yuborilgan id", ref("EmployeeId")) },
      },
      put: {
        tags: ["Employees"],
        summary: "Xodimni yangilash (hali yozilmagan)",
        description:
          "Hozircha bazaga yozmaydi, faqat `id` va yuborilgan body'ni qaytaradi.",
        operationId: "updateEmployee",
        requestBody: {
          content: {
            "application/json": {
              schema: { type: "object", additionalProperties: true },
              example: { position: "Backend o'qituvchi" },
            },
          },
        },
        responses: {
          200: success("Yuborilgan id va body", {
            allOf: [
              ref("EmployeeId"),
              { type: "object", additionalProperties: true },
            ],
          }),
        },
      },
      delete: {
        tags: ["Employees"],
        summary: "Xodimni o'chirish",
        description: [
          "Ruxsat: `SUPER_ADMIN`, `COORDINATOR`, `DIRECTOR`.",
          "",
          "Soft delete: yozuv bazada qoladi, faqat `deletedAt` to'ldiriladi. O'chirilgan xodim ro'yxatda chiqmaydi va tizimga kira olmaydi.",
        ].join("\n"),
        operationId: "deleteEmployee",
        security: [{ cookieAuth: [] }],
        responses: {
          200: success("O'chirilgan id", ref("EmployeeId")),
          400: serviceError("id noto'g'ri", "Employee id noto'g'ri"),
          401: unauthorized,
          403: forbidden,
          404: serviceError(
            "Xodim topilmadi yoki oldin o'chirilgan",
            "Employee topilmadi",
          ),
        },
      },
    },
    "/auth/students/login": {
      post: {
        tags: ["Student Auth"],
        summary: "O'quvchi kirishi (hali yozilmagan)",
        operationId: "loginStudent",
        responses: {
          200: json("Vaqtinchalik javob", ref("MessageResponse"), {
            message: "Student login",
          }),
        },
      },
    },
    "/auth/students/logout": {
      post: {
        tags: ["Student Auth"],
        summary: "O'quvchi chiqishi (hali yozilmagan)",
        operationId: "logoutStudent",
        responses: {
          200: json("Vaqtinchalik javob", ref("MessageResponse"), {
            message: "Student logout",
          }),
        },
      },
    },
  },
  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "access_token",
        description:
          "Bu yerga hech narsa yozmang: `POST /auth/employees/login` cookie'ni o'zi o'rnatadi.",
      },
    },
    schemas: {
      EmployeeRole: { type: "string", enum: roles },
      EmployeeSalaryType: { type: "string", enum: salaryTypes },
      EmployeeStatus: { type: "string", enum: statuses },
      LoginEmployee: {
        type: "object",
        required: ["username", "password"],
        properties: {
          username: { type: "string", example: "123456" },
          password: { type: "string", format: "password", example: "parol" },
        },
      },
      RegisterEmployee: {
        type: "object",
        required: ["fullName", "role", "position", "phone_number"],
        properties: {
          fullName: { type: "string", maxLength: 150 },
          role: ref("EmployeeRole"),
          position: { type: "string", maxLength: 100 },
          phone_number: {
            type: "string",
            maxLength: 30,
            description: "Login va parol shu raqamga SMS qilib yuboriladi",
          },
          email: {
            type: "string",
            format: "email",
            maxLength: 150,
            nullable: true,
          },
          avatarUrl: { type: "string", nullable: true },
          specialization: { type: "string", maxLength: 150, nullable: true },
          bio: { type: "string", nullable: true },
          hireDate: {
            type: "string",
            format: "date",
            description: "Yuborilmasa bugungi sana",
          },
          salaryType: {
            allOf: [ref("EmployeeSalaryType")],
            default: "FIXED",
          },
          baseSalary: {
            type: "string",
            default: "0.00",
            description: "Decimal(14, 2), string ko'rinishida",
          },
          percentageRate: {
            type: "string",
            default: "0.00",
            description: "0 dan 100 gacha, string ko'rinishida",
          },
        },
        example: {
          fullName: "Test Xodim",
          role: "TEACHER",
          position: "Backend o'qituvchi",
          phone_number: "+998000000099",
          email: "test99@example.com",
          specialization: "Node.js",
          hireDate: "2026-12-21",
          salaryType: "FIXED",
          baseSalary: "5000000.00",
          percentageRate: "0.00",
        },
      },
      EmployeeListItem: {
        type: "object",
        properties: {
          id: { type: "integer", example: 61 },
          fullName: { type: "string", example: "Farrux Mirzayev" },
          username: { type: "string", example: "test12" },
          role: { allOf: [ref("EmployeeRole")], example: "TEACHER" },
          position: { type: "string", example: "Mobil dasturlash o'qituvchi" },
          baseSalary: { type: "string", example: "5750000.00" },
          hireDate: { type: "string", format: "date", example: "2026-12-18" },
          email: {
            type: "string",
            nullable: true,
            example: "test12@example.com",
          },
        },
      },
      EmployeesPage: {
        type: "object",
        required: ["users", "total", "page", "limit", "totalPages"],
        properties: {
          users: { type: "array", items: ref("EmployeeListItem") },
          total: { type: "integer", example: 20 },
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 10 },
          totalPages: { type: "integer", example: 2 },
        },
      },
      EmployeeProfile: {
        allOf: [
          ref("EmployeeListItem"),
          {
            type: "object",
            properties: {
              phone_number: { type: "string", example: "+998000000012" },
              avatarUrl: { type: "string", nullable: true, example: null },
              specialization: { type: "string", nullable: true, example: null },
              bio: { type: "string", nullable: true, example: null },
              salaryType: ref("EmployeeSalaryType"),
              percentageRate: { type: "string", example: "0.00" },
              status: ref("EmployeeStatus"),
              lastLoginAt: {
                type: "string",
                format: "date-time",
                nullable: true,
              },
            },
          },
        ],
      },
      EmployeeId: {
        type: "object",
        required: ["id"],
        properties: {
          id: {
            type: "string",
            description: "URL'dagi id, string ko'rinishida qaytadi",
            example: "1",
          },
        },
      },
      MessageResponse: {
        type: "object",
        properties: { message: { type: "string" } },
      },
      ErrorResponse: {
        type: "object",
        required: ["status", "error"],
        properties: {
          status: { type: "boolean", example: false },
          error: {
            type: "object",
            required: ["message"],
            properties: {
              message: { type: "string" },
              details: { type: "string" },
            },
          },
        },
      },
      MiddlewareErrorResponse: {
        type: "object",
        required: ["status", "data"],
        properties: {
          status: { type: "boolean", example: false },
          data: {
            type: "object",
            required: ["message"],
            properties: { message: { type: "string" } },
          },
        },
      },
    },
  },
};
