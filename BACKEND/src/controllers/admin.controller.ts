// src/controllers/admin.controller.ts
import asyncHandler from "../middlewares/AsyncHandler";
import { Request, Response, Router } from "express";
import { Unauthorized } from "../customErrors";
import { Brand, Influencer } from "../models";
import { Collaboration, CollaborationStatus } from "../models/collaborationSchema.model";

const router = Router();

/* ----------------------------------------------------
   ADMIN DASHBOARD STATISTICS
-----------------------------------------------------*/
router.get(
    "/stats/dashboard",
    asyncHandler(async (req: Request, res: Response) => {
        const user = req.user as any;
        if (user.role?.toLowerCase() !== 'admin') {
            throw new Unauthorized("Unauthorized: Admin access required");
        }

        // Get counts in parallel for better performance
        const [
            totalBrands,
            totalInfluencers,
            totalCollaborations,
            activeCollaborations,
            pendingCollaborations,
            completedCollaborations,
            brandsToday,
            influencersToday,
            collaborationsToday
        ] = await Promise.all([
            Brand.countDocuments({}),
            Influencer.countDocuments({}),
            Collaboration.countDocuments({}),
            Collaboration.countDocuments({ status: { $in: [CollaborationStatus.ACCEPTED, CollaborationStatus.IN_PROGRESS] } }),
            Collaboration.countDocuments({ status: CollaborationStatus.PENDING }),
            Collaboration.countDocuments({ status: CollaborationStatus.COMPLETED }),

            // Today's registrations
            Brand.countDocuments({
                createdAt: {
                    $gte: new Date(new Date().setHours(0, 0, 0, 0))
                }
            }),
            Influencer.countDocuments({
                createdAt: {
                    $gte: new Date(new Date().setHours(0, 0, 0, 0))
                }
            }),
            Collaboration.countDocuments({
                createdAt: {
                    $gte: new Date(new Date().setHours(0, 0, 0, 0))
                }
            })
        ]);

        // Get total revenue from completed collaborations
        const revenueData = await Collaboration.aggregate([
            { $match: { status: CollaborationStatus.COMPLETED } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$budget" },
                    avgRevenue: { $avg: "$budget" },
                    count: { $sum: 1 }
                }
            }
        ]);

        const revenueStats = revenueData[0] || { totalRevenue: 0, avgRevenue: 0, count: 0 };

        // Get status distribution for brands and influencers
        const brandStatus = await Brand.aggregate([
            {
                $group: {
                    _id: "$accountStatus",
                    count: { $sum: 1 }
                }
            }
        ]);

        const influencerStatus = await Influencer.aggregate([
            {
                $group: {
                    _id: "$accountStatus",
                    count: { $sum: 1 }
                }
            }
        ]);

        // Get industry and niche distribution
        const industryStats = await Brand.aggregate([
            { $unwind: "$industry" },
            {
                $group: {
                    _id: "$industry",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        const nicheStats = await Influencer.aggregate([
            { $unwind: "$niche" },
            {
                $group: {
                    _id: "$niche",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        // Get platform distribution
        const platformStats = await Influencer.aggregate([
            {
                $group: {
                    _id: "$platform",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Get recent activities (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const recentActivities = await Promise.all([
            Brand.find({
                createdAt: { $gte: sevenDaysAgo }
            })
                .sort({ createdAt: -1 })
                .limit(5)
                .select("brandName email accountStatus createdAt")
                .lean(),

            Influencer.find({
                createdAt: { $gte: sevenDaysAgo }
            })
                .sort({ createdAt: -1 })
                .limit(5)
                .select("username name email accountStatus createdAt")
                .lean(),

            Collaboration.find({
                createdAt: { $gte: sevenDaysAgo }
            })
                .sort({ createdAt: -1 })
                .limit(5)
                .populate("brand", "brandName")
                .populate("influencer", "username")
                .select("title budget status initiatedBy createdAt")
                .lean()
        ]);

        // Calculate growth percentages (last 30 days vs previous 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const sixtyDaysAgo = new Date();
        sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

        const [
            brandsLast30Days,
            brandsPrevious30Days,
            influencersLast30Days,
            influencersPrevious30Days,
            collaborationsLast30Days,
            collaborationsPrevious30Days
        ] = await Promise.all([
            Brand.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
            Brand.countDocuments({
                createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo }
            }),
            Influencer.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
            Influencer.countDocuments({
                createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo }
            }),
            Collaboration.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
            Collaboration.countDocuments({
                createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo }
            })
        ]);

        const calculateGrowth = (current: number, previous: number) => {
            if (previous === 0) return current > 0 ? 100 : 0;
            return ((current - previous) / previous) * 100;
        };

        const stats = {
            overview: {
                totalBrands,
                totalInfluencers,
                totalUsers: totalBrands + totalInfluencers,
                totalCollaborations,
                activeCollaborations,
                pendingCollaborations,
                completedCollaborations,
                totalRevenue: revenueStats.totalRevenue,
                avgRevenuePerCollaboration: Math.round(revenueStats.avgRevenue),
                today: {
                    brands: brandsToday,
                    influencers: influencersToday,
                    collaborations: collaborationsToday
                }
            },
            statusDistribution: {
                brands: brandStatus.reduce((acc: any, item) => {
                    acc[item._id || 'unknown'] = item.count;
                    return acc;
                }, {}),
                influencers: influencerStatus.reduce((acc: any, item) => {
                    acc[item._id || 'unknown'] = item.count;
                    return acc;
                }, {}),
                collaborations: {
                    active: activeCollaborations,
                    pending: pendingCollaborations,
                    completed: completedCollaborations,
                    total: totalCollaborations
                }
            },
            categoryDistribution: {
                topIndustries: industryStats,
                topNiches: nicheStats,
                platforms: platformStats
            },
            growth: {
                brands: {
                    current: brandsLast30Days,
                    previous: brandsPrevious30Days,
                    growth: calculateGrowth(brandsLast30Days, brandsPrevious30Days)
                },
                influencers: {
                    current: influencersLast30Days,
                    previous: influencersPrevious30Days,
                    growth: calculateGrowth(influencersLast30Days, influencersPrevious30Days)
                },
                collaborations: {
                    current: collaborationsLast30Days,
                    previous: collaborationsPrevious30Days,
                    growth: calculateGrowth(collaborationsLast30Days, collaborationsPrevious30Days)
                }
            },
            recentActivities: {
                brands: recentActivities[0],
                influencers: recentActivities[1],
                collaborations: recentActivities[2]
            },
            timestamp: new Date(),
            generatedAt: new Date()
        };

        res.json({
            message: "Dashboard statistics retrieved successfully",
            stats,
            success: true
        });
    })
);

/* ----------------------------------------------------
   ADMIN DETAILED STATISTICS
-----------------------------------------------------*/
router.get(
    "/stats/detailed",
    asyncHandler(async (req: Request, res: Response) => {
        const user = req.user as any;
        if (user.role?.toLowerCase() !== 'admin') {
            throw new Unauthorized("Unauthorized: Admin access required");
        }

        const { startDate, endDate, groupBy = 'day' } = req.query;

        // Set date range
        let dateFilter: any = {};
        if (startDate && endDate) {
            dateFilter = {
                createdAt: {
                    $gte: new Date(startDate as string),
                    $lte: new Date(endDate as string)
                }
            };
        } else {
            // Default to last 30 days
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            dateFilter = { createdAt: { $gte: thirtyDaysAgo } };
        }

        // Get date grouping format
        let dateFormat: string;
        switch (groupBy) {
            case 'hour':
                dateFormat = '%Y-%m-%d %H:00';
                break;
            case 'week':
                dateFormat = '%Y-%W';
                break;
            case 'month':
                dateFormat = '%Y-%m';
                break;
            case 'year':
                dateFormat = '%Y';
                break;
            default: // day
                dateFormat = '%Y-%m-%d';
        }

        // Registration trends
        const brandRegistrations = await Brand.aggregate([
            { $match: dateFilter },
            {
                $group: {
                    _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        const influencerRegistrations = await Influencer.aggregate([
            { $match: dateFilter },
            {
                $group: {
                    _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Revenue trends
        const revenueTrends = await Collaboration.aggregate([
            {
                $match: {
                    ...dateFilter,
                    status: CollaborationStatus.COMPLETED
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
                    totalRevenue: { $sum: "$budget" },
                    avgRevenue: { $avg: "$budget" },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Top performing brands (by number of collaborations)
        const topBrands = await Collaboration.aggregate([
            { $match: dateFilter },
            {
                $group: {
                    _id: "$brand",
                    collaborationCount: { $sum: 1 },
                    totalBudget: { $sum: "$budget" }
                }
            },
            { $sort: { collaborationCount: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: 'brands',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'brandInfo'
                }
            },
            { $unwind: "$brandInfo" },
            {
                $project: {
                    brandId: "$_id",
                    brandName: "$brandInfo.brandName",
                    industry: "$brandInfo.industry",
                    collaborationCount: 1,
                    totalBudget: 1
                }
            }
        ]);

        // Top performing influencers
        const topInfluencers = await Collaboration.aggregate([
            { $match: dateFilter },
            {
                $group: {
                    _id: "$influencer",
                    collaborationCount: { $sum: 1 },
                    totalEarnings: { $sum: "$budget" },
                    avgEarnings: { $avg: "$budget" }
                }
            },
            { $sort: { totalEarnings: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: 'influencers',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'influencerInfo'
                }
            },
            { $unwind: "$influencerInfo" },
            {
                $project: {
                    influencerId: "$_id",
                    username: "$influencerInfo.username",
                    name: "$influencerInfo.name",
                    niche: "$influencerInfo.niche",
                    collaborationCount: 1,
                    totalEarnings: 1,
                    avgEarnings: 1
                }
            }
        ]);

        // Collaboration type distribution
        const collaborationTypeStats = await Collaboration.aggregate([
            { $match: dateFilter },
            {
                $group: {
                    _id: "$collaborationType",
                    count: { $sum: 1 },
                    totalBudget: { $sum: "$budget" },
                    avgBudget: { $avg: "$budget" }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Status timeline
        const statusTimeline = await Collaboration.aggregate([
            { $match: dateFilter },
            {
                $group: {
                    _id: {
                        date: { $dateToString: { format: dateFormat, date: "$createdAt" } },
                        status: "$status"
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id.date": 1 } }
        ]);

        // Geographical distribution (if location data is available)
        const locationStats = await Influencer.aggregate([
            { $match: { location: { $exists: true, $ne: "" } } },
            {
                $group: {
                    _id: "$location",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 15 }
        ]);

        // Engagement metrics (if available in influencer schema)
        const engagementStats = await Influencer.aggregate([
            { $match: { averageRating: { $exists: true } } },
            {
                $bucket: {
                    groupBy: "$averageRating",
                    boundaries: [0, 1, 2, 3, 4, 5],
                    default: "Other",
                    output: {
                        count: { $sum: 1 },
                        avgRating: { $avg: "$averageRating" }
                    }
                }
            }
        ]);

        const stats = {
            timeRange: {
                startDate: dateFilter.createdAt?.$gte || new Date(new Date().setDate(new Date().getDate() - 30)),
                endDate: dateFilter.createdAt?.$lte || new Date(),
                groupBy
            },
            trends: {
                brandRegistrations,
                influencerRegistrations,
                revenueTrends
            },
            performance: {
                topBrands,
                topInfluencers
            },
            analytics: {
                collaborationTypes: collaborationTypeStats,
                statusTimeline,
                locations: locationStats,
                engagement: engagementStats
            },
            summary: {
                totalBrands: brandRegistrations.reduce((sum, item) => sum + item.count, 0),
                totalInfluencers: influencerRegistrations.reduce((sum, item) => sum + item.count, 0),
                totalRevenue: revenueTrends.reduce((sum, item) => sum + item.totalRevenue, 0),
                totalCollaborations: collaborationTypeStats.reduce((sum, item) => sum + item.count, 0)
            },
            timestamp: new Date()
        };

        res.json({
            message: "Detailed statistics retrieved successfully",
            stats,
            success: true
        });
    })
);

/* ----------------------------------------------------
   ADMIN USER MANAGEMENT STATS
-----------------------------------------------------*/
router.get(
    "/stats/users",
    asyncHandler(async (req: Request, res: Response) => {
        const user = req.user as any;
        if (user.role?.toLowerCase() !== 'admin') {
            throw new Unauthorized("Unauthorized: Admin access required");
        }

        // Get verification stats
        const brandVerification = await Brand.aggregate([
            {
                $group: {
                    _id: "$isVerified",
                    count: { $sum: 1 }
                }
            }
        ]);

        const influencerVerification = await Influencer.aggregate([
            {
                $group: {
                    _id: "$verificationLevel",
                    count: { $sum: 1 }
                }
            }
        ]);

        // Get company size distribution
        const companySizeStats = await Brand.aggregate([
            { $match: { companySize: { $exists: true, $ne: "" } } },
            {
                $group: {
                    _id: "$companySize",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Get business type distribution
        const businessTypeStats = await Brand.aggregate([
            { $match: { businessType: { $exists: true, $ne: "" } } },
            {
                $group: {
                    _id: "$businessType",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Get influencer platform distribution
        const platformDetailedStats = await Influencer.aggregate([
            {
                $group: {
                    _id: "$platform",
                    count: { $sum: 1 },
                    avgRating: { $avg: "$averageRating" }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Get collaboration preferences stats
        const collaborationPrefs = await Influencer.aggregate([
            { $unwind: "$collaborationPreferences.contentType" },
            {
                $group: {
                    _id: "$collaborationPreferences.contentType",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Get language distribution
        const languageStats = await Influencer.aggregate([
            { $unwind: "$languages" },
            {
                $group: {
                    _id: "$languages",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 15 }
        ]);

        // Get profile completion stats
        const brandCompletion = await Brand.aggregate([
            {
                $project: {
                    completionScore: {
                        $add: [
                            { $cond: [{ $ifNull: ["$brandName", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$industry", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$description", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$logo", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$website", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$contactPerson", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$businessType", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$companySize", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$socialLinks", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$targetAudience", false] }, 10, 0] }
                        ]
                    }
                }
            },
            {
                $bucket: {
                    groupBy: "$completionScore",
                    boundaries: [0, 30, 60, 80, 100],
                    default: "Other",
                    output: {
                        count: { $sum: 1 },
                        avgScore: { $avg: "$completionScore" }
                    }
                }
            }
        ]);

        const influencerCompletion = await Influencer.aggregate([
            {
                $project: {
                    completionScore: {
                        $add: [
                            { $cond: [{ $ifNull: ["$username", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$name", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$bio", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$image", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$niche", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$platform", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$location", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$socialLinks", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$portfolio", false] }, 10, 0] },
                            { $cond: [{ $ifNull: ["$collaborationPreferences", false] }, 10, 0] }
                        ]
                    }
                }
            },
            {
                $bucket: {
                    groupBy: "$completionScore",
                    boundaries: [0, 30, 60, 80, 100],
                    default: "Other",
                    output: {
                        count: { $sum: 1 },
                        avgScore: { $avg: "$completionScore" }
                    }
                }
            }
        ]);

        // Get active users (logged in last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const activeBrands = await Brand.countDocuments({
            lastLogin: { $gte: sevenDaysAgo }
        });

        const activeInfluencers = await Influencer.countDocuments({
            lastLogin: { $gte: sevenDaysAgo }
        });

        const stats = {
            verification: {
                brands: brandVerification,
                influencers: influencerVerification
            },
            demographics: {
                companySizes: companySizeStats,
                businessTypes: businessTypeStats,
                platforms: platformDetailedStats,
                languages: languageStats
            },
            preferences: {
                contentTypes: collaborationPrefs
            },
            profileCompletion: {
                brands: brandCompletion,
                influencers: influencerCompletion
            },
            activity: {
                activeBrands,
                activeInfluencers,
                activePercentage: {
                    brands: Math.round((activeBrands / (await Brand.countDocuments())) * 100),
                    influencers: Math.round((activeInfluencers / (await Influencer.countDocuments())) * 100)
                }
            },
            timestamp: new Date()
        };

        res.json({
            message: "User statistics retrieved successfully",
            stats,
            success: true
        });
    })
);

/* ----------------------------------------------------
   ADMIN FINANCIAL STATS
-----------------------------------------------------*/
router.get(
    "/stats/financial",
    asyncHandler(async (req: Request, res: Response) => {
        const user = req.user as any;
        if (user.role?.toLowerCase() !== 'admin') {
            throw new Unauthorized("Unauthorized: Admin access required");
        }

        const { startDate, endDate } = req.query;

        // Set date range
        let dateFilter: any = {};
        if (startDate && endDate) {
            dateFilter = {
                createdAt: {
                    $gte: new Date(startDate as string),
                    $lte: new Date(endDate as string)
                }
            };
        }

        // Get revenue by currency
        const revenueByCurrency = await Collaboration.aggregate([
            {
                $match: {
                    ...dateFilter,
                    status: CollaborationStatus.COMPLETED
                }
            },
            {
                $group: {
                    _id: "$currency",
                    totalRevenue: { $sum: "$budget" },
                    count: { $sum: 1 },
                    avgBudget: { $avg: "$budget" }
                }
            },
            { $sort: { totalRevenue: -1 } }
        ]);

        // Get revenue by collaboration type
        const revenueByType = await Collaboration.aggregate([
            {
                $match: {
                    ...dateFilter,
                    status: CollaborationStatus.COMPLETED
                }
            },
            {
                $group: {
                    _id: "$collaborationType",
                    totalRevenue: { $sum: "$budget" },
                    count: { $sum: 1 },
                    avgBudget: { $avg: "$budget" },
                    minBudget: { $min: "$budget" },
                    maxBudget: { $max: "$budget" }
                }
            },
            { $sort: { totalRevenue: -1 } }
        ]);

        // Get revenue by industry/niche
        const revenueByIndustry = await Collaboration.aggregate([
            {
                $match: {
                    ...dateFilter,
                    status: CollaborationStatus.COMPLETED
                }
            },
            {
                $lookup: {
                    from: 'brands',
                    localField: 'brand',
                    foreignField: '_id',
                    as: 'brandInfo'
                }
            },
            { $unwind: "$brandInfo" },
            { $unwind: "$brandInfo.industry" },
            {
                $group: {
                    _id: "$brandInfo.industry",
                    totalRevenue: { $sum: "$budget" },
                    count: { $sum: 1 },
                    avgBudget: { $avg: "$budget" }
                }
            },
            { $sort: { totalRevenue: -1 } },
            { $limit: 15 }
        ]);

        const revenueByNiche = await Collaboration.aggregate([
            {
                $match: {
                    ...dateFilter,
                    status: CollaborationStatus.COMPLETED
                }
            },
            {
                $lookup: {
                    from: 'influencers',
                    localField: 'influencer',
                    foreignField: '_id',
                    as: 'influencerInfo'
                }
            },
            { $unwind: "$influencerInfo" },
            { $unwind: "$influencerInfo.niche" },
            {
                $group: {
                    _id: "$influencerInfo.niche",
                    totalRevenue: { $sum: "$budget" },
                    count: { $sum: 1 },
                    avgBudget: { $avg: "$budget" }
                }
            },
            { $sort: { totalRevenue: -1 } },
            { $limit: 15 }
        ]);

        // Get monthly revenue trend
        const monthlyRevenue = await Collaboration.aggregate([
            {
                $match: {
                    ...dateFilter,
                    status: CollaborationStatus.COMPLETED
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" }
                    },
                    totalRevenue: { $sum: "$budget" },
                    count: { $sum: 1 },
                    avgRevenue: { $avg: "$budget" }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } },
            {
                $project: {
                    period: {
                        $concat: [
                            { $toString: "$_id.year" },
                            "-",
                            { $toString: { $cond: [{ $lt: ["$_id.month", 10] }, { $concat: ["0", { $toString: "$_id.month" }] }, { $toString: "$_id.month" }] } }
                        ]
                    },
                    totalRevenue: 1,
                    count: 1,
                    avgRevenue: 1
                }
            }
        ]);

        // Get pending payments
        const pendingPayments = await Collaboration.aggregate([
            {
                $match: {
                    ...dateFilter,
                    status: { $in: [CollaborationStatus.COMPLETED, CollaborationStatus.IN_PROGRESS] },
                    paymentStatus: { $in: ["pending", "partial"] }
                }
            },
            {
                $group: {
                    _id: "$paymentStatus",
                    totalAmount: { $sum: "$budget" },
                    count: { $sum: 1 }
                }
            }
        ]);

        // Get top spending brands
        const topSpendingBrands = await Collaboration.aggregate([
            {
                $match: {
                    ...dateFilter,
                    status: CollaborationStatus.COMPLETED
                }
            },
            {
                $group: {
                    _id: "$brand",
                    totalSpent: { $sum: "$budget" },
                    collaborationCount: { $sum: 1 },
                    avgSpend: { $avg: "$budget" }
                }
            },
            { $sort: { totalSpent: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: 'brands',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'brandInfo'
                }
            },
            { $unwind: "$brandInfo" },
            {
                $project: {
                    brandId: "$_id",
                    brandName: "$brandInfo.brandName",
                    industry: "$brandInfo.industry",
                    totalSpent: 1,
                    collaborationCount: 1,
                    avgSpend: 1
                }
            }
        ]);

        // Get top earning influencers
        const topEarningInfluencers = await Collaboration.aggregate([
            {
                $match: {
                    ...dateFilter,
                    status: CollaborationStatus.COMPLETED
                }
            },
            {
                $group: {
                    _id: "$influencer",
                    totalEarnings: { $sum: "$budget" },
                    collaborationCount: { $sum: 1 },
                    avgEarnings: { $avg: "$budget" }
                }
            },
            { $sort: { totalEarnings: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: 'influencers',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'influencerInfo'
                }
            },
            { $unwind: "$influencerInfo" },
            {
                $project: {
                    influencerId: "$_id",
                    username: "$influencerInfo.username",
                    name: "$influencerInfo.name",
                    niche: "$influencerInfo.niche",
                    totalEarnings: 1,
                    collaborationCount: 1,
                    avgEarnings: 1
                }
            }
        ]);

        const stats = {
            revenueByCurrency,
            revenueByType,
            revenueByIndustry,
            revenueByNiche,
            monthlyRevenue,
            pendingPayments,
            topSpenders: topSpendingBrands,
            topEarners: topEarningInfluencers,
            summary: {
                totalRevenue: revenueByCurrency.reduce((sum: number, item: any) => sum + item.totalRevenue, 0),
                totalCollaborations: revenueByCurrency.reduce((sum: number, item: any) => sum + item.count, 0),
                avgRevenuePerCollaboration: revenueByCurrency.length > 0
                    ? revenueByCurrency.reduce((sum: number, item: any) => sum + item.avgBudget, 0) / revenueByCurrency.length
                    : 0
            },
            timestamp: new Date()
        };

        res.json({
            message: "Financial statistics retrieved successfully",
            stats,
            success: true
        });
    })
);

export default router;