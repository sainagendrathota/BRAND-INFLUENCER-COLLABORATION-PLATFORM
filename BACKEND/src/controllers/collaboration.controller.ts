// src/controllers/collaboration.controller.ts
import asyncHandler from "../middlewares/AsyncHandler";
import { Request, Response, Router } from "express";
import {
    Collaboration,
    CollaborationStatus,
    CollaborationType,
    ContentType
} from "../models/collaborationSchema.model";
import { Brand } from "../models/brandSchema.model";
import { Influencer } from "../models/influencerSchema.model";
import { BadRequest, NotFound, Unauthorized } from "../customErrors";
import { uploadLocal } from "../constants/lib";
import mongoose from "mongoose";

const router = Router();

/* ====================================================
   HELPER FUNCTIONS
   ==================================================== */

// Helper to get user display name (matching auth pattern)
const getUserDisplayName = (user: any, role: string): string => {
    if (role === 'BRAND') {
        return user.brandName || user.contactPerson || user.email;
    } else if (role === 'INFLUENCER') {
        return user.username || user.name || user.email;
    }
    return user.email;
};

// Helper to check if user can access collaboration
const canAccessCollaboration = (collaboration: any, userId: string, role: string): boolean => {
    // Convert both to strings for safe comparison
    const userIdStr = userId.toString();
    const brandIdStr = collaboration.brand?._id?.toString() || collaboration.brand?.toString();
    const influencerIdStr = collaboration.influencer?._id?.toString() || collaboration.influencer?.toString();
    
    if (role === 'BRAND' && brandIdStr === userIdStr) return true;
    if (role === 'INFLUENCER' && influencerIdStr === userIdStr) return true;
    
    // Admin can access everything
    if (role === 'ADMIN') return true;
    
    return false;
};

/* ====================================================
   CREATE OPERATIONS
   ==================================================== */

/**
 * @route   POST /api/collaboration/v1/request
 * @desc    Create a new collaboration request
 * @access  Private (BRAND or INFLUENCER)
 */
