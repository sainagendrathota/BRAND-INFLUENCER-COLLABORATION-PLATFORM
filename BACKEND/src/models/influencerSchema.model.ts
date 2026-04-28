import { Schema, model } from "mongoose";
import bcrypt from "bcrypt";
import { IBaseUser, IbaseUserSchema } from "./base.model";

// ✅ Make password optional in your interface
export interface IInfluencer extends IBaseUser {
  username: string;
  mobileNumber?: string;
  address?: string;
  image?: string;
  bio?: string;
  niche: string[];
  socialLinks?: {
    instagram?: string;
    youtube?: string;
    twitter?: string;
    facebook?: string;
    linkedin?: string;
  };
  languages?: string[];
  platform: string;
  location?: string;
  collaborationPreferences?: {
    minBudget: number;
    contentType: string[];
    preferredBrands: string[];
  };
  portfolio?: {
    previousCollaborations: Array<{
      brandName: string;
      campaignTitle: string;
      campaignType: string;
      date: Date;
      results?: string;
    }>;
    sampleContent?: Array<{
      title: string;
      url: string;
      contentType: string;
      thumbnail?: string;
    }>;
  };
  accountStatus?: string;
  isVerified?: boolean;
  verificationLevel?: string;
  lastLogin?: Date;
  averageRating?: number;
  totalRatings?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const influencerSchema = new Schema<IInfluencer>(
  {
    ...IbaseUserSchema, // contains optional password
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username cannot exceed 30 characters"],
    },

    mobileNumber: {
      type: String,
      match: [/^[0-9]{10,15}$/, "Please enter a valid mobile number"],
    },

    address: {
      type: String,
      maxlength: [200, "Address cannot exceed 200 characters"],
    },

    image: {
      type: String,
      default: "default-profile.png",
    },

    bio: {
      type: String,
      maxlength: [500, "Bio cannot exceed 500 characters"],
      trim: true,
    },

    niche: {
      type: [String],
      required: [true, "At least one niche is required"],
      validate: {
        validator: (v: string[]) => v.length > 0,
        message: "Please select at least one niche",
      },
      enum: [
        "Fashion",
        "Beauty",
        "Lifestyle",
        "Fitness",
        "Travel",
        "Food",
        "Technology",
        "Gaming",
        "Education",
        "Business",
        "Parenting",
        "Health",
        "Sports",
        "Entertainment",
        "Finance",
        "E-commerce",
      ],
    },

    socialLinks: {
      instagram: {
        type: String,
        match: [
          /^https?:\/\/(www\.)?instagram\.com\/[A-Za-z0-9_.]+\/?$/,
          "Please enter a valid Instagram URL",
        ],
      },
      youtube: {
        type: String,
        match: [
          /^https?:\/\/(www\.)?youtube\.com\/(c\/|channel\/|user\/)?[A-Za-z0-9_-]+\/?$/,
          "Please enter a valid YouTube URL",
        ],
      },
      twitter: {
        type: String,
        match: [
          /^https?:\/\/(www\.)?twitter\.com\/[A-Za-z0-9_]+\/?$/,
          "Please enter a valid Twitter URL",
        ],
      },
      facebook: {
        type: String,
        match: [
          /^https?:\/\/(www\.)?facebook\.com\/[A-Za-z0-9.]+\/?$/,
          "Please enter a valid Facebook URL",
        ],
      },
      linkedin: {
        type: String,
        match: [
          /^https?:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9-]+\/?$/,
          "Please enter a valid LinkedIn URL",
        ],
      },
    },

    platform: {
      type: String,
      required: [true, "Platform is required"],
      enum: ["Instagram", "YouTube", "TikTok", "Twitter", "Facebook", "Multiple"],
    },

    location: {
      type: String,
      trim: true,
    },

    languages: [
      {
        type: String,
        trim: true,
      },
    ],

    collaborationPreferences: {
      minBudget: {
        type: Number,
        min: [0, "Minimum budget cannot be negative"],
        default: 0,
      },
      contentType: [
        {
          type: String,
          enum: ["Post", "Story", "Reel", "Video", "Blog", "Live", "Review"],
        },
      ],
      preferredBrands: [
        {
          type: String,
          trim: true,
        },
      ],
    },

    portfolio: {
      previousCollaborations: [
        {
          brandName: { type: String, required: true, trim: true },
          campaignTitle: { type: String, required: true, trim: true },
          campaignType: {
            type: String,
            enum: ["Sponsored Post", "Product Review", "Giveaway", "Brand Ambassador", "Event"],
          },
          date: { type: Date, required: true },
          results: { type: String, trim: true },
        },
      ],
      sampleContent: [
        {
          title: { type: String, required: true, trim: true },
          url: { type: String, required: true },
          contentType: { type: String, enum: ["Image", "Video", "Blog", "Story", "Reel"] },
          thumbnail: { type: String },
        },
      ],
    },

    accountStatus: {
      type: String,
      enum: ["Active", "Pending", "Blocked", "Verified"],
      default: "Pending",
    },

    isVerified: { type: Boolean, default: false },

    verificationLevel: {
      type: String,
      enum: ["Basic", "Silver", "Gold", "Platinum"],
      default: "Basic",
    },

    lastLogin: { type: Date },

    averageRating: { type: Number, default: 0, min: 0, max: 5 },

    totalRatings: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        return ret;
      },
    },
    toObject: {
      virtuals: true,
    },
  }
);

// Virtual for full profile URL
influencerSchema.virtual("profileUrl").get(function () {
  return `/influencers/${this.username}`;
});

// Indexes
influencerSchema.index({ username: 1 });
influencerSchema.index({ email: 1 });
influencerSchema.index({ niche: 1 });
influencerSchema.index({ followerCount: -1 });
influencerSchema.index({ "collaborationPreferences.minBudget": 1 });
influencerSchema.index({ location: 1 });


export const Influencer = model<IInfluencer>("Influencer", influencerSchema);
