// src/controllers/brandInfluencerAuth.ts
import asyncHandler from "../middlewares/AsyncHandler";
import { CookieOptions, Request, Response, Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import path from "path";
import fs from "fs";
import mongoose, { Model } from "mongoose";

import { validate } from "../middlewares/Validator";
import {
  idValidater,
  loginValidator,
  forgotPasswordValidator,
  forgotPasswordRequestValidator,
  verifyOTPValidator,
} from "../validators";

import { Brand, Influencer, IBrand, IInfluencer, IBaseUser } from "../models";
import { BadRequest, NotFound, Unauthorized } from "../customErrors";
import {
  generateJwtToken,
  uploadLocal,
  generateOTP,
  generateResetToken,
  sendRegistrationEmail,
  sendOTPEmail,
  sendPasswordChangedEmail,
  getModelByRole,
  getUserByRole,
} from "../constants/lib";
import CONFIG from "../config";
import { Collaboration } from "../models/collaborationSchema.model";

const router = Router();

// In-memory OTP store (use Redis in production)
const otpStore = new Map<string, { otp: string; timestamp: number; role: 'brand' | 'influencer' }>();

// Helper function to get user display name
const getUserDisplayName = (user: any, role: string): string => {
  if (role === 'brand') {
    return user.brandName || user.contactPerson || user.email;
  } else if (role === 'influencer') {
    return user.username || user.name || user.email;
  }
  return user.email;
};

// Email sending functions (you need to implement these)
const sendApprovalEmail = async (email: string, name: string, role: string) => {
  // Implement email sending logic
  console.log(`Approval email sent to ${email} for ${role}: ${name}`);
};

const sendRejectionEmail = async (email: string, name: string, role: string, reason?: string) => {
  // Implement email sending logic
  console.log(`Rejection email sent to ${email} for ${role}: ${name} - Reason: ${reason}`);
};

/* ----------------------------------------------------
   GET CURRENT USER (/me)
-----------------------------------------------------*/
router.get(
  "/me",
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;
    const { _id: userId, role } = userReq;

    const model = getModelByRole(role);
    if (!model) {
      throw new BadRequest("Invalid role");
    }

    const user = await model.findById(userId).lean();
    if (!user) {
      throw new BadRequest(`User with id ${userId} not found`);
    }

    res.json({
      success: true,
      message: "User details retrieved successfully",
      data: {
        ...user,
        role,
      },
    });
  })
);

/* ----------------------------------------------------
   GET PROFILE DETAILS
-----------------------------------------------------*/
router.get(
  "/profile/:id",
  validate(idValidater),
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userReq = req.user as any;
    const { role: userRole, _id: userId } = userReq;

    // Try to find in both collections
    const [brand, influencer] = await Promise.all([
      Brand.findById(id).select("-password -verificationDocuments").lean().exec(),
      Influencer.findById(id).select("-password").lean().exec()
    ]);

    const profile = brand || influencer;
    if (!profile) {
      throw new NotFound("Profile not found");
    }

    const role = brand ? 'brand' : 'influencer';
    const isOwner = userId.toString() === id;
    const isAdmin = userRole?.toLowerCase() === 'admin';

    const profileData: any = {
      _id: profile._id,
      email: (profile as any).email,
      accountStatus: (profile as any).accountStatus,
      isVerified: (profile as any).isVerified,
      lastLogin: (profile as any).lastLogin,
      createdAt: (profile as any).createdAt,
      updatedAt: (profile as any).updatedAt,
      profileComplete: false,
      role
    };

    // Add role-specific fields
    if (role === 'brand') {
      const brandProfile = profile as any;
      const previousCampaigns = brandProfile.previousCampaigns || [];

      profileData.brandName = brandProfile.brandName;
      profileData.contactPerson = brandProfile.contactPerson;
      profileData.contactPosition = brandProfile.contactPosition;
      profileData.industry = brandProfile.industry;
      profileData.description = brandProfile.description;
      profileData.logo = brandProfile.logo;
      profileData.website = brandProfile.website;
      profileData.totalCampaigns = brandProfile.totalCampaigns || 0;
      profileData.totalSpent = brandProfile.totalSpent || 0;
      profileData.activeCampaigns = previousCampaigns.filter((c: any) => c.status === 'Ongoing').length;
      profileData.completedCampaigns = previousCampaigns.filter((c: any) => c.status === 'Completed').length;

      // Check profile completion for brand
      const requiredFields = [
        brandProfile.brandName,
        brandProfile.contactPerson,
        brandProfile.industry?.length > 0,
        brandProfile.description,
        brandProfile.logo && brandProfile.logo !== 'default-brand-logo.png'
      ];
      profileData.profileComplete = requiredFields.every(field => field);

      // If owner or admin, include more details
      if (isOwner || isAdmin) {
        profileData.mobileNumber = brandProfile.mobileNumber;
        profileData.businessType = brandProfile.businessType;
        profileData.companySize = brandProfile.companySize;
        profileData.socialLinks = brandProfile.socialLinks;
        profileData.targetAudience = brandProfile.targetAudience;
        profileData.budgetRange = brandProfile.budgetRange;
        profileData.preferredInfluencerTypes = brandProfile.preferredInfluencerTypes;
        profileData.notificationPreferences = brandProfile.notificationPreferences;
        profileData.billingInfo = brandProfile.billingInfo;
        profileData.verificationDocuments = brandProfile.verificationDocuments;
      }

    } else {
      const influencerProfile = profile as any;
      profileData.username = influencerProfile.username;
      profileData.name = influencerProfile.name;
      profileData.image = influencerProfile.image;
      profileData.bio = influencerProfile.bio;
      profileData.niche = influencerProfile.niche;
      profileData.platform = influencerProfile.platform;
      profileData.location = influencerProfile.location;
      profileData.averageRating = influencerProfile.averageRating || 0;
      profileData.totalRatings = influencerProfile.totalRatings || 0;
      profileData.verificationLevel = influencerProfile.verificationLevel || 'Basic';

      // Check profile completion for influencer
      const requiredFields = [
        influencerProfile.username,
        influencerProfile.name,
        influencerProfile.niche?.length > 0,
        influencerProfile.platform,
        influencerProfile.image && influencerProfile.image !== 'default-profile.png',
        influencerProfile.bio
      ];
      profileData.profileComplete = requiredFields.every(field => field);

      // If owner or admin, include more details
      if (isOwner || isAdmin) {
        profileData.mobileNumber = influencerProfile.mobileNumber;
        profileData.address = influencerProfile.address;
        profileData.socialLinks = influencerProfile.socialLinks;
        profileData.languages = influencerProfile.languages;
        profileData.collaborationPreferences = influencerProfile.collaborationPreferences;
        profileData.portfolio = influencerProfile.portfolio;
      }
    }

    res.json(profileData);
  })
);

/* ----------------------------------------------------
   BRAND REGISTRATION
-----------------------------------------------------*/
router.post(
  "/brand/register",
  uploadLocal.single("logo"),
  asyncHandler(async (req: Request, res: Response) => {
    const {
      brandName,
      contactPerson,
      email,
      password,
      contactPosition,
      mobileNumber,
      businessType,
      industry,
      companySize,
      website,
      description
    } = req.body;

    // Check if brand already exists
    const existingBrand = await Brand.findOne({
      $or: [
        { email },
        { brandName }
      ]
    }).exec();

    if (existingBrand) {
      throw new BadRequest("Brand with this email or name already exists");
    }

    const file = req.file;
    const hashedPassword = await bcrypt.hash(password, CONFIG.SALT_ROUNDS || 10);

    // Parse industry if it's a string
    let industryArray = industry;
    if (typeof industry === 'string') {
      try {
        industryArray = JSON.parse(industry);
      } catch (e) {
        industryArray = industry.split(',').map((i: string) => i.trim());
      }
    }

    const brandData: any = {
      brandName,
      name: contactPerson,
      email,
      password: hashedPassword,
      contactPosition: contactPosition || '',
      mobileNumber: mobileNumber || '',
      businessType: businessType || '',
      industry: industryArray,
      companySize: companySize || '',
      website: website || '',
      description: description || '',
      logo: file ? `${CONFIG.HOST}/static/uploads/${file.filename}` : 'default-brand-logo.png',
      accountStatus: "Pending",
      isVerified: false,
      totalCampaigns: 0,
      totalSpent: 0,
      notificationPreferences: {
        emailNotifications: true,
        campaignUpdates: true,
        influencerRequests: true
      }
    };

    const newBrand = await Brand.create(brandData);

    // Send registration email
    try {
      const emailData = {
        ...newBrand.toObject(),
        role: 'brand',
        accountStatus: 'Pending',
        name: brandName
      };
      await sendRegistrationEmail(emailData);
    } catch (emailError) {
      console.error("Failed to send registration email:", emailError);
    }

    const brandResponse = newBrand.toObject();
    const { password: _, ...cleanBrand } = brandResponse;

    res.status(201).json({
      msg: "Brand registered successfully. Awaiting verification.",
      brand: cleanBrand,
      role: "brand"
    });
  })
);