router.post(
    "/request",
    uploadLocal.array("attachments", 5),
    asyncHandler(async (req: Request, res: Response) => {
        const userReq = req.user as any;
        const { _id: userId, role } = userReq;

        // Log for debugging
        console.log("User role:", role);
        console.log("User ID:", userId);

        const {
            title,
            description,
            collaborationType,
            contentType,
            proposedStartDate,
            proposedEndDate,
            targetUserId,
            budget,
            currency = "INR",
            paymentTerms,
            requirements,
            deliverables,
            tags = [],
            priority = "medium"
        } = req.body;

        // Validate required fields
        if (!title || !description || !collaborationType || !proposedStartDate || !proposedEndDate || !targetUserId || !budget) {
            throw new BadRequest("Missing required fields");
        }

        // Parse and validate dates
        const startDate = new Date(proposedStartDate);
        const endDate = new Date(proposedEndDate);

        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            throw new BadRequest("Invalid date format");
        }

        if (endDate <= startDate) {
            throw new BadRequest("End date must be after start date");
        }

        // Validate collaboration type
        if (!Object.values(CollaborationType).includes(collaborationType)) {
            throw new BadRequest("Invalid collaboration type");
        }

        // Parse content types (matching pattern from auth controller)
        let parsedContentTypes: ContentType[] = [];
        if (typeof contentType === 'string') {
            try {
                parsedContentTypes = JSON.parse(contentType);
            } catch (e) {
                parsedContentTypes = contentType.split(',').map((ct: string) => ct.trim()) as ContentType[];
            }
        } else if (Array.isArray(contentType)) {
            parsedContentTypes = contentType as ContentType[];
        }

        // Validate content types
        parsedContentTypes.forEach(ct => {
            if (!Object.values(ContentType).includes(ct)) {
                throw new BadRequest(`Invalid content type: ${ct}`);
            }
        });

        // Parse requirements (matching pattern from auth controller)
        let parsedRequirements: string[] = [];
        if (typeof requirements === 'string') {
            try {
                parsedRequirements = JSON.parse(requirements);
            } catch (e) {
                parsedRequirements = requirements.split('\n').filter((r: string) => r.trim());
            }
        } else if (Array.isArray(requirements)) {
            parsedRequirements = requirements;
        }

        // Parse deliverables
        let parsedDeliverables: Array<{ description: string, deadline: Date }> = [];
        if (typeof deliverables === 'string') {
            try {
                parsedDeliverables = JSON.parse(deliverables);
            } catch (e) {
                throw new BadRequest("Invalid deliverables format. Must be JSON array.");
            }
        } else if (Array.isArray(deliverables)) {
            parsedDeliverables = deliverables;
        }

        // Validate deliverables
        parsedDeliverables.forEach((deliverable, index) => {
            if (!deliverable.description || !deliverable.deadline) {
                throw new BadRequest(`Deliverable ${index + 1} is missing description or deadline`);
            }
            const deliverableDeadline = new Date(deliverable.deadline);
            if (isNaN(deliverableDeadline.getTime())) {
                throw new BadRequest(`Invalid deadline in deliverable ${index + 1}`);
            }
            if (deliverableDeadline < startDate || deliverableDeadline > endDate) {
                throw new BadRequest(`Deliverable ${index + 1} deadline must be within collaboration dates`);
            }
        });

        // Parse tags
        let parsedTags: string[] = [];
        if (typeof tags === 'string') {
            try {
                parsedTags = JSON.parse(tags);
            } catch (e) {
                parsedTags = tags.split(',').map((t: string) => t.trim());
            }
        } else if (Array.isArray(tags)) {
            parsedTags = tags;
        }

        // Determine target and initiator based on role
        let brandId: string;
        let influencerId: string;
        let initiatedBy: 'brand' | 'influencer';

        // Check role using RoleEnum pattern from auth
        if (role === 'BRAND') {
            brandId = userId;
            influencerId = targetUserId;
            initiatedBy = 'brand';

            const brand = await Brand.findById(brandId);
            if (!brand) throw new NotFound("Brand not found");

            // Check account status using enum pattern from auth
            if (brand.accountStatus === 'Blocked') {
                throw new BadRequest("Your brand account is blocked");
            }

            const influencer = await Influencer.findById(influencerId);
            if (!influencer) throw new NotFound("Influencer not found");

            // Check influencer status
            if (influencer.accountStatus !== 'Active') {
                throw new BadRequest("Influencer is not available for collaboration");
            }

        } else if (role === 'INFLUENCER') {
            influencerId = userId;
            brandId = targetUserId;
            initiatedBy = 'influencer';

            const influencer = await Influencer.findById(influencerId);
            if (!influencer) throw new NotFound("Influencer not found");

            if (influencer.accountStatus === 'Blocked') {
                throw new BadRequest("Your influencer account is blocked");
            }

            const brand = await Brand.findById(brandId);
            if (!brand) throw new NotFound("Brand not found");

            if (brand.accountStatus !== 'Active') {
                throw new BadRequest("Brand is not active");
            }

        } else {
            throw new BadRequest("Invalid role for collaboration request");
        }

        // Check for existing pending/active collaboration
        const existingCollaboration = await Collaboration.findOne({
            brand: brandId,
            influencer: influencerId,
            status: {
                $in: [
                    CollaborationStatus.PENDING,
                    CollaborationStatus.ACCEPTED,
                    CollaborationStatus.IN_PROGRESS
                ]
            }
        });

        if (existingCollaboration) {
            throw new BadRequest("An active collaboration request already exists");
        }

        // Process attachments (matching pattern from auth)
        const attachments = req.files ?
            (req.files as Express.Multer.File[]).map(file =>
                `${process.env.HOST || 'http://localhost:5000'}/static/uploads/${file.filename}`
            ) : [];

        // Create collaboration
        const collaborationData: any = {
            title,
            description,
            collaborationType,
            contentType: parsedContentTypes,
            proposedStartDate: startDate,
            proposedEndDate: endDate,
            brand: brandId,
            influencer: influencerId,
            budget: Number(budget),
            currency: currency.toUpperCase(),
            paymentTerms: paymentTerms || '',
            requirements: parsedRequirements,
            deliverables: parsedDeliverables.map(d => ({
                description: d.description,
                deadline: new Date(d.deadline),
                status: 'pending'
            })),
            status: CollaborationStatus.PENDING,
            initiatedBy,
            initiatedAt: new Date(),
            tags: [...parsedTags, collaborationType, ...parsedContentTypes.map(ct => ct.split('_')[0])],
            priority,
            visibility: 'private',
            termsAgreed: false
        };

        // Add initial message with attachments if any
        if (attachments.length > 0 || description) {
            collaborationData.messages = [{
                sender: userId,
                senderType: role.toLowerCase(), // Convert to lowercase for schema
                message: description || "Collaboration request submitted",
                attachments: attachments,
                timestamp: new Date(),
                read: false
            }];
        }

        const collaboration = await Collaboration.create(collaborationData);

        const populatedCollaboration = await Collaboration.findById(collaboration._id)
            .populate("brand", "brandName logo industry")
            .populate("influencer", "username name image niche platform")
            .lean();

        res.status(201).json({
            message: "Collaboration request sent successfully",
            collaboration: populatedCollaboration,
            success: true
        });
    })
);

/* ====================================================
   READ OPERATIONS
   ==================================================== */

/**
 * @route   GET /api/collaboration/v1/requests
 * @desc    Get all collaboration requests for current user
 * @access  Private (BRAND or INFLUENCER)
 */
