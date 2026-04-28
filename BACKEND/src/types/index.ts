import { Schema } from "mongoose";

export type Role = "ADMIN" | "BRAND" | "INFLUENCER";

export type TokenInfo = {
  _id: Schema.Types.ObjectId;
  email: string;
  name: string;
  role: Role;
};

export enum RoleEnum {
  ADMIN = "ADMIN",
  BRAND = "BRAND",
  INFLUENCER = 'INFLUENCER'
}

export enum Status {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}