/* ----------------------------------------------------
   INFLUENCER REGISTRATION
-----------------------------------------------------*/
router.post(
  "/influencer/register",
  uploadLocal.single("image"),
  asyncHandler(async (req: Request, res: Response) => {
    const {
      username,
      name,
      email,
      password,
      mobileNumber,
      platform,
      niche,
      bio,
      location
    } = req.body;

    // Check if influencer already exists
    const existingInfluencer = await Influencer.findOne({
      $or: [
        { email },
        { username }
      ]
    }).exec();

    if (existingInfluencer) {
      throw new BadRequest("Influencer with this email or username already exists");
    }

    const file = req.file;
    const hashedPassword = await bcrypt.hash(password, CONFIG.SALT_ROUNDS || 10);

    // Parse niche if it's a string
    let nicheArray = niche;
    if (typeof niche === 'string') {
      try {
        nicheArray = JSON.parse(niche);
      } catch (e) {
        nicheArray = niche.split(',').map((n: string) => n.trim());
      }
    }

    const influencerData: any = {
      username,
      name,
      email,
      password: hashedPassword,
      mobileNumber: mobileNumber || '',
      platform,
      niche: nicheArray,
      bio: bio || '',
      location: location || '',
      image: file ? `${CONFIG.HOST}/static/uploads/${file.filename}` : 'default-profile.png',
      accountStatus: "Pending",
      isVerified: false,
      verificationLevel: "Basic",
      averageRating: 0,
      totalRatings: 0,
      collaborationPreferences: {
        minBudget: 0,
        contentType: [],
        preferredBrands: []
      }
    };

    const newInfluencer = await Influencer.create(influencerData);

    // Send registration email
    try {
      const emailData = {
        ...newInfluencer.toObject(),
        role: 'influencer',
        accountStatus: 'Pending',
        name: username
      };
      await sendRegistrationEmail(emailData);
    } catch (emailError) {
      console.error("Failed to send registration email:", emailError);
    }

    const influencerResponse = newInfluencer.toObject();
    const { password: _, ...cleanInfluencer } = influencerResponse;

    res.status(201).json({
      msg: "Influencer registered successfully. Awaiting verification.",
      influencer: cleanInfluencer,
      role: "influencer"
    });
  })
);

/* ----------------------------------------------------
   LOGIN
-----------------------------------------------------*/
router.post(
  "/login",
  validate(loginValidator),
  asyncHandler(async (req: Request, res: Response) => {
    const { email, password, role } = req.body;

    const user: any = await getUserByRole(role, { email });
    if (!user) throw new BadRequest(`No ${role} found with email ${email}`);
    console.log("passwors", user)

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new BadRequest("Invalid password");

    if (user.isAccepted === false || user.accountStatus === 'Pending') {
      return res.status(403).json({
        message: "Your account is awaiting admin approval.",
        accountStatus: user.accountStatus,
      });
    }

    if (user.accountStatus === 'Blocked') {
      return res.status(403).json({
        message: "Your account has been blocked. Please contact support.",
      });
    }

    const token = generateJwtToken(user as IBaseUser, role);
    res.cookie("token", token, CONFIG.COOKIE_SETTINGS as CookieOptions);

    user.lastLogin = new Date();
    await user.save();

    const userResponse = user.toObject();
    const { password: pwd, ...cleanUser } = userResponse;

    res.json({
      msg: "Logged in successfully",
      user: cleanUser,
      role: role
    });
  })
);;

/* ----------------------------------------------------
   FORGOT PASSWORD - REQUEST OTP
-----------------------------------------------------*/
router.post(
  "/forgot-password",
  validate(forgotPasswordRequestValidator),
  asyncHandler(async (req: Request, res: Response) => {
    const { email, role } = req.body;
    console.log("role", role)
    const Model = getModelByRole(role);
    if (!Model) throw new BadRequest("Invalid role");

    const user = await (Model as Model<IBrand | IInfluencer>).findOne({ email }).exec();
    if (!user) {
      // Don't reveal that user doesn't exist for security
      return res.json({
        msg: "If an account exists with this email, you will receive an OTP shortly.",
      });
    }

    // Generate OTP
    const otp = generateOTP(CONFIG.OTP_LENGTH || 6);

    // Store OTP with expiry
    otpStore.set(email, {
      otp,
      timestamp: Date.now(),
      role: role,
    });

    // Get display name based on role
    const displayName = getUserDisplayName(user, role);

    // Send OTP email
    try {
      await sendOTPEmail(email, otp, displayName);
    } catch (error) {
      console.error("Failed to send OTP email:", error);
      throw new BadRequest("Failed to send OTP. Please try again.");
    }

    res.json({
      msg: "OTP sent to your email",
      expiresIn: `${CONFIG.OTP_EXPIRY_MINUTES || 10} minutes`,
    });
  })
);

/* ----------------------------------------------------
   VERIFY OTP
-----------------------------------------------------*/
router.post(
  "/verify-otp",
  validate(verifyOTPValidator),
  asyncHandler(async (req: Request, res: Response) => {
    const { email, otp, role } = req.body;

    const lowerRole = role?.toLowerCase();
    if (!['BRAND', 'INFLUENCER'].includes(lowerRole)) {
      throw new BadRequest("Invalid role");
    }

    const storedData = otpStore.get(email);
    if (!storedData) {
      throw new BadRequest("OTP expired or not found");
    }

    // Check if OTP is expired
    const expiryTime = (CONFIG.OTP_EXPIRY_MINUTES || 10) * 60 * 1000;
    if (Date.now() - storedData.timestamp > expiryTime) {
      otpStore.delete(email);
      throw new BadRequest("OTP has expired");
    }

    // Check role matches
    if (storedData.role !== lowerRole) {
      throw new BadRequest("Invalid OTP for this role");
    }

    // Verify OTP
    if (storedData.otp !== otp) {
      throw new BadRequest("Invalid OTP");
    }

    // OTP verified successfully, remove it from store
    otpStore.delete(email);

    // Generate reset token
    const resetToken = generateResetToken(email, lowerRole);

    res.json({
      msg: "OTP verified successfully",
      resetToken,
    });
  })
);

/* ----------------------------------------------------
   RESET PASSWORD WITH TOKEN
-----------------------------------------------------*/
router.post(
  "/reset-password",
  validate(forgotPasswordValidator),
  asyncHandler(async (req: Request, res: Response) => {
    const { resetToken, newPassword, role } = req.body;

    const lowerRole = role?.toLowerCase();
    if (!['BRAND', 'INFLUENCER'].includes(lowerRole)) {
      throw new BadRequest("Invalid role");
    }

    let decoded: any;
    try {
      decoded = jwt.verify(resetToken, CONFIG.JWT_SECRET) as any;
    } catch (error) {
      throw new BadRequest("Invalid or expired reset token");
    }

    if (decoded.role !== lowerRole) {
      throw new BadRequest("Invalid token for this role");
    }

    const Model = getModelByRole(lowerRole);
    if (!Model) throw new BadRequest("Invalid role");

    const user = await (Model as Model<IBrand | IInfluencer>).findOne({ email: decoded.email }).exec();

    if (!user) throw new BadRequest(`${role} not found`);

    // Check if new password is same as old
    const isSame = await bcrypt.compare(newPassword, (user as any).password);
    if (isSame) {
      throw new BadRequest("New password cannot be the same as old password");
    }

    const hashed = await bcrypt.hash(newPassword, CONFIG.SALT_ROUNDS || 10);
    (user as any).password = hashed;
    await user.save();

    // Get display name based on role
    const displayName = getUserDisplayName(user, lowerRole);

    // Send password changed email
    try {
      await sendPasswordChangedEmail((user as any).email, displayName);
    } catch (emailError) {
      console.error("Failed to send password changed email:", emailError);
    }

    res.json({ msg: "Password reset successfully" });
  })
);

/* ----------------------------------------------------
   CHANGE PASSWORD (Authenticated)
-----------------------------------------------------*/
router.post(
  "/change-password",
  validate(forgotPasswordValidator),
  asyncHandler(async (req: Request, res: Response) => {
    const { newPassword } = req.body;
    const userReq = req.user as any;
    const { email, role } = userReq;

    const lowerRole = role?.toLowerCase();
     if (!['BRAND', 'INFLUENCER'].includes(lowerRole)) {
      throw new BadRequest("Invalid role");
    }

    const Model = getModelByRole(lowerRole);
    if (!Model) throw new BadRequest("Invalid role");

    const user = await (Model as Model<IBrand | IInfluencer>).findOne({ email }).exec();
    if (!user) throw new BadRequest(`${role} not found`);

    const isSame = await bcrypt.compare(newPassword, (user as any).password);
    if (isSame) {
      throw new BadRequest("New password cannot be the same as the old password");
    }

    const hashed = await bcrypt.hash(newPassword, CONFIG.SALT_ROUNDS || 10);
    (user as any).password = hashed;
    await user.save();

    // Get display name based on role
    const displayName = getUserDisplayName(user, lowerRole);

    // Send password changed email
    try {
      await sendPasswordChangedEmail(email, displayName);
    } catch (emailError) {
      console.error("Failed to send password changed email:", emailError);
    }

    res.json({ msg: "Password changed successfully" });
  })
);