router.get(
    "/requests",
    asyncHandler(async (req: Request, res: Response) => {
        const userReq = req.user as any;
        const { _id: userId, role } = userReq;
        const { status, page = 1, limit = 10, type = 'all' } = req.query;

        let query: any = {};
        const pageNum = Number(page);
        const limitNum = Number(limit);

        // Build query based on role (using uppercase role from auth)
        if (role === 'BRAND') {
            if (type === 'sent') {
                query = { brand: userId, initiatedBy: 'brand' };
            } else if (type === 'received') {
                query = { brand: userId, initiatedBy: 'influencer' };
            } else {
                query = { brand: userId };
            }
        } else if (role === 'INFLUENCER') {
            if (type === 'sent') {
                query = { influencer: userId, initiatedBy: 'influencer' };
            } else if (type === 'received') {
                query = { influencer: userId, initiatedBy: 'brand' };
            } else {
                query = { influencer: userId };
            }
        } else {
            throw new BadRequest("Invalid role");
        }

        // Filter by status
        if (status) {
            if (status === 'active') {
                query.status = { $in: [CollaborationStatus.ACCEPTED, CollaborationStatus.IN_PROGRESS] };
            } else if (status === 'pending') {
                query.status = CollaborationStatus.PENDING;
            } else if (status === 'completed') {
                query.status = CollaborationStatus.COMPLETED;
            } else if (status === 'cancelled') {
                query.status = { $in: [CollaborationStatus.REJECTED, CollaborationStatus.CANCELLED] };
            } else {
                query.status = status;
            }
        }

        // Get collaborations with pagination
        const [collaborations, total] = await Promise.all([
            Collaboration.find(query)
                .populate("brand", "brandName logo industry website")
                .populate("influencer", "username name image niche platform location")
                .sort({ createdAt: -1 })
                .skip((pageNum - 1) * limitNum)
                .limit(limitNum)
                .lean(),
            Collaboration.countDocuments(query)
        ]);

        // Calculate stats (matching pattern from auth admin endpoints)
        const stats = {
            total: await Collaboration.countDocuments(query),
            pending: await Collaboration.countDocuments({ ...query, status: CollaborationStatus.PENDING }),
            active: await Collaboration.countDocuments({
                ...query,
                status: { $in: [CollaborationStatus.ACCEPTED, CollaborationStatus.IN_PROGRESS] }
            }),
            completed: await Collaboration.countDocuments({ ...query, status: CollaborationStatus.COMPLETED }),
            cancelled: await Collaboration.countDocuments({
                ...query,
                status: { $in: [CollaborationStatus.REJECTED, CollaborationStatus.CANCELLED] }
            })
        };

        res.json({
            message: "Collaboration requests retrieved successfully",
            collaborations,
            stats,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                pages: Math.ceil(total / limitNum)
            },
            success: true
        });
    })
);

/**
 * @route   GET /api/collaboration/v1/:id
 * @desc    Get single collaboration details
 * @access  Private (BRAND or INFLUENCER involved)
 */
router.get(
    "/:id",
    asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const userReq = req.user as any;
        const { _id: userId, role } = userReq;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new BadRequest("Invalid collaboration ID");
        }

        const collaboration = await Collaboration.findById(id)
            .populate({
                path: "brand",
                select: "brandName logo industry website contactPerson email accountStatus"
            })
            .populate({
                path: "influencer",
                select: "username name image niche platform location email accountStatus averageRating totalRatings"
            })
            .lean();

        if (!collaboration) {
            throw new NotFound("Collaboration not found");
        }

        // Log for debugging
        console.log("User ID:", userId.toString());
        console.log("Brand ID:", collaboration.brand?._id?.toString() || collaboration.brand?.toString());
        console.log("Influencer ID:", collaboration.influencer?._id?.toString() || collaboration.influencer?.toString());
        console.log("Role:", role);

        // Check authorization using helper
        if (!canAccessCollaboration(collaboration, userId, role)) {
            console.log("Authorization failed");
            throw new Unauthorized("Not authorized to view this collaboration");
        }

        res.json({
            message: "Collaboration retrieved successfully",
            collaboration,
            success: true
        });
    })
);

/**
 * @route   GET /api/collaboration/v1/admin/all
 * @desc    Admin: Get all collaborations
 * @access  Private (ADMIN only)
 */
