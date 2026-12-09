import type { IEmployee } from "../types/employees.type.ts";
import bcrypt from "bcrypt";
import { db } from "../prisma/db.ts";
import { generateUsername } from "../utils/generate.username.ts";
import { generatePassword } from "../utils/generate.password.ts";
import { generateTokens } from "../utils/generate.token.ts";
import { EskizService } from "./eskiz.service.ts";
import eskizProvierConfig from "../config/eskiz.sms.ts";
import { transporter, verifySmtpServer } from "./nodemailer.service.ts";
export class AuthEmployeesService {
  private eskizService = new EskizService();
  async registerService(data: IEmployee) {
    if (data.email) {
      const existingByEmail = await db.orm.public.Employee.where({
        email: data.email,
      }).first();

      if (existingByEmail) {
        throw {
          status: false,
          status_code: 409,
          error: {
            message: "Bunday email bilan employee tizimda mavjud",
          },
        };
      }
    }

    let username = generateUsername();
    while (await db.orm.public.Employee.where({ username }).first()) {
      username = generateUsername();
    }

    const password = generatePassword();
    const hashedPassword = await bcrypt.hash(password, 12);
    const payload = {
      ...data,
      username,
      password: hashedPassword,
    };

    try {
      const created = await db.orm.public.Employee.create(payload);
      if (created.id) {
        await this.eskizService.sendSms({
          from: eskizProvierConfig.from,
          message: eskizProvierConfig.message(username, password),
          mobile_phone: data.phone_number,
        });
        if (data.email) {
          await verifySmtpServer();
          await transporter.sendMail({
            from: process.env.SMTP_USER,
            to: data.email,
            subject: "ZARBA O'QUV MARKAZI",
            text: eskizProvierConfig.message(username, password),
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; background-color: #ffffff; color: #111827;">
                <h2 style="margin-top: 0; color: #1f2937;">ZARBA o'quv markazi</h2>
                <p style="font-size: 15px; line-height: 1.6;">
                  ZARBA o'quv markazi tizimiga xush kelibsiz! Shaxsiy kabinetga kirish uchun ma'lumotlaringiz:
                </p>
                <div style="background-color: #f3f4f6; padding: 14px 16px; border-radius: 8px; margin: 16px 0; font-size: 15px;">
                  <p style="margin: 0 0 8px 0;"><strong>Login:</strong> ${username}</p>
                  <p style="margin: 0;"><strong>Parol:</strong> ${password}</p>
                </div>
                <p style="font-size: 13px; color: #dc2626; margin-bottom: 0;">
                  Parolni begonalarga bermang!
                </p>
              </div>
            `,
          });
        }
      }
      return created.id;
    } catch (error) {
      console.error("Employee create error:", error);
      throw {
        status: false,
        status_code: 400,
        error: {
          message: "Employee yaratishda xatolik yuz berdi",
          details: error instanceof Error ? error.message : String(error),
        },
      };
    }
  }

  async loginService(data: { username?: string; password?: string }) {
    const { username, password } = data ?? {};

    if (!username || !password) {
      throw {
        status: false,
        status_code: 400,
        error: {
          message: "Username va parol kiritilishi shart",
        },
      };
    }

    const employee = await db.orm.public.Employee.where({ username }).first();

    if (!employee || employee.deletedAt !== null) {
      throw {
        status: false,
        status_code: 401,
        error: {
          message: "Username yoki parol noto'g'ri",
        },
      };
    }

    if (employee.status === "BLOCKED") {
      throw {
        status: false,
        status_code: 403,
        error: {
          message: "Hisobingiz bloklangan",
        },
      };
    }

    const isPasswordValid = await bcrypt.compare(password, employee.password);

    if (!isPasswordValid) {
      throw {
        status: false,
        status_code: 401,
        error: {
          message: "Username yoki parol noto'g'ri",
        },
      };
    }

    await db.orm.public.Employee.where({ id: employee.id }).update({
      lastLoginAt: new Date(),
    });

    const { accessToken, refreshToken } = generateTokens({
      id: employee.id,
      username: employee.username,
      role: employee.role,
    });

    return {
      accessToken,
      refreshToken,
    };
  }
}