/* ----------------------------------------------------
   UPDATE BRAND PROFILE
-----------------------------------------------------*/
router.patch(
  "/brand/update-profile",
  uploadLocal.single("logo"),
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;
    const { _id: userId, role } = userReq;

    if (role?.toLowerCase() !== 'brand') {
      throw new BadRequest("Unauthorized: Brand access required");
    }

    const {
      brandName,
      contactPerson,
      contactPosition,
      mobileNumber,
      businessType,
      industry,
      companySize,
      website,
      description,
      targetAudience,
      budgetRange,
      preferredInfluencerTypes,
      notificationPreferences,
      billingInfo
    } = req.body;

    const file = req.file;

    // Get current brand
    const currentBrand = await Brand.findById(userId).exec();
    if (!currentBrand) throw new NotFound("Brand not found");

    // Check if brandName is being changed and if it's unique
    if (brandName && brandName !== currentBrand.brandName) {
      const existingBrand = await Brand.findOne({ brandName }).exec();
      if (existingBrand) {
        throw new BadRequest("Brand name already taken");
      }
    }

    // Prepare update data
    const updateData: any = {};

    if (brandName) updateData.brandName = brandName;
    if (contactPerson) updateData.contactPerson = contactPerson;
    if (contactPosition !== undefined) updateData.contactPosition = contactPosition;
    if (mobileNumber !== undefined) updateData.mobileNumber = mobileNumber;
    if (businessType !== undefined) updateData.businessType = businessType;
    if (industry) {
      let industryArray = industry;
      if (typeof industry === 'string') {
        try {
          industryArray = JSON.parse(industry);
        } catch (e) {
          industryArray = industry.split(',').map((i: string) => i.trim());
        }
      }
      updateData.industry = industryArray;
    }
    if (companySize !== undefined) updateData.companySize = companySize;
    if (website !== undefined) updateData.website = website;
    if (description !== undefined) updateData.description = description;

    // Handle nested objects
    if (targetAudience) {
      try {
        updateData.targetAudience = typeof targetAudience === 'string'
          ? JSON.parse(targetAudience)
          : targetAudience;
      } catch (e) {
        throw new BadRequest("Invalid targetAudience format");
      }
    }

    if (budgetRange) {
      try {
        updateData.budgetRange = typeof budgetRange === 'string'
          ? JSON.parse(budgetRange)
          : budgetRange;
      } catch (e) {
        throw new BadRequest("Invalid budgetRange format");
      }
    }

    if (preferredInfluencerTypes) {
      try {
        updateData.preferredInfluencerTypes = typeof preferredInfluencerTypes === 'string'
          ? JSON.parse(preferredInfluencerTypes)
          : preferredInfluencerTypes;
      } catch (e) {
        throw new BadRequest("Invalid preferredInfluencerTypes format");
      }
    }

    if (notificationPreferences) {
      try {
        updateData.notificationPreferences = typeof notificationPreferences === 'string'
          ? JSON.parse(notificationPreferences)
          : notificationPreferences;
      } catch (e) {
        throw new BadRequest("Invalid notificationPreferences format");
      }
    }

    if (billingInfo) {
      try {
        updateData.billingInfo = typeof billingInfo === 'string'
          ? JSON.parse(billingInfo)
          : billingInfo;
      } catch (e) {
        throw new BadRequest("Invalid billingInfo format");
      }
    }

    // Handle logo upload
    if (file) {
      // Remove old logo if exists and not default
      if (currentBrand.logo && !currentBrand.logo.includes('default-brand-logo')) {
        const oldFileName = currentBrand.logo.split('/').pop();
        if (oldFileName) {
          const oldFilePath = path.join(__dirname, '../../uploads/', oldFileName);
          if (fs.existsSync(oldFilePath)) {
            fs.unlinkSync(oldFilePath);
          }
        }
      }
      updateData.logo = `${CONFIG.HOST}/static/uploads/${file.filename}`;
    }

    // Update brand
    const updatedBrand = await Brand.findByIdAndUpdate(userId, updateData, {
      new: true
    }).select("-password -verificationDocuments").exec();

    if (!updatedBrand) throw new BadRequest("Profile update failed");

    res.json({
      message: "Brand profile updated successfully",
      brand: updatedBrand
    });
  })
);

/* ----------------------------------------------------
   UPDATE INFLUENCER PROFILE
-----------------------------------------------------*/
router.patch(
  "/influencer/update-profile",
  uploadLocal.single("image"),
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;
    const { _id: userId, role } = userReq;

    if (role?.toLowerCase() !== 'influencer') {
      throw new BadRequest("Unauthorized: Influencer access required");
    }

    const {
      username,
      name,
      mobileNumber,
      address,
      bio,
      niche,
      platform,
      location,
      languages,
      collaborationPreferences,
      portfolio
    } = req.body;

    const file = req.file;

    // Get current influencer
    const currentInfluencer = await Influencer.findById(userId).exec();
    if (!currentInfluencer) throw new NotFound("Influencer not found");

    // Check if username is being changed and if it's unique
    if (username && username !== currentInfluencer.username) {
      const existingInfluencer = await Influencer.findOne({ username }).exec();
      if (existingInfluencer) {
        throw new BadRequest("Username already taken");
      }
    }

    // Prepare update data
    const updateData: any = {};

    if (username) updateData.username = username;
    if (name) updateData.name = name;
    if (mobileNumber !== undefined) updateData.mobileNumber = mobileNumber;
    if (address !== undefined) updateData.address = address;
    if (bio !== undefined) updateData.bio = bio;
    if (platform) updateData.platform = platform;
    if (location !== undefined) updateData.location = location;

    if (niche) {
      let nicheArray = niche;
      if (typeof niche === 'string') {
        try {
          nicheArray = JSON.parse(niche);
        } catch (e) {
          nicheArray = niche.split(',').map((n: string) => n.trim());
        }
      }
      updateData.niche = nicheArray;
    }

    if (languages) {
      let languagesArray = languages;
      if (typeof languages === 'string') {
        try {
          languagesArray = JSON.parse(languages);
        } catch (e) {
          languagesArray = languages.split(',').map((l: string) => l.trim());
        }
      }
      updateData.languages = languagesArray;
    }

    // Handle nested objects
    if (collaborationPreferences) {
      try {
        updateData.collaborationPreferences = typeof collaborationPreferences === 'string'
          ? JSON.parse(collaborationPreferences)
          : collaborationPreferences;
      } catch (e) {
        throw new BadRequest("Invalid collaborationPreferences format");
      }
    }

    if (portfolio) {
      try {
        updateData.portfolio = typeof portfolio === 'string'
          ? JSON.parse(portfolio)
          : portfolio;
      } catch (e) {
        throw new BadRequest("Invalid portfolio format");
      }
    }

    // Handle image upload
    if (file) {
      // Remove old image if exists and not default
      if (currentInfluencer.image && !currentInfluencer.image.includes('default-profile')) {
        const oldFileName = currentInfluencer.image.split('/').pop();
        if (oldFileName) {
          const oldFilePath = path.join(__dirname, '../../uploads/', oldFileName);
          if (fs.existsSync(oldFilePath)) {
            fs.unlinkSync(oldFilePath);
          }
        }
      }
      updateData.image = `${CONFIG.HOST}/static/uploads/${file.filename}`;
    }

    // Update influencer
    const updatedInfluencer = await Influencer.findByIdAndUpdate(userId, updateData, {
      new: true
    }).select("-password").exec();

    if (!updatedInfluencer) throw new BadRequest("Profile update failed");

    res.json({
      message: "Influencer profile updated successfully",
      influencer: updatedInfluencer
    });
  })
);

/* ----------------------------------------------------
   VERIFY ACCOUNT (Admin only)
-----------------------------------------------------*/
router.patch(
  "/admin/verify/:role/:id",
  validate(idValidater),
  asyncHandler(async (req: Request, res: Response) => {
    const { role, id } = req.params;
    const { isVerified, accountStatus, verificationLevel } = req.body;
    const userReq = req.user as any;

    // Check if requester is admin
    const userRole = userReq.role;
    if (userRole?.toLowerCase() !== 'admin') {
      throw new Unauthorized("Unauthorized: Admin access required");
    }

    const inputRole = role?.toLowerCase()?.trim();

    let modelRole: 'BRAND' | 'INFLUENCER';

    if (inputRole === 'brand') {
      modelRole = 'BRAND';
    } else if (inputRole === 'influencer') {
      modelRole = 'INFLUENCER';
    } else {
      throw new BadRequest("Invalid role. Must be 'brand' or 'influencer'");
    }

    const Model = getModelByRole(modelRole);
    if (!Model) throw new BadRequest("Invalid role");

    const updateData: any = {};

    if (isVerified !== undefined) updateData.isVerified = isVerified;
    if (accountStatus) updateData.accountStatus = accountStatus;
    if (verificationLevel && inputRole === 'influencer') {
      updateData.verificationLevel = verificationLevel;
    }

    updateData.updatedAt = new Date();

    const updatedUser = await (Model as Model<IBrand | IInfluencer>).findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).exec();

    if (!updatedUser) throw new NotFound(`${role} not found`);

    res.json({
      msg: `${role} verification status updated successfully`,
      user: updatedUser,
    });
  })
);

/* ----------------------------------------------------
   DELETE ACCOUNT
-----------------------------------------------------*/
router.delete(
  "/delete-account",
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;
    const { _id: userId, role, email } = userReq;
    const { password } = req.body;

    if (!password) {
      throw new BadRequest("Password is required to delete account");
    }

    const lowerRole = role?.toLowerCase();
    if (!['brand', 'influencer'].includes(lowerRole)) {
      throw new BadRequest("Invalid role");
    }

    const Model = getModelByRole(lowerRole);
    if (!Model) throw new BadRequest("Invalid role");

    const user = await (Model as Model<IBrand | IInfluencer>).findById(userId).exec();
    if (!user) throw new NotFound(`${role} not found`);

    // Verify password
    const isMatch = await bcrypt.compare(password, (user as any).password);
    if (!isMatch) {
      throw new BadRequest("Invalid password");
    }

    // Delete user
    await (Model as Model<IBrand | IInfluencer>).findByIdAndDelete(userId).exec();

    // TODO: Send account deletion notification email

    res.json({
      msg: "Account deleted successfully",
      deleted: true
    });
  })
);

/* ----------------------------------------------------
   LOGOUT
-----------------------------------------------------*/
router.post(
  "/logout",
  asyncHandler(async (req: Request, res: Response) => {
    res.clearCookie("token");
    res.json({ msg: "Logged out successfully" });
  })
);

/* ----------------------------------------------------
   ADMIN: GET ALL BRANDS (Admin only)
-----------------------------------------------------*/
router.get(
  "/admin/brands",
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;

    // Check if requester is admin
    if (userReq?.role?.toLowerCase() !== 'admin') {
      throw new Unauthorized("Unauthorized: Admin access required");
    }

    const {
      page = 1,
      limit = 20,
      search = '',
      accountStatus,
      isVerified,
      industry,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build filter query
    const filter: any = {};

    if (search) {
      filter.$or = [
        { brandName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { contactPerson: { $regex: search, $options: 'i' } }
      ];
    }

    if (accountStatus) {
      filter.accountStatus = accountStatus;
    }

    if (isVerified !== undefined) {
      filter.isVerified = isVerified === 'true';
    }

    if (industry) {
      filter.industry = { $in: Array.isArray(industry) ? industry : [industry] };
    }

    // Build sort
    const sort: any = {};
    sort[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination
    const [brands, total] = await Promise.all([
      Brand.find(filter)
        .select("-password -verificationDocuments")
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean()
        .exec(),
      Brand.countDocuments(filter)
    ]);

    // Calculate active and completed campaigns for each brand
    const brandsWithStats = brands.map(brand => {
      const brandObj = brand as any;
      const previousCampaigns = brandObj.previousCampaigns || [];

      return {
        ...brandObj,
        activeCampaigns: previousCampaigns.filter((c: any) => c.status === 'Ongoing').length,
        completedCampaigns: previousCampaigns.filter((c: any) => c.status === 'Completed').length,
        totalCampaigns: brandObj.totalCampaigns || 0,
        totalSpent: brandObj.totalSpent || 0
      };
    });

    res.json({
      brands: brandsWithStats,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalItems: total,
        itemsPerPage: limitNum
      }
    });
  })
);