router.get(
    "/admin/all",
    asyncHandler(async (req: Request, res: Response) => {
        const userReq = req.user as any;

        // Check admin role (using uppercase from auth)
        if (userReq.role !== 'ADMIN') {
            throw new Unauthorized("Unauthorized: Admin access required");
        }

        const {
            status,
            initiatedBy,
            brandId,
            influencerId,
            minBudget,
            maxBudget,
            startAfter,
            endBefore,
            page = 1,
            limit = 15,
            sortBy = "createdAt",
            sortOrder = "desc"
        } = req.query;

        const pageNum = Number(page);
        const limitNum = Number(limit);
        const skip = (pageNum - 1) * limitNum;

        const query: any = {};

        // Status filter (matching pattern from auth admin endpoints)
        if (status) {
            const statuses = Array.isArray(status)
                ? status
                : typeof status === 'string' ? status.split(',').map(s => s.trim()) : [status];
            query.status = statuses.length > 1 ? { $in: statuses } : statuses[0];
        }

        if (initiatedBy && ['brand', 'influencer'].includes(initiatedBy as string)) {
            query.initiatedBy = initiatedBy;
        }

        if (brandId) query.brand = brandId;
        if (influencerId) query.influencer = influencerId;

        // Budget range
        if (minBudget || maxBudget) {
            query.budget = {};
            if (minBudget) query.budget.$gte = Number(minBudget);
            if (maxBudget) query.budget.$lte = Number(maxBudget);
        }

        // Date range
        if (startAfter) {
            query.proposedStartDate = { ...query.proposedStartDate, $gte: new Date(startAfter as string) };
        }
        if (endBefore) {
            query.proposedEndDate = { ...query.proposedEndDate, $lte: new Date(endBefore as string) };
        }

        // Sorting
        const sort: any = {};
        sort[sortBy as string] = sortOrder === "asc" ? 1 : -1;

        const [collaborations, total] = await Promise.all([
            Collaboration.find(query)
                .populate("brand", "brandName logo industry email website")
                .populate("influencer", "username name image niche platform email location")
                .sort(sort)
                .skip(skip)
                .limit(limitNum)
                .lean(),
            Collaboration.countDocuments(query)
        ]);

        // Global stats (matching pattern from auth admin/user-stats)
        const stats = {
            total: await Collaboration.countDocuments(),
            pending: await Collaboration.countDocuments({ status: CollaborationStatus.PENDING }),
            accepted: await Collaboration.countDocuments({ status: CollaborationStatus.ACCEPTED }),
            in_progress: await Collaboration.countDocuments({ status: CollaborationStatus.IN_PROGRESS }),
            completed: await Collaboration.countDocuments({ status: CollaborationStatus.COMPLETED }),
            cancelled: await Collaboration.countDocuments({ status: CollaborationStatus.CANCELLED }),
            rejected: await Collaboration.countDocuments({ status: CollaborationStatus.REJECTED }),
        };

        res.json({
            success: true,
            message: "Admin collaborations list retrieved",
            data: collaborations,
            stats,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
                hasNext: pageNum * limitNum < total,
                hasPrev: pageNum > 1
            }
        });
    })
);

/* ====================================================
   UPDATE OPERATIONS (Status Changes)
   ==================================================== */

/**
 * @route   POST /api/collaboration/v1/:id/accept
 * @desc    Accept a collaboration request
 * @access  Private (BRAND or INFLUENCER - receiver only)
 */
router.post(
    "/:id/accept",
    asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const userReq = req.user as any;
        const { _id: userId, role } = userReq;
        const { actualStartDate, paymentSchedule, contractUrl, notes } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new BadRequest("Invalid collaboration ID");
        }

        const collaboration = await Collaboration.findById(id);
        if (!collaboration) {
            throw new NotFound("Collaboration not found");
        }

        // Check authorization
        if (role === 'BRAND' && collaboration.brand.toString() !== userId.toString()) {
            throw new Unauthorized("Not authorized to accept this request");
        }
        if (role === 'INFLUENCER' && collaboration.influencer.toString() !== userId.toString()) {
            throw new Unauthorized("Not authorized to accept this request");
        }

        // Check if collaboration can be accepted
        if (collaboration.status !== CollaborationStatus.PENDING) {
            throw new BadRequest(`Collaboration is already ${collaboration.status}`);
        }

        // Verify the other party is not the initiator
        if ((role === 'BRAND' && collaboration.initiatedBy === 'brand') ||
            (role === 'INFLUENCER' && collaboration.initiatedBy === 'influencer')) {
            throw new BadRequest("You cannot accept your own request");
        }

        // Update collaboration
        collaboration.status = CollaborationStatus.ACCEPTED;
        collaboration.actualStartDate = actualStartDate ? new Date(actualStartDate) : new Date();

        if (paymentSchedule) {
            let parsedSchedule;
            if (typeof paymentSchedule === 'string') {
                try {
                    parsedSchedule = JSON.parse(paymentSchedule);
                } catch (e) {
                    throw new BadRequest("Invalid payment schedule format");
                }
            } else {
                parsedSchedule = paymentSchedule;
            }

            collaboration.paymentSchedule = parsedSchedule.map((ps: any) => ({
                amount: ps.amount,
                dueDate: new Date(ps.dueDate),
                status: 'pending',
                paymentMethod: ps.paymentMethod || 'bank_transfer'
            }));
        }

        if (contractUrl) {
            collaboration.contractUrl = contractUrl;
        }

        collaboration.termsAgreed = true;
        collaboration.agreementSignedAt = new Date();
        collaboration.updatedAt = new Date();

        // Add acceptance message
        const acceptanceMessage = notes || "Collaboration accepted! Let's get started.";
        collaboration.messages.push({
            sender: userId,
            senderType: role.toLowerCase(),
            message: acceptanceMessage,
            timestamp: new Date(),
            read: false
        });

        await collaboration.save();

        const populatedCollaboration = await Collaboration.findById(collaboration._id)
            .populate("brand", "brandName logo contactPerson email")
            .populate("influencer", "username name email image")
            .lean();

        res.json({
            message: "Collaboration accepted successfully",
            collaboration: populatedCollaboration,
            success: true
        });
    })
);

