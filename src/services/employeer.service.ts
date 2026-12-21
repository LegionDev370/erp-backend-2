import jwt from "jsonwebtoken";
import { or } from "@prisma/orm-postgres/orm-client";
import { db } from "../prisma/db.ts";
import type {
  EmployeeRole,
  EmployeeSalaryType,
} from "../types/employees.type.ts";
export class EmployeerService {
  async getAllService(query: {
    page: number;
    limit: number;
    search?: string | undefined;
    role_type?: EmployeeRole | undefined;
    salary_type?: EmployeeSalaryType | undefined;
  }) {
    const { page, limit, search, salary_type, role_type } = query;
    let employees = db.orm.public.Employee.where({ deletedAt: null });

    if (search) {
      // % va _ LIKE'da maxsus belgi, oddiy matn sifatida qidirilishi uchun escape qilinadi
      const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
      employees = employees.where((e) =>
        or(
          e.fullName.ilike(pattern),
          e.email.ilike(pattern),
          e.position.ilike(pattern),
        ),
      );
    }
    if (role_type) employees = employees.where({ role: role_type });
    if (salary_type) employees = employees.where({ salaryType: salary_type });

    const [users, { total }] = await Promise.all([
      employees
        .select(
          "id",
          "fullName",
          "username",
          "role",
          "position",
          "baseSalary",
          "hireDate",
          "email",
        )
        .orderBy((e) => e.id.asc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all(),
      employees.aggregate((a) => ({ total: a.count() })),
    ]);

    return { users, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getMeService(token: string) {
    if (!token) {
      throw {
        status: false,
        status_code: 401,
        error: {
          message: "Token topilmadi",
        },
      };
    }

    let payload: { id: number };
    try {
      payload = jwt.verify(
        token,
        process.env["JWT_ACCESS_SECRET"] as string,
      ) as { id: number };
    } catch {
      throw {
        status: false,
        status_code: 401,
        error: {
          message: "Token yaroqsiz yoki muddati tugagan",
        },
      };
    }

    const user = await db.orm.public.Employee.whereUnique({
      id: payload.id,
    }).first();

    if (!user || user.deletedAt !== null) {
      throw {
        status: false,
        status_code: 404,
        error: {
          message: "Employee topilmadi",
        },
      };
    }

    if (user.status === "BLOCKED") {
      throw {
        status: false,
        status_code: 403,
        error: {
          message: "Hisobingiz bloklangan",
        },
      };
    }

    return {
      id: user.id,
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      phone_number: user.phone_number,
      avatarUrl: user.avatarUrl,
      role: user.role,
      position: user.position,
      specialization: user.specialization,
      bio: user.bio,
      hireDate: user.hireDate,
      salaryType: user.salaryType,
      baseSalary: user.baseSalary,
      percentageRate: user.percentageRate,
      status: user.status,
      lastLoginAt: user.lastLoginAt,
    };
  }

  async getByIdService(id: string) {
    return { id };
  }

  async updateService(id: string, data: Record<string, unknown>) {
    return { id, ...data };
  }

  async deleteService(id: string) {
    const employeeId = Number(id);
    // 2147483647 - bazadagi integer ustunining eng katta qiymati
    if (
      !Number.isInteger(employeeId) ||
      employeeId < 1 ||
      employeeId > 2147483647
    ) {
      throw {
        status: false,
        status_code: 400,
        error: {
          message: "Employee id noto'g'ri",
        },
      };
    }

    const deleted = await db.orm.public.Employee.where({
      id: employeeId,
      deletedAt: null,
    }).update({ deletedAt: new Date() });

    if (!deleted) {
      throw {
        status: false,
        status_code: 404,
        error: {
          message: "Employee topilmadi",
        },
      };
    }

    return { id };
  }
}

export default EmployeerService;