/* ----------------------------------------------------
   ADMIN: GET ALL INFLUENCERS (Admin only)
-----------------------------------------------------*/
router.get(
  "/admin/influencers",
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;

    // Check if requester is admin
    if (userReq?.role?.toLowerCase() !== 'admin') {
      throw new Unauthorized("Unauthorized: Admin access required");
    }

    const {
      page = 1,
      limit = 20,
      search = '',
      accountStatus,
      isVerified,
      verificationLevel,
      niche,
      platform,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build filter query
    const filter: any = {};

    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } }
      ];
    }

    if (accountStatus) {
      filter.accountStatus = accountStatus;
    }

    if (isVerified !== undefined) {
      filter.isVerified = isVerified === 'true';
    }

    if (verificationLevel) {
      filter.verificationLevel = verificationLevel;
    }

    if (niche) {
      filter.niche = { $in: Array.isArray(niche) ? niche : [niche] };
    }

    if (platform) {
      filter.platform = platform;
    }

    // Build sort
    const sort: any = {};
    sort[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination
    const [influencers, total] = await Promise.all([
      Influencer.find(filter)
        .select("-password")
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean()
        .exec(),
      Influencer.countDocuments(filter)
    ]);

    // Add calculated fields
    const influencersWithStats = influencers.map(influencer => {
      const influencerObj = influencer as any;
      return {
        ...influencerObj,
        averageRating: influencerObj.averageRating || 0,
        totalRatings: influencerObj.totalRatings || 0
      };
    });

    res.json({
      influencers: influencersWithStats,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalItems: total,
        itemsPerPage: limitNum
      }
    });
  })
);

/* ----------------------------------------------------
   ADMIN: GET USER STATISTICS (Admin only)
-----------------------------------------------------*/
router.get(
  "/admin/user-stats",
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;

    // Check if requester is admin
    if (userReq?.role?.toLowerCase() !== 'admin') {
      throw new Unauthorized("Unauthorized: Admin access required");
    }

    const [brandStats, influencerStats, recentBrands, recentInfluencers] = await Promise.all([
      // Brand statistics
      Brand.aggregate([
        {
          $group: {
            _id: null,
            totalBrands: { $sum: 1 },
            verifiedBrands: {
              $sum: { $cond: [{ $eq: ["$isVerified", true] }, 1, 0] }
            },
            pendingBrands: {
              $sum: { $cond: [{ $eq: ["$accountStatus", "Pending"] }, 1, 0] }
            },
            activeBrands: {
              $sum: { $cond: [{ $eq: ["$accountStatus", "Active"] }, 1, 0] }
            },
            blockedBrands: {
              $sum: { $cond: [{ $eq: ["$accountStatus", "Blocked"] }, 1, 0] }
            },
            totalCampaigns: { $sum: { $ifNull: ["$totalCampaigns", 0] } },
            totalSpent: { $sum: { $ifNull: ["$totalSpent", 0] } },
            recentBrands: {
              $sum: {
                $cond: [{
                  $gte: ["$createdAt", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)]
                }, 1, 0]
              }
            }
          }
        }
      ]),

      // Influencer statistics
      Influencer.aggregate([
        {
          $group: {
            _id: null,
            totalInfluencers: { $sum: 1 },
            verifiedInfluencers: {
              $sum: { $cond: [{ $eq: ["$isVerified", true] }, 1, 0] }
            },
            pendingInfluencers: {
              $sum: { $cond: [{ $eq: ["$accountStatus", "Pending"] }, 1, 0] }
            },
            activeInfluencers: {
              $sum: { $cond: [{ $eq: ["$accountStatus", "Active"] }, 1, 0] }
            },
            blockedInfluencers: {
              $sum: { $cond: [{ $eq: ["$accountStatus", "Blocked"] }, 1, 0] }
            },
            averageRating: { $avg: { $ifNull: ["$averageRating", 0] } },
            recentInfluencers: {
              $sum: {
                $cond: [{
                  $gte: ["$createdAt", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)]
                }, 1, 0]
              }
            },
            // Verification level breakdown
            basicVerified: {
              $sum: { $cond: [{ $eq: ["$verificationLevel", "Basic"] }, 1, 0] }
            },
            intermediateVerified: {
              $sum: { $cond: [{ $eq: ["$verificationLevel", "Intermediate"] }, 1, 0] }
            },
            advancedVerified: {
              $sum: { $cond: [{ $eq: ["$verificationLevel", "Advanced"] }, 1, 0] }
            }
          }
        }
      ]),

      // Recent brands (last 10)
      Brand.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .select("brandName email accountStatus isVerified createdAt")
        .lean()
        .exec(),

      // Recent influencers (last 10)
      Influencer.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .select("username name email accountStatus isVerified verificationLevel createdAt")
        .lean()
        .exec()
    ]);

    const brandStatsResult = brandStats[0] || {
      totalBrands: 0,
      verifiedBrands: 0,
      pendingBrands: 0,
      activeBrands: 0,
      blockedBrands: 0,
      totalCampaigns: 0,
      totalSpent: 0,
      recentBrands: 0
    };

    const influencerStatsResult = influencerStats[0] || {
      totalInfluencers: 0,
      verifiedInfluencers: 0,
      pendingInfluencers: 0,
      activeInfluencers: 0,
      blockedInfluencers: 0,
      averageRating: 0,
      recentInfluencers: 0,
      basicVerified: 0,
      intermediateVerified: 0,
      advancedVerified: 0
    };

    res.json({
      summary: {
        totalUsers: brandStatsResult.totalBrands + influencerStatsResult.totalInfluencers,
        totalBrands: brandStatsResult.totalBrands,
        totalInfluencers: influencerStatsResult.totalInfluencers,
        activeUsers: brandStatsResult.activeBrands + influencerStatsResult.activeInfluencers,
        pendingApprovals: brandStatsResult.pendingBrands + influencerStatsResult.pendingInfluencers
      },
      brandStats: {
        ...brandStatsResult,
        verificationRate: brandStatsResult.totalBrands > 0
          ? Math.round((brandStatsResult.verifiedBrands / brandStatsResult.totalBrands) * 100)
          : 0,
        activeRate: brandStatsResult.totalBrands > 0
          ? Math.round((brandStatsResult.activeBrands / brandStatsResult.totalBrands) * 100)
          : 0,
        averageCampaignsPerBrand: brandStatsResult.totalBrands > 0
          ? Math.round(brandStatsResult.totalCampaigns / brandStatsResult.totalBrands)
          : 0
      },
      influencerStats: {
        ...influencerStatsResult,
        verificationRate: influencerStatsResult.totalInfluencers > 0
          ? Math.round((influencerStatsResult.verifiedInfluencers / influencerStatsResult.totalInfluencers) * 100)
          : 0,
        activeRate: influencerStatsResult.totalInfluencers > 0
          ? Math.round((influencerStatsResult.activeInfluencers / influencerStatsResult.totalInfluencers) * 100)
          : 0,
        averageRating: parseFloat(influencerStatsResult.averageRating.toFixed(2))
      },
      recentActivity: {
        recentBrands,
        recentInfluencers
      }
    });
  })
);

/* ----------------------------------------------------
   BRANDS: VIEW ALL INFLUENCERS (Brand access only)
-----------------------------------------------------*/
router.get(
  "/brand/influencers",
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;

    // Check if requester is a brand
    if (userReq?.role?.toLowerCase() !== 'brand') {
      throw new Unauthorized("Unauthorized: Brand access required");
    }

    const {
      page = 1,
      limit = 20,
      search = '',
      niche,
      platform,
      location,
      verificationLevel,
      minRating = 0,
      sortBy = 'averageRating',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build filter query
    const filter: any = {
      accountStatus: 'Active', // Only show active influencers
      isVerified: true // Only show verified influencers
    };

    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } }
      ];
    }

    if (niche) {
      filter.niche = { $in: Array.isArray(niche) ? niche : [niche] };
    }

    if (platform) {
      filter.platform = platform;
    }

    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }

    if (verificationLevel) {
      filter.verificationLevel = verificationLevel;
    }

    // Filter by minimum rating
    if (minRating) {
      filter.averageRating = { $gte: parseFloat(minRating as string) };
    }

    // Build sort
    const sort: any = {};
    sort[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination
    const [influencers, total] = await Promise.all([
      Influencer.find(filter)
        .select("username name email image bio niche platform location averageRating totalRatings verificationLevel socialLinks languages collaborationPreferences createdAt")
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean()
        .exec(),
      Influencer.countDocuments(filter)
    ]);

    // Format response for brand view
    const influencersForBrands = influencers.map(influencer => {
      const influencerObj = influencer as any;
      return {
        _id: influencerObj._id,
        username: influencerObj.username,
        name: influencerObj.name,
        image: influencerObj.image,
        bio: influencerObj.bio,
        niche: influencerObj.niche,
        platform: influencerObj.platform,
        location: influencerObj.location,
        averageRating: influencerObj.averageRating || 0,
        totalRatings: influencerObj.totalRatings || 0,
        verificationLevel: influencerObj.verificationLevel || 'Basic',
        socialLinks: influencerObj.socialLinks || {},
        languages: influencerObj.languages || [],
        collaborationPreferences: influencerObj.collaborationPreferences || {},
        profileComplete: Boolean(
          influencerObj.username &&
          influencerObj.name &&
          influencerObj.image &&
          influencerObj.bio &&
          influencerObj.niche?.length > 0 &&
          influencerObj.platform
        ),
        createdAt: influencerObj.createdAt
      };
    });

    res.json({
      influencers: influencersForBrands,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalItems: total,
        itemsPerPage: limitNum
      }
    });
  })
);