/**
 * @route   POST /api/collaboration/v1/:id/reject
 * @desc    Reject a collaboration request
 * @access  Private (BRAND or INFLUENCER - receiver only)
 */
router.post(
    "/:id/reject",
    asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const userReq = req.user as any;
        const { _id: userId, role } = userReq;
        const { reason } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new BadRequest("Invalid collaboration ID");
        }

        const collaboration = await Collaboration.findById(id);
        if (!collaboration) {
            throw new NotFound("Collaboration not found");
        }

        // Check authorization
        if (role === 'BRAND' && collaboration.brand.toString() !== userId.toString()) {
            throw new Unauthorized("Not authorized to reject this request");
        }
        if (role === 'INFLUENCER' && collaboration.influencer.toString() !== userId.toString()) {
            throw new Unauthorized("Not authorized to reject this request");
        }

        // Check if collaboration can be rejected
        if (collaboration.status !== CollaborationStatus.PENDING) {
            throw new BadRequest(`Cannot reject a collaboration that is already ${collaboration.status}`);
        }

        // Verify the other party is not the initiator
        if ((role === 'BRAND' && collaboration.initiatedBy === 'brand') ||
            (role === 'INFLUENCER' && collaboration.initiatedBy === 'influencer')) {
            throw new BadRequest("You cannot reject your own request");
        }

        collaboration.status = CollaborationStatus.REJECTED;
        collaboration.updatedAt = new Date();

        const rejectionMessage = reason
            ? `Collaboration rejected. Reason: ${reason}`
            : "Collaboration rejected";

        collaboration.messages.push({
            sender: userId,
            senderType: role.toLowerCase(),
            message: rejectionMessage,
            timestamp: new Date(),
            read: false
        });

        await collaboration.save();

        const populatedCollaboration = await Collaboration.findById(collaboration._id)
            .populate("brand", "brandName")
            .populate("influencer", "username name")
            .lean();

        res.json({
            message: "Collaboration rejected successfully",
            collaboration: populatedCollaboration,
            success: true
        });
    })
);

/**
 * @route   POST /api/collaboration/v1/:id/cancel
 * @desc    Cancel an ongoing collaboration
 * @access  Private (BRAND or INFLUENCER involved)
 */
router.post(
    "/:id/cancel",
    asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const userReq = req.user as any;
        const { _id: userId, role } = userReq;
        const { reason } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new BadRequest("Invalid collaboration ID");
        }

        const collaboration = await Collaboration.findById(id);
        if (!collaboration) {
            throw new NotFound("Collaboration not found");
        }

        // Check authorization
        if (!canAccessCollaboration(collaboration, userId, role)) {
            throw new Unauthorized("Not authorized to cancel this collaboration");
        }

        // Check if collaboration can be cancelled
        if (![CollaborationStatus.PENDING, CollaborationStatus.ACCEPTED, CollaborationStatus.IN_PROGRESS].includes(collaboration.status)) {
            throw new BadRequest(`Cannot cancel a collaboration that is ${collaboration.status}`);
        }

        collaboration.status = CollaborationStatus.CANCELLED;
        collaboration.updatedAt = new Date();

        const cancellationMessage = reason
            ? `Collaboration cancelled. Reason: ${reason}`
            : `Collaboration cancelled by ${role.toLowerCase()}`;

        collaboration.messages.push({
            sender: userId,
            senderType: role.toLowerCase(),
            message: cancellationMessage,
            timestamp: new Date(),
            read: false
        });

        await collaboration.save();

        const populatedCollaboration = await Collaboration.findById(collaboration._id)
            .populate("brand", "brandName")
            .populate("influencer", "username name")
            .lean();

        res.json({
            message: "Collaboration cancelled successfully",
            collaboration: populatedCollaboration,
            success: true
        });
    })
);

/* ====================================================
   UPDATE OPERATIONS (Negotiation)
   ==================================================== */

/**
 * @route   PUT /api/collaboration/v1/:id
 * @desc    Update collaboration terms (negotiation)
 * @access  Private (BRAND or INFLUENCER involved)
 */
