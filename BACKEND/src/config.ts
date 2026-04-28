import dotenv from "dotenv";
dotenv.config();

/**
 * Configuration for the application
 */
const CONFIG = {
  // Application Configuration
  APP_NAME: "TK206135-BrandInfluencer_Collaboration_Platform",
  HOST: process.env.HOST || "http://localhost:8000",
  PORT: process.env.PORT || 8000,
  PRODUCTION: process.env.NODE_ENV === "production",
  FRONTEND_URL: process.env.CLIENT_URL || "http://localhost:3000",
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:3000",

  // Database Configuration
  DB_URL: process.env.DB_URL || "mongodb://localhost:27017/TK206135-BrandInfluencer_Collaboration_Platform",
  DB_POOL_SIZE: 10,

  // JWT Configuration
  JWT_SECRET: process.env.JWT_SECRET || "secret",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1d",
  JWT_ISSUER: process.env.JWT_ISSUER || "ymtsindia.in",

  // Password Configuration
  SALT_ROUNDS: parseInt(process.env.SALT_ROUNDS || "10"),

  // Mail Configuration
  SMTP_URL: process.env.SMTP_URL || "smtps://cse.takeoff@gmail.com:digkagfgyxcjltup@smtp.gmail.com",
  SMTP_FROM: process.env.SMTP_FROM || "cse.takeoff@gmail.com",
  SUPPORT_EMAIL: process.env.SUPPORT_EMAIL || "cse.takeoff@gmail.com",

  // OTP Configuration
  OTP_EXPIRY_MINUTES: parseInt(process.env.OTP_EXPIRY_MINUTES || "15"),
  OTP_LENGTH: parseInt(process.env.OTP_LENGTH || "6"),

  // Cookie Configuration
  COOKIE_SETTINGS: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 1000 * 60 * 10, 
  },
} as const;

export default CONFIG;