/* ----------------------------------------------------
   INFLUENCERS: VIEW ALL BRANDS (Influencer access only)
-----------------------------------------------------*/
router.get(
  "/influencer/brands",
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;

    // Check if requester is an influencer
    if (userReq?.role?.toLowerCase() !== 'influencer') {
      throw new Unauthorized("Unauthorized: Influencer access required");
    }

    const {
      page = 1,
      limit = 20,
      search = '',
      industry,
      companySize,
      location,
      sortBy = 'totalCampaigns',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build filter query
    const filter: any = {
      accountStatus: 'Active', // Only show active brands
      isVerified: true // Only show verified brands
    };

    if (search) {
      filter.$or = [
        { brandName: { $regex: search, $options: 'i' } },
        { contactPerson: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (industry) {
      filter.industry = { $in: Array.isArray(industry) ? industry : [industry] };
    }

    if (companySize) {
      filter.companySize = companySize;
    }

    // Build sort
    const sort: any = {};
    sort[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination
    const [brands, total] = await Promise.all([
      Brand.find(filter)
        .select("brandName contactPerson email logo website description industry companySize totalCampaigns totalSpent socialLinks targetAudience budgetRange preferredInfluencerTypes createdAt")
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean()
        .exec(),
      Brand.countDocuments(filter)
    ]);

    // Format response for influencer view
    const brandsForInfluencers = brands.map(brand => {
      const brandObj = brand as any;
      const previousCampaigns = brandObj.previousCampaigns || [];

      return {
        _id: brandObj._id,
        brandName: brandObj.brandName,
        contactPerson: brandObj.contactPerson,
        logo: brandObj.logo,
        website: brandObj.website,
        description: brandObj.description,
        industry: brandObj.industry || [],
        companySize: brandObj.companySize || '',
        totalCampaigns: brandObj.totalCampaigns || 0,
        totalSpent: brandObj.totalSpent || 0,
        activeCampaigns: previousCampaigns.filter((c: any) => c.status === 'Ongoing').length,
        completedCampaigns: previousCampaigns.filter((c: any) => c.status === 'Completed').length,
        socialLinks: brandObj.socialLinks || {},
        targetAudience: brandObj.targetAudience || {},
        budgetRange: brandObj.budgetRange || {},
        preferredInfluencerTypes: brandObj.preferredInfluencerTypes || [],
        profileComplete: Boolean(
          brandObj.brandName &&
          brandObj.contactPerson &&
          brandObj.industry?.length > 0 &&
          brandObj.description &&
          brandObj.logo
        ),
        createdAt: brandObj.createdAt
      };
    });

    res.json({
      brands: brandsForInfluencers,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(total / limitNum),
        totalItems: total,
        itemsPerPage: limitNum
      }
    });
  })
);

/* ----------------------------------------------------
   GET INFLUENCER DETAILS FOR BRAND VIEW
-----------------------------------------------------*/
router.get(
  "/brand/influencer/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;
    const { id } = req.params;

    // Check if requester is a brand
    if (userReq?.role?.toLowerCase() !== 'brand') {
      throw new Unauthorized("Unauthorized: Brand access required");
    }

    const influencer = await Influencer.findOne({
      _id: id,
      accountStatus: 'Active',
      isVerified: true
    })
      .select("username name email image bio niche platform location averageRating totalRatings verificationLevel socialLinks languages collaborationPreferences portfolio createdAt")
      .lean()
      .exec();

    if (!influencer) {
      throw new NotFound("Influencer not found or not available");
    }

    const influencerObj = influencer as any;

    res.json({
      influencer: {
        _id: influencerObj._id,
        username: influencerObj.username,
        name: influencerObj.name,
        email: influencerObj.email,
        image: influencerObj.image,
        bio: influencerObj.bio,
        niche: influencerObj.niche,
        platform: influencerObj.platform,
        location: influencerObj.location,
        averageRating: influencerObj.averageRating || 0,
        totalRatings: influencerObj.totalRatings || 0,
        verificationLevel: influencerObj.verificationLevel || 'Basic',
        socialLinks: influencerObj.socialLinks || {},
        languages: influencerObj.languages || [],
        collaborationPreferences: influencerObj.collaborationPreferences || {},
        portfolio: influencerObj.portfolio || [],
        profileComplete: Boolean(
          influencerObj.username &&
          influencerObj.name &&
          influencerObj.image &&
          influencerObj.bio &&
          influencerObj.niche?.length > 0 &&
          influencerObj.platform
        ),
        createdAt: influencerObj.createdAt
      }
    });
  })
);

/* ----------------------------------------------------
   GET BRAND DETAILS FOR INFLUENCER VIEW
-----------------------------------------------------*/
router.get(
  "/influencer/brand/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;
    const { id } = req.params;

    // Check if requester is an influencer
    if (userReq?.role?.toLowerCase() !== 'influencer') {
      throw new Unauthorized("Unauthorized: Influencer access required");
    }

    const brand = await Brand.findOne({
      _id: id,
      accountStatus: 'Active',
      isVerified: true
    })
      .select("brandName contactPerson email logo website description industry companySize totalCampaigns totalSpent socialLinks targetAudience budgetRange preferredInfluencerTypes notificationPreferences createdAt")
      .lean()
      .exec();

    if (!brand) {
      throw new NotFound("Brand not found or not available");
    }

    const brandObj = brand as any;
    const previousCampaigns = brandObj.previousCampaigns || [];

    res.json({
      brand: {
        _id: brandObj._id,
        brandName: brandObj.brandName,
        contactPerson: brandObj.contactPerson,
        email: brandObj.email,
        logo: brandObj.logo,
        website: brandObj.website,
        description: brandObj.description,
        industry: brandObj.industry || [],
        companySize: brandObj.companySize || '',
        totalCampaigns: brandObj.totalCampaigns || 0,
        totalSpent: brandObj.totalSpent || 0,
        activeCampaigns: previousCampaigns.filter((c: any) => c.status === 'Ongoing').length,
        completedCampaigns: previousCampaigns.filter((c: any) => c.status === 'Completed').length,
        socialLinks: brandObj.socialLinks || {},
        targetAudience: brandObj.targetAudience || {},
        budgetRange: brandObj.budgetRange || {},
        preferredInfluencerTypes: brandObj.preferredInfluencerTypes || [],
        notificationPreferences: brandObj.notificationPreferences || {},
        profileComplete: Boolean(
          brandObj.brandName &&
          brandObj.contactPerson &&
          brandObj.industry?.length > 0 &&
          brandObj.description &&
          brandObj.logo
        ),
        createdAt: brandObj.createdAt
      }
    });
  })
);

/* ----------------------------------------------------
   GET PUBLIC INFLUENCER PROFILE (No authentication required)
-----------------------------------------------------*/
router.get(
  "/public/influencer/:username",
  asyncHandler(async (req: Request, res: Response) => {
    const { username } = req.params;

    const influencer = await Influencer.findOne({
      username,
      accountStatus: 'Active',
      isVerified: true
    })
      .select("username name image bio niche platform location averageRating totalRatings verificationLevel socialLinks languages portfolio createdAt")
      .lean()
      .exec();

    if (!influencer) {
      throw new NotFound("Influencer not found or not available");
    }

    const influencerObj = influencer as any;

    res.json({
      influencer: {
        _id: influencerObj._id,
        username: influencerObj.username,
        name: influencerObj.name,
        image: influencerObj.image,
        bio: influencerObj.bio,
        niche: influencerObj.niche,
        platform: influencerObj.platform,
        location: influencerObj.location,
        averageRating: influencerObj.averageRating || 0,
        totalRatings: influencerObj.totalRatings || 0,
        verificationLevel: influencerObj.verificationLevel || 'Basic',
        socialLinks: influencerObj.socialLinks || {},
        languages: influencerObj.languages || [],
        portfolio: influencerObj.portfolio || [],
        profileComplete: Boolean(
          influencerObj.username &&
          influencerObj.name &&
          influencerObj.image &&
          influencerObj.bio &&
          influencerObj.niche?.length > 0 &&
          influencerObj.platform
        ),
        createdAt: influencerObj.createdAt
      }
    });
  })
);

/* ----------------------------------------------------
   GET PUBLIC BRAND PROFILE (No authentication required)
-----------------------------------------------------*/
router.get(
  "/public/brand/:brandName",
  asyncHandler(async (req: Request, res: Response) => {
    const { brandName } = req.params;

    const brand = await Brand.findOne({
      brandName,
      accountStatus: 'Active',
      isVerified: true
    })
      .select("brandName contactPerson logo website description industry companySize totalCampaigns totalSpent socialLinks createdAt")
      .lean()
      .exec();

    if (!brand) {
      throw new NotFound("Brand not found or not available");
    }

    const brandObj = brand as any;
    const previousCampaigns = brandObj.previousCampaigns || [];

    res.json({
      brand: {
        _id: brandObj._id,
        brandName: brandObj.brandName,
        contactPerson: brandObj.contactPerson,
        logo: brandObj.logo,
        website: brandObj.website,
        description: brandObj.description,
        industry: brandObj.industry || [],
        companySize: brandObj.companySize || '',
        totalCampaigns: brandObj.totalCampaigns || 0,
        totalSpent: brandObj.totalSpent || 0,
        activeCampaigns: previousCampaigns.filter((c: any) => c.status === 'Ongoing').length,
        completedCampaigns: previousCampaigns.filter((c: any) => c.status === 'Completed').length,
        socialLinks: brandObj.socialLinks || {},
        profileComplete: Boolean(
          brandObj.brandName &&
          brandObj.contactPerson &&
          brandObj.industry?.length > 0 &&
          brandObj.description &&
          brandObj.logo
        ),
        createdAt: brandObj.createdAt
      }
    });
  })
);