router.put(
    "/:id",
    asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const userReq = req.user as any;
        const { _id: userId, role } = userReq;
        const updates = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new BadRequest("Invalid collaboration ID");
        }

        const collaboration = await Collaboration.findById(id);
        if (!collaboration) {
            throw new NotFound("Collaboration not found");
        }

        // Check authorization
        if (!canAccessCollaboration(collaboration, userId, role)) {
            throw new Unauthorized("Not authorized to update this collaboration");
        }

        // Check if collaboration can be updated
        if (![CollaborationStatus.PENDING, CollaborationStatus.ACCEPTED, CollaborationStatus.IN_PROGRESS].includes(collaboration.status)) {
            throw new BadRequest(`Cannot update a collaboration that is ${collaboration.status}`);
        }

        const negotiationHistory: any[] = [];

        // Track changes for negotiation history
        Object.keys(updates).forEach(key => {
            if (key === 'budget' || key === 'proposedStartDate' || key === 'proposedEndDate' ||
                key === 'requirements' || key === 'deliverables' || key === 'paymentSchedule') {

                const oldValue = (collaboration as any)[key];
                const newValue = updates[key];

                negotiationHistory.push({
                    field: key,
                    oldValue,
                    newValue,
                    changedBy: userId,
                    changedAt: new Date(),
                    notes: `Updated by ${role.toLowerCase()}`
                });

                // Update the field
                (collaboration as any)[key] = newValue;
            }
        });

        // Update negotiation history
        if (negotiationHistory.length > 0) {
            collaboration.negotiationHistory.push(...negotiationHistory);
            collaboration.updatedAt = new Date();

            collaboration.messages.push({
                sender: userId,
                senderType: role.toLowerCase(),
                message: "Collaboration terms updated",
                timestamp: new Date(),
                read: false
            });
        }

        await collaboration.save();

        const populatedCollaboration = await Collaboration.findById(collaboration._id)
            .populate("brand", "brandName logo")
            .populate("influencer", "username name image")
            .lean();

        res.json({
            message: "Collaboration updated successfully",
            collaboration: populatedCollaboration,
            negotiationHistory,
            success: true
        });
    })
);

/* ====================================================
   DELIVERABLE MANAGEMENT
   ==================================================== */

/**
 * @route   POST /api/collaboration/v1/:id/deliverables/:deliverableId/submit
 * @desc    Influencer submits a deliverable
 * @access  Private (INFLUENCER only)
 */
router.post(
    "/:id/deliverables/:deliverableId/submit",
    uploadLocal.array("content", 10),
    asyncHandler(async (req: Request, res: Response) => {
        const { id, deliverableId } = req.params;
        const userReq = req.user as any;
        const { _id: userId, role } = userReq;
        const { notes } = req.body;

        if (role !== 'INFLUENCER') {
            throw new Unauthorized("Only influencers can submit deliverables");
        }

        if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(deliverableId)) {
            throw new BadRequest("Invalid ID format");
        }

        const collaboration = await Collaboration.findById(id);
        if (!collaboration) {
            throw new NotFound("Collaboration not found");
        }

        if (collaboration.influencer.toString() !== userId.toString()) {
            throw new Unauthorized("Not authorized to submit deliverables for this collaboration");
        }

        if (![CollaborationStatus.ACCEPTED, CollaborationStatus.IN_PROGRESS].includes(collaboration.status)) {
            throw new BadRequest("Cannot submit deliverables for this collaboration status");
        }

        const deliverableIndex = collaboration.deliverables.findIndex(
            (d: any) => d._id.toString() === deliverableId
        );

        if (deliverableIndex === -1) {
            throw new NotFound("Deliverable not found");
        }

        const deliverable = collaboration.deliverables[deliverableIndex];

        if (deliverable.status === 'completed' || deliverable.status === 'reviewed') {
            throw new BadRequest("Deliverable already submitted");
        }

        const submittedContent = req.files ?
            (req.files as Express.Multer.File[]).map(file =>
                `${process.env.HOST || 'http://localhost:8000'}/static/uploads/${file.filename}`
            ) : [];

        deliverable.status = 'in_progress';
        deliverable.submittedContent = submittedContent;
        if (notes) deliverable.notes = notes;

        if (collaboration.status === CollaborationStatus.ACCEPTED) {
            collaboration.status = CollaborationStatus.IN_PROGRESS;
        }

        collaboration.messages.push({
            sender: userId,
            senderType: role.toLowerCase(),
            message: `Deliverable submitted: ${deliverable.description}`,
            attachments: submittedContent,
            timestamp: new Date(),
            read: false
        });

        await collaboration.save();

        const populatedCollaboration = await Collaboration.findById(collaboration._id)
            .populate("brand", "brandName email")
            .populate("influencer", "username name")
            .lean();

        res.json({
            message: "Deliverable submitted successfully",
            deliverable,
            collaboration: populatedCollaboration,
            success: true
        });
    })
);

/**
 * @route   POST /api/collaboration/v1/:id/deliverables/:deliverableId/review
 * @desc    Brand reviews a deliverable
 * @access  Private (BRAND only)
 */
