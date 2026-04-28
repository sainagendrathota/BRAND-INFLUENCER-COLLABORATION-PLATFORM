// src/constants/lib.ts
import jwt from "jsonwebtoken";
import config from "../config";
import multer from "multer";
import { v4 as uuid } from "uuid";
import nodemailer from "nodemailer";
import { Request } from "express";
import { Role, RoleEnum, TokenInfo } from "../types";
import { stat, unlink, readFile } from "fs/promises";
import { FOLDER_PATH } from "../constants";
import path from "path";
import { Model } from "mongoose";
import { Admin, Brand, IBaseUser, Influencer } from "../models";

export const generateJwtToken = (user: IBaseUser | TokenInfo, role: Role) => {
  const dataToAdd = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role,
  } as TokenInfo;

  const token = jwt.sign(dataToAdd, config.JWT_SECRET, {
    issuer: config.JWT_ISSUER,
  });

  return token;
};

export const uploadLocal = multer({
  storage: multer.diskStorage({
    destination: (_: Request, __: Express.Multer.File, cb: Function) => {
      cb(
        null,
        path.join(process.cwd(), FOLDER_PATH.PUBLIC, FOLDER_PATH.UPLOADS)
      );
    },
    filename: (_: Request, file: Express.Multer.File, cb: Function) => {
      const fileType = file.originalname.split(".")[1];
      cb(null, `${uuid()}.${fileType}`);
    },
  }),
});

export const uploadFile = async (file?: Express.Multer.File) => {
  if (!file) return "";
  return `${config.HOST}/static/${FOLDER_PATH.UPLOADS}/${file.filename}`;
};

export const removeFile = async (file?: Express.Multer.File) => {
  try {
    if (!file) return;
    const fileStat = await stat(file.path);
    if (fileStat.isFile()) {
      await unlink(file.path);
      console.log(`File on path ${file.path} deleted successfully`);
    }
  } catch (error) {
    console.error(error);
  }
};

/**
 *
 * @param url - the url to remove
 * @returns true if the file is removed successfully or else false if not removed
 */
export const removeFileInURL = async (url?: string) => {
  try {
    if (!url) return false;

    const fileName = url.split("/").pop();

    if (!fileName) return false;

    const filePath = path.join(
      process.cwd(),
      FOLDER_PATH.PUBLIC,
      FOLDER_PATH.UPLOADS,
      fileName
    );

    const fileStat = await stat(filePath);

    if (fileStat.isFile()) {
      unlink(filePath);
    }

    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
};

/**
 * @description - nodemailer transporter
 * @returns - nothing
 * instance of nodemailer transporter
 */
const transpoter = nodemailer.createTransport(config.SMTP_URL, {});

export const sendMail = async (
  to: string,
  subject: string,
  templateName: string,
  variables: Record<string, string>
) => {
  try {
    const templatePath = path.join(
      process.cwd(),
      "mail-templates",
      templateName
    );

    let template = await readFile(templatePath, "utf-8");

    if (!template) {
      console.error("template not found");
      return;
    }

    const keys = Object.keys(variables);

    keys.forEach((key) => {
      template = template.replace(
        new RegExp(`{{${key}}}`, "g"),
        variables[key]
      );
    });

    await transpoter.sendMail({
      from: config.SMTP_FROM,
      to,
      subject,
      html: template,
    });
  } catch (error) {
    console.error(error, "failed to ");
  }
};

export const getUserByRole = async (
  role: Role,
  query?: Record<string, string | number | {}>
) => {
  try {
    let user;

    switch (role) {
      case RoleEnum.ADMIN:
        user = await Admin.findOne(query);
        break;
      case RoleEnum.BRAND:
        user = await Brand.findOne(query);
        break;
      case RoleEnum.INFLUENCER:
        user = await Influencer.findOne(query);
        break;
      default:
        user = null;
        break;
    }
    return user;
  } catch (error) {
    return null;
  }
};

export const getModelByRole = (role: Role) => {
  try {
    let modelToUse: typeof Model | null = null;

    switch (role) {
      case RoleEnum.ADMIN:
        modelToUse = Admin;
        break;
      case RoleEnum.BRAND:
        modelToUse = Brand;
        break;
      case RoleEnum.INFLUENCER:
        modelToUse = Influencer;
        break;
      default:
        modelToUse = null;
    }

    return modelToUse;
  } catch (error) {
    return null;
  }
};


// Add these functions to your existing lib.ts file

export const generateOTP = (length = 6): string => {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
};

export const generateResetToken = (email: string, role: Role): string => {
  const resetToken = jwt.sign(
    { email, role, purpose: 'password_reset' },
    config.JWT_SECRET,
    { expiresIn: '15m' }
  );
  return resetToken;
};

interface EmailUserData {
  name: string;
  email: string;
  role: string;
  accountStatus?: string;
}

export const sendRegistrationEmail = async (user: EmailUserData) => {
  const subject = 'Welcome to Our Platform';
  const templateName = 'registration.html';
  const variables = {
    name: user.name,
    email: user.email,
    role: user.role || 'User',
    accountStatus: user.accountStatus || 'Pending',
    APP_NAME: config.APP_NAME,
    loginUrl: 'http://localhost.5173/login',
    supportEmail: 'support@brandInfluencer.com',
    year: new Date().getFullYear().toString(),
  };

  await sendMail(user.email, subject, templateName, variables);
};

export const sendOTPEmail = async (email: string, otp: string, name: string) => {
  const subject = 'Password Reset OTP';
  const templateName = 'otp.html';
  const variables = {
    name,
    otp,
    expiryMinutes: '15',
    APP_NAME: config.APP_NAME,
    supportEmail: 'support@brandInfluencer.com',
    year: new Date().getFullYear().toString()
  };

  await sendMail(email, subject, templateName, variables);
};

export const sendPasswordChangedEmail = async (email: string, name: string) => {
  const subject = 'Password Changed Successfully';
  const templateName = 'password-changed.html';
  const variables = {
    name,
    timestamp: new Date().toLocaleString(),
    APP_NAME: config.APP_NAME,
    supportEmail: 'support@brandInfluencer.com',
    year: new Date().getFullYear().toString()
  };

  await sendMail(email, subject, templateName, variables);
};