/* ----------------------------------------------------
   ADMIN: APPROVE/REJECT USER REGISTRATION
-----------------------------------------------------*/
router.patch(
  "/admin/approve/:role/:id",
  validate(idValidater),
  asyncHandler(async (req: Request, res: Response) => {
    const { role, id } = req.params;
    const { action, reason } = req.body;
    const userReq = req.user as any;

    // Check if requester is admin
    if (userReq?.role?.toLowerCase() !== 'admin') {
      throw new Unauthorized("Unauthorized: Admin access required");
    }

    // Validate action
    if (!['accept', 'reject'].includes(action)) {
      throw new BadRequest("Invalid action. Must be 'accept' or 'reject'");
    }

    const inputRole = role?.toLowerCase()?.trim();

    let modelRole: 'BRAND' | 'INFLUENCER';

    if (inputRole === 'brand') {
      modelRole = 'BRAND';
    } else if (inputRole === 'influencer') {
      modelRole = 'INFLUENCER';
    } else {
      throw new BadRequest("Invalid role. Must be 'brand' or 'influencer'");
    }

    const Model = getModelByRole(modelRole);

    if (!Model) {
      throw new BadRequest("Invalid role configuration");
    }

    // Find user
    const user = await (Model as Model<IBrand | IInfluencer>).findById(id).exec();
    if (!user) {
      throw new NotFound(`${inputRole} not found`);
    }

    // Check current status
    if (user.accountStatus !== 'Pending') {
      throw new BadRequest(`User is already ${user.accountStatus}`);
    }

    // Prepare update data
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (action === 'accept') {
      updateData.accountStatus = 'Active';
      updateData.isVerified = true;
      updateData.approvedAt = new Date();
      updateData.approvedBy = userReq._id;

      // Send approval email
      try {
        await sendApprovalEmail(
          (user as any).email,
          getUserDisplayName(user, inputRole), // using lowercase for display/email logic
          inputRole
        );
      } catch (emailError) {
        console.error("Failed to send approval email:", emailError);
      }
    } else if (action === 'reject') {
      updateData.accountStatus = 'Rejected';
      updateData.rejectionReason = reason || 'Registration rejected by admin';
      updateData.rejectedAt = new Date();
      updateData.rejectedBy = userReq._id;

      // Send rejection email
      try {
        await sendRejectionEmail(
          (user as any).email,
          getUserDisplayName(user, inputRole),
          inputRole,
          reason
        );
      } catch (emailError) {
        console.error("Failed to send rejection email:", emailError);
      }
    }

    // Update user
    const updatedUser = await (Model as Model<IBrand | IInfluencer>).findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).exec();

    if (!updatedUser) {
      throw new BadRequest("Failed to update user");
    }

    res.json({
      msg: `${inputRole} ${action}ed successfully`,
      user: updatedUser,
      action: action,
    });
  })
);

/* ----------------------------------------------------
   ADMIN: UPDATE VERIFICATION LEVEL (Influencers only)
-----------------------------------------------------*/
router.patch(
  "/admin/verification-level/:id",
  validate(idValidater),
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { verificationLevel, notes } = req.body;
    const userReq = req.user as any;

    // Check if requester is admin
    if (userReq?.role?.toLowerCase() !== 'admin') {
      throw new Unauthorized("Unauthorized: Admin access required");
    }

    // Validate verification level
    const validLevels = ['Basic', 'Intermediate', 'Advanced'];
    if (!verificationLevel || !validLevels.includes(verificationLevel)) {
      throw new BadRequest("Invalid verification level. Must be: Basic, Intermediate, or Advanced");
    }

    // Find influencer
    const influencer = await Influencer.findById(id).exec();
    if (!influencer) {
      throw new NotFound("Influencer not found");
    }

    // Check if influencer is active
    if (influencer.accountStatus !== 'Active') {
      throw new BadRequest("Cannot update verification level for inactive influencer");
    }

    // Update verification level
    const updateData: any = {
      verificationLevel,
      updatedAt: new Date(),
      verificationUpdatedBy: userReq._id,
      verificationUpdatedAt: new Date()
    };

    if (notes) {
      updateData.verificationNotes = notes;
    }

    // Add to verification history
    const verificationHistoryEntry = {
      previousLevel: influencer.verificationLevel || 'Basic',
      newLevel: verificationLevel,
      updatedBy: userReq._id,
      updatedAt: new Date(),
      notes: notes || 'Verification level updated'
    };

    updateData.$push = { verificationHistory: verificationHistoryEntry };

    const updatedInfluencer = await Influencer.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).exec();

    if (!updatedInfluencer) throw new BadRequest("Failed to update verification level");

    res.json({
      msg: "Verification level updated successfully",
      influencer: updatedInfluencer,
      previousLevel: influencer.verificationLevel,
      newLevel: verificationLevel
    });
  })
);



/* ----------------------------------------------------
   BRAND DASHBOARD (Brand access only)
-----------------------------------------------------*/
router.get(
  "/brand/dashboard",
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;

    // Check if requester is a brand
    if (userReq?.role?.toLowerCase() !== 'brand') {
      throw new Unauthorized("Unauthorized: Brand access required");
    }

    const brandId = userReq._id;

    // Get current date for calculations
    const currentDate = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(currentDate.getDate() - 30);

    // Execute multiple queries in parallel for performance
    const [
      brand,
      collaborations,
      recentInfluencers,
      stats,
      upcomingDeliverables,
      activeCampaigns
    ] = await Promise.all([
      // Get brand details
      Brand.findById(brandId)
        .select("brandName logo totalCampaigns totalSpent accountStatus isVerified createdAt")
        .lean()
        .exec(),

      // Get recent collaborations
      Collaboration.find({ brand: brandId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('influencer', 'username name image platform')
        .select("title status budget currency proposedStartDate proposedEndDate progress")
        .lean()
        .exec(),

      // Get recent influencers collaborated with
      Collaboration.aggregate([
        { $match: { brand: new mongoose.Types.ObjectId(brandId) } },
        { $sort: { createdAt: -1 } },
        { $group: { _id: "$influencer", lastCollaboration: { $first: "$createdAt" } } },
        { $sort: { lastCollaboration: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'influencers',
            localField: '_id',
            foreignField: '_id',
            as: 'influencer'
          }
        },
        { $unwind: '$influencer' },
        {
          $project: {
            _id: '$influencer._id',
            username: '$influencer.username',
            name: '$influencer.name',
            image: '$influencer.image',
            platform: '$influencer.platform',
            averageRating: '$influencer.averageRating',
            lastCollaboration: 1
          }
        }
      ]),

      // Get collaboration statistics
      Collaboration.aggregate([
        { $match: { brand: new mongoose.Types.ObjectId(brandId) } },
        {
          $group: {
            _id: null,
            totalCollaborations: { $sum: 1 },
            totalBudget: { $sum: "$budget" },
            completedCollaborations: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] }
            },
            activeCollaborations: {
              $sum: { $cond: [{ $eq: ["$status", "in_progress"] }, 1, 0] }
            },
            pendingCollaborations: {
              $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] }
            },
            // Last 30 days collaborations
            recentCollaborations: {
              $sum: {
                $cond: [{ $gte: ["$createdAt", thirtyDaysAgo] }, 1, 0]
              }
            },
            // Last 30 days spend
            recentSpend: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gte: ["$createdAt", thirtyDaysAgo] },
                      { $eq: ["$status", "completed"] }
                    ]
                  },
                  "$budget",
                  0
                ]
              }
            }
          }
        }
      ]),

      // Get upcoming deliverables (next 7 days)
      Collaboration.find({
        brand: brandId,
        status: { $in: ['accepted', 'in_progress'] },
        'deliverables.deadline': {
          $gte: currentDate,
          $lte: new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000)
        }
      })
        .select("title deliverables")
        .lean()
        .exec(),

      // Get active campaigns from previousCampaigns
      Brand.findById(brandId)
        .select("previousCampaigns")
        .lean()
        .then(brandData => {
          const campaigns = brandData?.previousCampaigns || [];
          return campaigns
            .filter((campaign: any) => campaign.status === 'Ongoing')
            .slice(0, 3)
            .map((campaign: any) => ({
              campaignName: campaign.campaignName,
              startDate: campaign.startDate,
              endDate: campaign.endDate,
              budget: campaign.budget,
              status: campaign.status,
              influencers: campaign.influencers || []
            }));
        })
    ]);

    if (!brand) {
      throw new NotFound("Brand not found");
    }

    const brandObj = brand as any;
    const statsResult = stats[0] || {
      totalCollaborations: 0,
      totalBudget: 0,
      completedCollaborations: 0,
      activeCollaborations: 0,
      pendingCollaborations: 0,
      recentCollaborations: 0,
      recentSpend: 0
    };

    // Calculate completion rate
    const completionRate = statsResult.totalCollaborations > 0
      ? Math.round((statsResult.completedCollaborations / statsResult.totalCollaborations) * 100)
      : 0;

    // Calculate average budget per collaboration
    const avgBudgetPerCollaboration = statsResult.totalCollaborations > 0
      ? Math.round(statsResult.totalBudget / statsResult.totalCollaborations)
      : 0;

    // Process upcoming deliverables
    const upcomingDeliverablesList: any[] = [];
    (upcomingDeliverables || []).forEach((collab: any) => {
      (collab.deliverables || []).forEach((deliverable: any) => {
        if (deliverable.deadline >= currentDate && deliverable.deadline <= new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000)) {
          upcomingDeliverablesList.push({
            collaborationTitle: collab.title,
            deliverable: deliverable.description,
            deadline: deliverable.deadline,
            status: deliverable.status
          });
        }
      });
    });

    // Sort upcoming deliverables by deadline
    upcomingDeliverablesList.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

    // Calculate overall progress for active collaborations
    const activeCollabs = collaborations.filter((c: any) =>
      c.status === 'accepted' || c.status === 'in_progress'
    );
    const overallProgress = activeCollabs.length > 0
      ? Math.round(activeCollabs.reduce((acc: number, curr: any) => acc + (curr.progress || 0), 0) / activeCollabs.length)
      : 0;

    // Prepare dashboard response
    const dashboardData = {
      brand: {
        _id: brandObj._id,
        brandName: brandObj.brandName,
        logo: brandObj.logo,
        accountStatus: brandObj.accountStatus,
        isVerified: brandObj.isVerified,
        joinDate: brandObj.createdAt,
        totalCampaigns: brandObj.totalCampaigns || 0,
        totalSpent: brandObj.totalSpent || 0
      },

      overview: {
        totalCollaborations: statsResult.totalCollaborations,
        activeCollaborations: statsResult.activeCollaborations,
        pendingCollaborations: statsResult.pendingCollaborations,
        completionRate: `${completionRate}%`,
        averageBudgetPerCollaboration: avgBudgetPerCollaboration,
        totalBudgetSpent: statsResult.totalBudget,
        recentActivity: {
          collaborationsLast30Days: statsResult.recentCollaborations,
          spendLast30Days: statsResult.recentSpend
        },
        overallProgress: `${overallProgress}%`
      },

      recentCollaborations: collaborations.map((collab: any) => ({
        _id: collab._id,
        title: collab.title,
        status: collab.status,
        budget: `${collab.currency} ${collab.budget}`,
        dateRange: `${new Date(collab.proposedStartDate).toLocaleDateString()} - ${new Date(collab.proposedEndDate).toLocaleDateString()}`,
        progress: collab.progress || 0,
        influencer: collab.influencer
      })),

      recentInfluencers: recentInfluencers.map((inf: any) => ({
        _id: inf._id,
        username: inf.username,
        name: inf.name,
        image: inf.image,
        platform: inf.platform,
        averageRating: inf.averageRating || 0,
        lastCollaboration: inf.lastCollaboration
      })),

      activeCampaigns: activeCampaigns.map((campaign: any) => ({
        campaignName: campaign.campaignName,
        dateRange: `${new Date(campaign.startDate).toLocaleDateString()} - ${new Date(campaign.endDate).toLocaleDateString()}`,
        budget: campaign.budget,
        status: campaign.status,
        influencerCount: campaign.influencers.length
      })),

      upcomingDeliverables: upcomingDeliverablesList.slice(0, 5).map((deliverable: any) => ({
        collaborationTitle: deliverable.collaborationTitle,
        deliverable: deliverable.deliverable,
        deadline: deliverable.deadline,
        status: deliverable.status,
        daysRemaining: Math.ceil((new Date(deliverable.deadline).getTime() - currentDate.getTime()) / (1000 * 3600 * 24))
      })),

      quickStats: {
        profileCompletion: calculateProfileCompletion(brandObj),
        verificationStatus: brandObj.isVerified ? 'Verified' : 'Pending',
        accountStatus: brandObj.accountStatus,
        lastLogin: userReq.lastLogin || 'Never'
      }
    };

    res.json({
      success: true,
      message: "Brand dashboard data retrieved successfully",
      data: dashboardData,
      timestamp: currentDate.toISOString()
    });
  })
);