router.post(
    "/:id/deliverables/:deliverableId/review",
    asyncHandler(async (req: Request, res: Response) => {
        const { id, deliverableId } = req.params;
        const userReq = req.user as any;
        const { _id: userId, role } = userReq;
        const { status, feedback, rating } = req.body;

        if (role !== 'BRAND') {
            throw new Unauthorized("Only brands can review deliverables");
        }

        if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(deliverableId)) {
            throw new BadRequest("Invalid ID format");
        }

        if (!['completed', 'rejected'].includes(status)) {
            throw new BadRequest("Invalid review status. Must be 'completed' or 'rejected'");
        }

        const collaboration = await Collaboration.findById(id);
        if (!collaboration) {
            throw new NotFound("Collaboration not found");
        }

        if (collaboration.brand.toString() !== userId.toString()) {
            throw new Unauthorized("Not authorized to review deliverables for this collaboration");
        }

        const deliverableIndex = collaboration.deliverables.findIndex(
            (d: any) => d._id.toString() === deliverableId
        );

        if (deliverableIndex === -1) {
            throw new NotFound("Deliverable not found");
        }

        const deliverable = collaboration.deliverables[deliverableIndex];

        if (deliverable.status !== 'in_progress') {
            throw new BadRequest(`Deliverable is already ${deliverable.status}`);
        }

        deliverable.status = status === 'completed' ? 'reviewed' : 'rejected';
        deliverable.reviewFeedback = feedback;
        deliverable.reviewedAt = new Date();

        const reviewMessage = status === 'completed'
            ? `Deliverable approved: ${deliverable.description}`
            : `Deliverable rejected: ${deliverable.description}. Feedback: ${feedback}`;

        collaboration.messages.push({
            sender: userId,
            senderType: role.toLowerCase(),
            message: reviewMessage,
            timestamp: new Date(),
            read: false
        });

        const allDeliverablesCompleted = collaboration.deliverables.every(
            (d: any) => d.status === 'reviewed' || d.status === 'completed'
        );

        if (allDeliverablesCompleted) {
            collaboration.status = CollaborationStatus.COMPLETED;
            collaboration.completedAt = new Date();

            collaboration.messages.push({
                sender: userId,
                senderType: role.toLowerCase(),
                message: "All deliverables completed! Collaboration marked as complete.",
                timestamp: new Date(),
                read: false
            });
        }

        await collaboration.save();

        const populatedCollaboration = await Collaboration.findById(collaboration._id)
            .populate("brand", "brandName")
            .populate("influencer", "username name email")
            .lean();

        res.json({
            message: `Deliverable ${status} successfully`,
            deliverable,
            collaboration: populatedCollaboration,
            success: true
        });
    })
);

/* ====================================================
   COMMUNICATION
   ==================================================== */

/**
 * @route   POST /api/collaboration/v1/:id/messages
 * @desc    Send a message in collaboration
 * @access  Private (BRAND or INFLUENCER involved)
 */
router.post(
    "/:id/messages",
    uploadLocal.array("attachments", 5),
    asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const userReq = req.user as any;
        const { _id: userId, role } = userReq;
        const { message } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new BadRequest("Invalid collaboration ID");
        }

        if (!message || message.trim().length === 0) {
            throw new BadRequest("Message cannot be empty");
        }

        const collaboration = await Collaboration.findById(id);
        if (!collaboration) {
            throw new NotFound("Collaboration not found");
        }

        // Check authorization
        if (!canAccessCollaboration(collaboration, userId, role)) {
            throw new Unauthorized("Not authorized to send messages in this collaboration");
        }

        // Check collaboration status
        if (![CollaborationStatus.PENDING, CollaborationStatus.ACCEPTED, CollaborationStatus.IN_PROGRESS].includes(collaboration.status)) {
            throw new BadRequest("Cannot send messages for this collaboration status");
        }

        // Process attachments
        const attachments = req.files ?
            (req.files as Express.Multer.File[]).map(file =>
                `${process.env.HOST || 'http://localhost:5000'}/static/uploads/${file.filename}`
            ) : [];

        // Add message
        collaboration.messages.push({
            sender: userId,
            senderType: role.toLowerCase(),
            message: message.trim(),
            attachments,
            timestamp: new Date(),
            read: false
        });

        await collaboration.save();

        res.json({
            message: "Message sent successfully",
            success: true
        });
    })
);

/**
 * @route   POST /api/collaboration/v1/:id/messages/read
 * @desc    Mark messages as read
 * @access  Private (BRAND or INFLUENCER involved)
 */
router.post(
    "/:id/messages/read",
    asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const userReq = req.user as any;
        const { _id: userId, role } = userReq;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new BadRequest("Invalid collaboration ID");
        }

        const collaboration = await Collaboration.findById(id);
        if (!collaboration) {
            throw new NotFound("Collaboration not found");
        }

        // Check authorization
        if (!canAccessCollaboration(collaboration, userId, role)) {
            throw new Unauthorized("Not authorized to mark messages as read");
        }

        // Mark all messages from other party as read
        const otherPartyType = role === 'BRAND' ? 'influencer' : 'brand';
        collaboration.messages.forEach((msg: any) => {
            if (msg.senderType === otherPartyType && !msg.read) {
                msg.read = true;
            }
        });

        await collaboration.save();

        res.json({
            message: "Messages marked as read",
            success: true
        });
    })
);

/* ====================================================
   PAYMENT MANAGEMENT
   ==================================================== */

/**
 * @route   POST /api/collaboration/v1/:id/payment
 * @desc    Update payment status
 * @access  Private (BRAND only)
 */
