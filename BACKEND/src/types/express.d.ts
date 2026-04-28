// types/express.d.ts
import { Document } from 'mongoose';

declare global {
  namespace Express {
    interface Request {
      user: {
        _id: string;
        email: string;
        role: string;
        [key: string]: any;
      };
      resource?: Document;
      file?: Express.Multer.File & { secure_url?: string };
    }
  }
}

export {};