export {};

declare global {
  namespace Express {
    interface Request {
      user_role: string;
    }
  }
}