/* ----------------------------------------------------
   Helper function to calculate brand profile completion percentage
-----------------------------------------------------*/
function calculateProfileCompletion(brand: any): number {
  const requiredFields = [
    { field: brand.brandName, weight: 20 },
    { field: brand.contactPerson, weight: 15 },
    { field: brand.industry?.length > 0, weight: 15 },
    { field: brand.description, weight: 10 },
    { field: brand.logo && !brand.logo.includes('default-brand-logo'), weight: 10 },
    { field: brand.website, weight: 10 },
    { field: brand.targetAudience, weight: 5 },
    { field: brand.budgetRange, weight: 5 },
    { field: brand.preferredInfluencerTypes, weight: 5 },
    { field: brand.notificationPreferences, weight: 5 }
  ];

  let completion = 0;
  requiredFields.forEach(({ field, weight }) => {
    if (field) completion += weight;
  });

  return Math.min(completion, 100);
}

/* ----------------------------------------------------
   BRAND: GET COLLABORATION ANALYTICS
-----------------------------------------------------*/
router.get(
  "/brand/analytics",
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;

    // Check if requester is a brand
    if (userReq?.role?.toLowerCase() !== 'brand') {
      throw new Unauthorized("Unauthorized: Brand access required");
    }

    const brandId = userReq._id;
    const { period = '30d' } = req.query; // 7d, 30d, 90d, 1y, all

    // Calculate date range based on period
    let startDate = new Date();
    switch (period) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      case 'all':
        startDate = new Date(0); // Beginning of time
        break;
      default:
        startDate.setDate(startDate.getDate() - 30);
    }

    // Get collaboration analytics
    const analytics = await Collaboration.aggregate([
      {
        $match: {
          brand: new mongoose.Types.ObjectId(brandId),
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          totalCollaborations: { $sum: 1 },
          totalBudget: { $sum: "$budget" },
          completedCount: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] }
          },
          inProgressCount: {
            $sum: { $cond: [{ $eq: ["$status", "in_progress"] }, 1, 0] }
          },
          pendingCount: {
            $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] }
          },
          averageBudget: { $avg: "$budget" },
          maxBudget: { $max: "$budget" },
          minBudget: { $min: "$budget" }
        }
      }
    ]);

    // Get collaborations by status for pie chart
    const statusDistribution = await Collaboration.aggregate([
      {
        $match: {
          brand: new mongoose.Types.ObjectId(brandId),
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalBudget: { $sum: "$budget" }
        }
      },
      {
        $project: {
          status: "$_id",
          count: 1,
          totalBudget: 1,
          percentage: {
            $multiply: [
              { $divide: ["$count", { $sum: "$count" }] },
              100
            ]
          },
          _id: 0
        }
      }
    ]);

    // Get monthly trend
    const monthlyTrend = await Collaboration.aggregate([
      {
        $match: {
          brand: new mongoose.Types.ObjectId(brandId),
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          count: { $sum: 1 },
          totalBudget: { $sum: "$budget" }
        }
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 }
      },
      {
        $project: {
          month: {
            $concat: [
              { $toString: "$_id.year" },
              "-",
              { $toString: { $cond: [{ $lt: ["$_id.month", 10] }, { $concat: ["0", { $toString: "$_id.month" }] }, { $toString: "$_id.month" }] } }
            ]
          },
          count: 1,
          totalBudget: 1,
          _id: 0
        }
      }
    ]);

    // Get top performing influencers
    const topInfluencers = await Collaboration.aggregate([
      {
        $match: {
          brand: new mongoose.Types.ObjectId(brandId),
          status: "completed",
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: "$influencer",
          collaborationCount: { $sum: 1 },
          totalBudget: { $sum: "$budget" },
          averageRating: { $avg: "$influencerReview.rating" }
        }
      },
      { $sort: { totalBudget: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'influencers',
          localField: '_id',
          foreignField: '_id',
          as: 'influencer'
        }
      },
      { $unwind: '$influencer' },
      {
        $project: {
          _id: '$influencer._id',
          username: '$influencer.username',
          name: '$influencer.name',
          image: '$influencer.image',
          platform: '$influencer.platform',
          collaborationCount: 1,
          totalBudget: 1,
          averageRating: { $ifNull: ["$averageRating", 0] }
        }
      }
    ]);

    const analyticsResult = analytics[0] || {
      totalCollaborations: 0,
      totalBudget: 0,
      completedCount: 0,
      inProgressCount: 0,
      pendingCount: 0,
      averageBudget: 0,
      maxBudget: 0,
      minBudget: 0
    };

    // Calculate ROI (if analytics data is available)
    const completedCollabs = await Collaboration.find({
      brand: brandId,
      status: "completed",
      createdAt: { $gte: startDate },
      "analytics.roi": { $exists: true }
    })
      .select("analytics.roi budget")
      .lean();

    let totalROI = 0;
    let avgROI = 0;
    if (completedCollabs.length > 0) {
      totalROI = completedCollabs.reduce((acc, collab: any) => acc + (collab.analytics?.roi || 0), 0);
      avgROI = totalROI / completedCollabs.length;
    }

    res.json({
      success: true,
      message: "Analytics data retrieved successfully",
      period: period,
      summary: {
        totalCollaborations: analyticsResult.totalCollaborations,
        totalBudgetSpent: analyticsResult.totalBudget,
        averageBudgetPerCollaboration: Math.round(analyticsResult.averageBudget),
        completionRate: analyticsResult.totalCollaborations > 0
          ? Math.round((analyticsResult.completedCount / analyticsResult.totalCollaborations) * 100)
          : 0,
        averageROI: Math.round(avgROI * 100) / 100
      },
      statusDistribution,
      monthlyTrend,
      topInfluencers,
      roiInsights: {
        totalROI,
        averageROI: Math.round(avgROI * 100) / 100,
        analyzedCollaborations: completedCollabs.length
      },
      budgetRange: {
        max: analyticsResult.maxBudget,
        min: analyticsResult.minBudget,
        average: Math.round(analyticsResult.averageBudget)
      }
    });
  })
);