router.post(
    "/:id/payment",
    asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const userReq = req.user as any;
        const { _id: userId, role } = userReq;
        const {
            paymentStatus,
            paymentScheduleId,
            amountPaid,
            paymentMethod,
            transactionId,
            notes
        } = req.body;

        if (role !== 'BRAND') {
            throw new Unauthorized("Only brands can update payment status");
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new BadRequest("Invalid collaboration ID");
        }

        const collaboration = await Collaboration.findById(id);
        if (!collaboration) {
            throw new NotFound("Collaboration not found");
        }

        if (collaboration.brand.toString() !== userId.toString()) {
            throw new Unauthorized("Not authorized to update payment for this collaboration");
        }

        // Handle payment schedule update
        if (paymentScheduleId && amountPaid) {
            const scheduleIndex = collaboration.paymentSchedule?.findIndex(
                (ps: any) => ps._id.toString() === paymentScheduleId
            );

            if (scheduleIndex === -1 || scheduleIndex === undefined) {
                throw new NotFound("Payment schedule not found");
            }

            (collaboration.paymentSchedule as any)[scheduleIndex].status = 'paid';
            if (paymentMethod) (collaboration.paymentSchedule as any)[scheduleIndex].paymentMethod = paymentMethod;
        }

        // Update overall payment status
        if (paymentStatus && ['pending', 'partial', 'completed', 'refunded'].includes(paymentStatus)) {
            collaboration.paymentStatus = paymentStatus as any;
        }

        // Add payment message
        const paymentMessage = transactionId
            ? `Payment update: ${amountPaid ? `₹${amountPaid} paid` : paymentStatus}. Transaction ID: ${transactionId}`
            : `Payment status updated to: ${paymentStatus}`;

        collaboration.messages.push({
            sender: userId,
            senderType: role.toLowerCase(),
            message: notes ? `${paymentMessage}. Notes: ${notes}` : paymentMessage,
            timestamp: new Date(),
            read: false
        });

        await collaboration.save();

        const populatedCollaboration = await Collaboration.findById(collaboration._id)
            .populate("brand", "brandName")
            .populate("influencer", "username name email")
            .lean();

        res.json({
            message: "Payment status updated successfully",
            collaboration: populatedCollaboration,
            success: true
        });
    })
);

/* ====================================================
   REVIEW & RATING
   ==================================================== */

/**
 * @route   POST /api/collaboration/v1/:id/review
 * @desc    Submit review and rating after collaboration completion
 * @access  Private (BRAND or INFLUENCER involved)
 */
router.post(
    "/:id/review",
    asyncHandler(async (req: Request, res: Response) => {
        const { id } = req.params;
        const userReq = req.user as any;
        const { _id: userId, role } = userReq;
        const {
            rating,
            comment,
            strengths,
            areasForImprovement,
            brandCommunication,
            paymentTimeliness
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new BadRequest("Invalid collaboration ID");
        }

        if (!rating || rating < 1 || rating > 5) {
            throw new BadRequest("Rating must be between 1 and 5");
        }

        const collaboration = await Collaboration.findById(id);
        if (!collaboration) {
            throw new NotFound("Collaboration not found");
        }

        // Check authorization
        if (!canAccessCollaboration(collaboration, userId, role)) {
            throw new Unauthorized("Not authorized to submit review");
        }

        if (collaboration.status !== CollaborationStatus.COMPLETED) {
            throw new BadRequest("Can only review completed collaborations");
        }

        if ((role === 'BRAND' && collaboration.brandReview) ||
            (role === 'INFLUENCER' && collaboration.influencerReview)) {
            throw new BadRequest("You have already submitted a review for this collaboration");
        }

        if (role === 'BRAND') {
            collaboration.brandReview = {
                rating: Number(rating),
                comment: comment || '',
                strengths: Array.isArray(strengths) ? strengths : (strengths ? [strengths] : []),
                areasForImprovement: Array.isArray(areasForImprovement) ? areasForImprovement : (areasForImprovement ? [areasForImprovement] : []),
                submittedAt: new Date()
            };

            // Update influencer's average rating
            const influencer = await Influencer.findById(collaboration.influencer);
            if (influencer) {
                const newTotalRatings = (influencer.totalRatings || 0) + 1;
                const newAverageRating = ((influencer.averageRating || 0) * (influencer.totalRatings || 0) + Number(rating)) / newTotalRatings;

                influencer.averageRating = parseFloat(newAverageRating.toFixed(1));
                influencer.totalRatings = newTotalRatings;
                await influencer.save();
            }

        } else if (role === 'INFLUENCER') {
            collaboration.influencerReview = {
                rating: Number(rating),
                comment: comment || '',
                brandCommunication: brandCommunication || '',
                paymentTimeliness: paymentTimeliness || '',
                submittedAt: new Date()
            };
        }

        await collaboration.save();

        const populatedCollaboration = await Collaboration.findById(collaboration._id)
            .populate("brand", "brandName")
            .populate("influencer", "username name")
            .lean();

        res.json({
            message: "Review submitted successfully",
            review: role === 'BRAND' ? collaboration.brandReview : collaboration.influencerReview,
            collaboration: populatedCollaboration,
            success: true
        });
    })
);

export default router;