import { Schema, model } from "mongoose";
import bcrypt from "bcrypt";
import { IBaseUser, IbaseUserSchema } from "./base.model";

export interface IBrand extends IBaseUser {
  brandName: string;
  contactPerson: string;
  contactPosition?: string;
  mobileNumber?: string;
  businessType?: string;
  industry: string[];
  companySize?: string;
  website?: string;
  logo?: string;
  description?: string;
  targetAudience?: {
    ageRange?: string;
    gender?: string;
    location?: string[];
    interests?: string[];
  };
  budgetRange?: {
    min: number;
    max: number;
    currency: string;
  };
  socialLinks?: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
    youtube?: string;
  };
  previousCampaigns?: Array<{
    campaignName: string;
    influencers: string[];
    startDate: Date;
    endDate: Date;
    budget: number;
    status: string;
    results?: string;
    createdAt?: Date;
  }>;
  verificationDocuments?: {
    businessLicense?: string;
    taxId?: string;
    other?: string[];
  };
  preferredInfluencerTypes?: {
    followerRange?: {
      min: number;
      max: number;
    };
    niches?: string[];
    engagementRate?: number;
    locations?: string[];
  };
  accountStatus?: string;
  isVerified?: boolean;
  lastLogin?: Date;
  totalCampaigns?: number;
  totalSpent?: number;
  notificationPreferences?: {
    emailNotifications: boolean;
    campaignUpdates: boolean;
    influencerRequests: boolean;
  };
  billingInfo?: {
    billingEmail?: string;
    billingAddress?: string;
    country?: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

const brandSchema = new Schema<IBrand>(
  {
    ...IbaseUserSchema,

    brandName: {
      type: String,
      required: [true, 'Brand name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Brand name must be at least 2 characters'],
      maxlength: [100, 'Brand name cannot exceed 100 characters']
    },

    name: {
      type: String,
      required: [true, 'Contact person name is required'],
      trim: true,
      minlength: [2, 'Contact person name must be at least 2 characters']
    },

    contactPosition: {
      type: String,
      trim: true,
      maxlength: [100, 'Position title cannot exceed 100 characters']
    },

    mobileNumber: {
      type: String,
      match: [/^[0-9]{10,15}$/, 'Please enter a valid mobile number']
    },

    businessType: {
      type: String,
      enum: [
        'Sole Proprietorship',
        'Partnership',
        'Corporation',
        'LLC',
        'Startup',
        'Agency',
        'Enterprise',
        'Non-Profit'
      ],
      trim: true
    },

    industry: {
      type: [String],
      required: [true, 'At least one industry is required'],
      validate: {
        validator: function (v: string[]) {
          return v.length > 0;
        },
        message: 'Please select at least one industry'
      },
      enum: [
        'Fashion', 'Beauty & Cosmetics', 'Food & Beverage', 'Technology',
        'Health & Wellness', 'Travel & Hospitality', 'Automotive',
        'Finance & Insurance', 'Education', 'Entertainment',"Beauty",'Fitness',
        'Sports & Fitness', 'Home & Living', 'Retail', 'E-commerce',
        'Real Estate', 'Telecommunications', 'Manufacturing','Electronics',
        'Healthcare', 'Non-Profit', 'Other'
      ]
    },

    companySize: {
      type: String,
      enum: [
        '1-10 employees',
        '11-50 employees',
        '51-200 employees',
        '201-500 employees',
        '501-1000 employees',
        '1000+ employees'
      ]
    },

    website: {
      type: String,
      match: [/^https?:\/\/[^\s$.?#].[^\s]*$/, 'Please enter a valid website URL']
    },

    logo: {
      type: String,
      default: 'default-brand-logo.png'
    },

    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      trim: true
    },

    targetAudience: {
      ageRange: {
        type: String,
        enum: [
          '13-17',
          '18-24',
          '25-34',
          '35-44',
          '45-54',
          '55+',
          'All Ages'
        ]
      },
      gender: {
        type: String,
        enum: ['Male', 'Female', 'All Genders']
      },
      location: [{
        type: String,
        trim: true
      }],
      interests: [{
        type: String,
        trim: true
      }]
    },

    budgetRange: {
      min: {
        type: Number,
        min: [0, 'Minimum budget cannot be negative'],
        default: 100
      },
      max: {
        type: Number,
        min: [0, 'Maximum budget cannot be negative']
      },
      currency: {
        type: String,
        default: 'USD',
        enum: ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD']
      }
    },

    socialLinks: {
      instagram: {
        type: String,
        match: [/^https?:\/\/(www\.)?instagram\.com\/[A-Za-z0-9_.]+\/?$/, 'Please enter a valid Instagram URL']
      },
      facebook: {
        type: String,
        match: [/^https?:\/\/(www\.)?facebook\.com\/[A-Za-z0-9.]+\/?$/, 'Please enter a valid Facebook URL']
      },
      twitter: {
        type: String,
        match: [/^https?:\/\/(www\.)?twitter\.com\/[A-Za-z0-9_]+\/?$/, 'Please enter a valid Twitter URL']
      },
      linkedin: {
        type: String,
        match: [/^https?:\/\/(www\.)?linkedin\.com\/company\/[A-Za-z0-9-]+\/?$/, 'Please enter a valid LinkedIn Company URL']
      },
      youtube: {
        type: String,
        match: [/^https?:\/\/(www\.)?youtube\.com\/(c\/|channel\/|user\/)?[A-Za-z0-9_-]+\/?$/, 'Please enter a valid YouTube URL']
      }
    },

    previousCampaigns: [{
      campaignName: {
        type: String,
        required: true,
        trim: true,
        maxlength: [200, 'Campaign name cannot exceed 200 characters']
      },
      influencers: [{
        type: Schema.Types.ObjectId,
        ref: 'Influencer'
      }],
      startDate: {
        type: Date,
        required: true
      },
      endDate: {
        type: Date,
        required: true
      },
      budget: {
        type: Number,
        required: true,
        min: [0, 'Budget cannot be negative']
      },
      status: {
        type: String,
        enum: ['Completed', 'Ongoing', 'Cancelled', 'Upcoming'],
        default: 'Completed'
      },
      results: {
        type: String,
        maxlength: [500, 'Results cannot exceed 500 characters']
      },
      createdAt: {
        type: Date,
        default: Date.now
      }
    }],

    verificationDocuments: {
      businessLicense: {
        type: String
      },
      taxId: {
        type: String,
        maxlength: [50, 'Tax ID cannot exceed 50 characters']
      },
      other: [{
        type: String
      }]
    },

    preferredInfluencerTypes: {
      followerRange: {
        min: {
          type: Number,
          min: [0, 'Minimum followers cannot be negative'],
          default: 1000
        },
        max: {
          type: Number,
          min: [0, 'Maximum followers cannot be negative']
        }
      },
      niches: [{
        type: String,
        enum: [
          'Fashion', 'Beauty', 'Lifestyle', 'Fitness', 'Travel',
          'Food', 'Technology', 'Gaming', 'Education', 'Business',
          'Parenting', 'Health', 'Sports', 'Entertainment', 'Finance'
        ]
      }],
      engagementRate: {
        type: Number,
        min: [0, 'Engagement rate cannot be negative'],
        max: [100, 'Engagement rate cannot exceed 100%']
      },
      locations: [{
        type: String,
        trim: true
      }]
    },

    accountStatus: {
      type: String,
      enum: ["Active", "Pending", "Blocked", "Verified"],
      default: "Pending"
    },

    isVerified: {
      type: Boolean,
      default: false
    },

    lastLogin: {
      type: Date
    },

    totalCampaigns: {
      type: Number,
      default: 0
    },

    totalSpent: {
      type: Number,
      default: 0
    },

    notificationPreferences: {
      emailNotifications: {
        type: Boolean,
        default: true
      },
      campaignUpdates: {
        type: Boolean,
        default: true
      },
      influencerRequests: {
        type: Boolean,
        default: true
      }
    },

    billingInfo: {
      billingEmail: {
        type: String,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
      },
      billingAddress: {
        type: String,
        maxlength: [200, 'Billing address cannot exceed 200 characters']
      },
      country: {
        type: String,
        trim: true
      }
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (doc, ret) {
        delete ret.verificationDocuments;
        return ret;
      }
    },
    toObject: {
      virtuals: true
    }
  }
);

// Virtual for brand profile URL
brandSchema.virtual('profileUrl').get(function () {
  return `/brands/${this.brandName.toLowerCase().replace(/\s+/g, '-')}`;
});

// Virtual for active campaigns count
brandSchema.virtual('activeCampaigns').get(function () {
  if (!this.previousCampaigns) return 0;
  return this.previousCampaigns.filter((campaign: any) => campaign.status === 'Ongoing').length;
});

// Virtual for completed campaigns count
brandSchema.virtual('completedCampaigns').get(function () {
  if (!this.previousCampaigns) return 0;
  return this.previousCampaigns.filter((campaign: any) => campaign.status === 'Completed').length;
});

// Indexes for better query performance
brandSchema.index({ brandName: 1 });
brandSchema.index({ email: 1 });
brandSchema.index({ industry: 1 });
brandSchema.index({ 'budgetRange.min': 1, 'budgetRange.max': 1 });
brandSchema.index({ companySize: 1 });
brandSchema.index({ isVerified: 1 });
brandSchema.index({ accountStatus: 1 });

// Pre-save middleware to update statistics
brandSchema.pre('save', function (next) {
  // Update totalCampaigns
  if (this.previousCampaigns) {
    this.totalCampaigns = this.previousCampaigns.length;
  }

  // Update totalSpent
  if (this.previousCampaigns) {
    this.totalSpent = this.previousCampaigns
      .filter((campaign: any) => campaign.status === 'Completed')
      .reduce((total: number, campaign: any) => total + (campaign.budget || 0), 0);
  }

  next();
});

// Method to compare password
brandSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, this.password);
};

export const Brand = model<IBrand>("Brand", brandSchema);