/* ----------------------------------------------------
   INFLUENCER DASHBOARD (Influencer access only)
-----------------------------------------------------*/
router.get(
  "/influencer/dashboard",
  asyncHandler(async (req: Request, res: Response) => {
    const userReq = req.user as any;

    // Check if requester is an influencer
    if (userReq?.role?.toLowerCase() !== 'influencer') {
      throw new Unauthorized("Unauthorized: Influencer access required");
    }

    const influencerId = userReq._id;

    // Get current date for calculations
    const currentDate = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(currentDate.getDate() - 30);
    const nextSevenDays = new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Execute multiple queries in parallel for performance
    const [
      influencer,
      collaborations,
      recentBrands,
      stats,
      upcomingDeliverables,
      earnings
    ] = await Promise.all([
      // Get influencer details
      Influencer.findById(influencerId)
        .select("username name image bio niche platform location averageRating totalRatings verificationLevel accountStatus isVerified createdAt")
        .lean()
        .exec(),

      // Get recent collaborations
      Collaboration.find({ influencer: influencerId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('brand', 'brandName logo industry website')
        .select("title status budget currency proposedStartDate proposedEndDate progress paymentStatus initiatedBy")
        .lean()
        .exec(),

      // Get recent brands collaborated with
      Collaboration.aggregate([
        { $match: { influencer: new mongoose.Types.ObjectId(influencerId) } },
        { $sort: { createdAt: -1 } },
        { $group: { _id: "$brand", lastCollaboration: { $first: "$createdAt" } } },
        { $sort: { lastCollaboration: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'brands',
            localField: '_id',
            foreignField: '_id',
            as: 'brand'
          }
        },
        { $unwind: '$brand' },
        {
          $project: {
            _id: '$brand._id',
            brandName: '$brand.brandName',
            logo: '$brand.logo',
            industry: '$brand.industry',
            website: '$brand.website',
            lastCollaboration: 1
          }
        }
      ]),

      // Get collaboration statistics
      Collaboration.aggregate([
        { $match: { influencer: new mongoose.Types.ObjectId(influencerId) } },
        {
          $group: {
            _id: null,
            totalCollaborations: { $sum: 1 },
            totalEarnings: { $sum: "$budget" },
            completedCollaborations: {
              $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] }
            },
            inProgressCollaborations: {
              $sum: { $cond: [{ $eq: ["$status", "in_progress"] }, 1, 0] }
            },
            pendingCollaborations: {
              $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] }
            },
            acceptedCollaborations: {
              $sum: { $cond: [{ $eq: ["$status", "accepted"] }, 1, 0] }
            },
            // Last 30 days collaborations
            recentCollaborations: {
              $sum: {
                $cond: [{ $gte: ["$createdAt", thirtyDaysAgo] }, 1, 0]
              }
            },
            // Last 30 days earnings
            recentEarnings: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $gte: ["$createdAt", thirtyDaysAgo] },
                      { $eq: ["$status", "completed"] }
                    ]
                  },
                  "$budget",
                  0
                ]
              }
            }
          }
        }
      ]),

      // Get upcoming deliverables (next 7 days)
      Collaboration.find({
        influencer: influencerId,
        status: { $in: ['accepted', 'in_progress'] },
        'deliverables.deadline': {
          $gte: currentDate,
          $lte: nextSevenDays
        }
      })
        .select("title deliverables brand")
        .populate('brand', 'brandName logo')
        .lean()
        .exec(),

      // Get earnings by status
      Collaboration.aggregate([
        { $match: { influencer: new mongoose.Types.ObjectId(influencerId) } },
        {
          $group: {
            _id: "$paymentStatus",
            totalAmount: { $sum: "$budget" },
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    if (!influencer) {
      throw new NotFound("Influencer not found");
    }

    const influencerObj = influencer as any;
    const statsResult = stats[0] || {
      totalCollaborations: 0,
      totalEarnings: 0,
      completedCollaborations: 0,
      inProgressCollaborations: 0,
      pendingCollaborations: 0,
      acceptedCollaborations: 0,
      recentCollaborations: 0,
      recentEarnings: 0
    };

    // Calculate completion rate
    const completionRate = statsResult.totalCollaborations > 0
      ? Math.round((statsResult.completedCollaborations / statsResult.totalCollaborations) * 100)
      : 0;

    // Calculate average earnings per collaboration
    const avgEarningsPerCollaboration = statsResult.totalCollaborations > 0
      ? Math.round(statsResult.totalEarnings / statsResult.totalCollaborations)
      : 0;

    // Process upcoming deliverables
    const upcomingDeliverablesList: any[] = [];
    (upcomingDeliverables || []).forEach((collab: any) => {
      (collab.deliverables || []).forEach((deliverable: any) => {
        if (deliverable.deadline >= currentDate && deliverable.deadline <= nextSevenDays) {
          upcomingDeliverablesList.push({
            collaborationId: collab._id,
            collaborationTitle: collab.title,
            brandName: collab.brand?.brandName,
            brandLogo: collab.brand?.logo,
            deliverable: deliverable.description,
            deadline: deliverable.deadline,
            status: deliverable.status
          });
        }
      });
    });

    // Sort upcoming deliverables by deadline
    upcomingDeliverablesList.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

    // Calculate overall progress for active collaborations
    const activeCollabs = collaborations.filter((c: any) =>
      c.status === 'accepted' || c.status === 'in_progress'
    );
    const overallProgress = activeCollabs.length > 0
      ? Math.round(activeCollabs.reduce((acc: number, curr: any) => acc + (curr.progress || 0), 0) / activeCollabs.length)
      : 0;

    // Process earnings by status
    const earningsByStatus = {
      pending: 0,
      paid: 0,
      partial: 0,
      total: statsResult.totalEarnings
    };

    earnings.forEach((item: any) => {
      if (item._id === 'pending') earningsByStatus.pending = item.totalAmount;
      if (item._id === 'paid') earningsByStatus.paid = item.totalAmount;
      if (item._id === 'partial') earningsByStatus.partial = item.totalAmount;
    });

    // Prepare dashboard response
    const dashboardData = {
      influencer: {
        _id: influencerObj._id,
        username: influencerObj.username,
        name: influencerObj.name,
        image: influencerObj.image,
        bio: influencerObj.bio,
        niche: influencerObj.niche,
        platform: influencerObj.platform,
        location: influencerObj.location,
        averageRating: influencerObj.averageRating || 0,
        totalRatings: influencerObj.totalRatings || 0,
        verificationLevel: influencerObj.verificationLevel || 'Basic',
        accountStatus: influencerObj.accountStatus,
        isVerified: influencerObj.isVerified,
        joinDate: influencerObj.createdAt
      },

      overview: {
        totalCollaborations: statsResult.totalCollaborations,
        inProgressCollaborations: statsResult.inProgressCollaborations,
        pendingCollaborations: statsResult.pendingCollaborations,
        acceptedCollaborations: statsResult.acceptedCollaborations,
        completedCollaborations: statsResult.completedCollaborations,
        completionRate: `${completionRate}%`,
        totalEarnings: statsResult.totalEarnings,
        averageEarningsPerCollaboration: avgEarningsPerCollaboration,
        recentActivity: {
          collaborationsLast30Days: statsResult.recentCollaborations,
          earningsLast30Days: statsResult.recentEarnings
        },
        overallProgress: `${overallProgress}%`
      },

      recentCollaborations: collaborations.map((collab: any) => ({
        _id: collab._id,
        title: collab.title,
        status: collab.status,
        budget: `${collab.currency} ${collab.budget}`,
        paymentStatus: collab.paymentStatus || 'pending',
        dateRange: `${new Date(collab.proposedStartDate).toLocaleDateString()} - ${new Date(collab.proposedEndDate).toLocaleDateString()}`,
        progress: collab.progress || 0,
        brand: collab.brand,
        initiatedBy: collab.initiatedBy
      })),

      recentBrands: recentBrands.map((brand: any) => ({
        _id: brand._id,
        brandName: brand.brandName,
        logo: brand.logo,
        industry: brand.industry,
        website: brand.website,
        lastCollaboration: brand.lastCollaboration
      })),

      upcomingDeliverables: upcomingDeliverablesList.slice(0, 5).map((deliverable: any) => ({
        collaborationId: deliverable.collaborationId,
        collaborationTitle: deliverable.collaborationTitle,
        brandName: deliverable.brandName,
        brandLogo: deliverable.brandLogo,
        deliverable: deliverable.deliverable,
        deadline: deliverable.deadline,
        status: deliverable.status,
        daysRemaining: Math.ceil((new Date(deliverable.deadline).getTime() - currentDate.getTime()) / (1000 * 3600 * 24))
      })),

      earnings: {
        total: statsResult.totalEarnings,
        byStatus: earningsByStatus,
        pending: earningsByStatus.pending,
        paid: earningsByStatus.paid,
        partial: earningsByStatus.partial
      },

      quickStats: {
        profileCompletion: calculateInfluencerProfileCompletion(influencerObj),
        verificationStatus: influencerObj.isVerified ? 'Verified' : 'Pending',
        verificationLevel: influencerObj.verificationLevel || 'Basic',
        accountStatus: influencerObj.accountStatus,
        lastLogin: userReq.lastLogin || 'Never',
        rating: influencerObj.averageRating || 0,
        totalReviews: influencerObj.totalRatings || 0
      }
    };

    res.json({
      success: true,
      message: "Influencer dashboard data retrieved successfully",
      data: dashboardData,
      timestamp: currentDate.toISOString()
    });
  })
);

/* ----------------------------------------------------
   Helper function to calculate influencer profile completion percentage
-----------------------------------------------------*/
function calculateInfluencerProfileCompletion(influencer: any): number {
  const requiredFields = [
    { field: influencer.username, weight: 15 },
    { field: influencer.name, weight: 15 },
    { field: influencer.image && !influencer.image.includes('default-profile'), weight: 10 },
    { field: influencer.bio, weight: 10 },
    { field: influencer.niche?.length > 0, weight: 15 },
    { field: influencer.platform, weight: 10 },
    { field: influencer.location, weight: 5 },
    { field: influencer.socialLinks && Object.keys(influencer.socialLinks).length > 0, weight: 10 },
    { field: influencer.languages?.length > 0, weight: 5 },
    { field: influencer.portfolio && (influencer.portfolio.sampleContent?.length > 0 || influencer.portfolio.previousCollaborations?.length > 0), weight: 5 }
  ];

  let completion = 0;
  requiredFields.forEach(({ field, weight }) => {
    if (field) completion += weight;
  });

  return Math.min(completion, 100);
}

export default router;