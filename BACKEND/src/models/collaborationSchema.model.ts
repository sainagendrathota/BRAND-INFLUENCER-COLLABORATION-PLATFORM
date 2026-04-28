// src/models/collaboration.model.ts
import { Schema, model, Document, Types } from "mongoose";

export enum CollaborationStatus {
    PENDING = 'pending',
    ACCEPTED = 'accepted',
    REJECTED = 'rejected',
    CANCELLED = 'cancelled',
    COMPLETED = 'completed',
    IN_PROGRESS = 'in_progress'
}

export enum CollaborationType {
    SPONSORED_POST = 'sponsored_post',
    PRODUCT_REVIEW = 'product_review',
    BRAND_AMBASSADOR = 'brand_ambassador',
    GIVEAWAY = 'giveaway',
    EVENT_ATTENDANCE = 'event_attendance',
    CONTENT_CREATION = 'content_creation',
    AFFILIATE_MARKETING = 'affiliate_marketing',
    OTHER = 'other'
}

export enum ContentType {
    INSTAGRAM_POST = 'instagram_post',
    INSTAGRAM_STORY = 'instagram_story',
    INSTAGRAM_REEL = 'instagram_reel',
    YOUTUBE_VIDEO = 'youtube_video',
    TIKTOK_VIDEO = 'tiktok_video',
    BLOG_POST = 'blog_post',
    FACEBOOK_POST = 'facebook_post',
    TWITTER_POST = 'twitter_post',
    PINTEREST_POST = 'pinterest_post',
    EMAIL_NEWSLETTER = 'email_newsletter'
}

export interface ICollaboration extends Document {
    // Basic Information
    title: string;
    description: string;
    collaborationType: CollaborationType;
    contentType: ContentType[];

    // Timeline
    proposedStartDate: Date;
    proposedEndDate: Date;
    actualStartDate?: Date;
    actualEndDate?: Date;

    // Participants
    brand: Types.ObjectId; // Reference to Brand
    influencer: Types.ObjectId; // Reference to Influencer

    // Budget & Payment
    budget: number;
    currency: string;
    paymentTerms?: string;
    paymentStatus: 'pending' | 'partial' | 'completed' | 'refunded';
    paymentSchedule?: Array<{
        amount: number;
        dueDate: Date;
        status: 'pending' | 'paid';
        paymentMethod?: string;
    }>;

    // Requirements & Deliverables
    requirements: string[];
    deliverables: Array<{
        description: string;
        deadline: Date;
        status: 'pending' | 'in_progress' | 'completed' | 'reviewed' | 'rejected';
        submittedContent?: string[];
        notes?: string;
        reviewFeedback?: string;
        reviewedAt?: Date;
    }>;

    // Communication & Status
    status: CollaborationStatus;
    initiatedBy: 'brand' | 'influencer';
    initiatedAt: Date;

    // Communication History
    messages: Array<{
        sender: Types.ObjectId;
        senderType: 'brand' | 'influencer';
        message: string;
        attachments?: string[];
        timestamp: Date;
        read: boolean;
    }>;

    // Negotiation
    negotiationHistory: Array<{
        field: string;
        oldValue: any;
        newValue: any;
        changedBy: Types.ObjectId;
        changedAt: Date;
        notes?: string;
    }>;

    // Reviews & Ratings
    brandReview?: {
        rating: number;
        comment: string;
        strengths: string[];
        areasForImprovement: string[];
        submittedAt: Date;
    };

    influencerReview?: {
        rating: number;
        comment: string;
        brandCommunication: string;
        paymentTimeliness: string;
        submittedAt: Date;
    };

    // Analytics & Results
    analytics?: {
        reach?: number;
        impressions?: number;
        engagement?: number;
        clicks?: number;
        conversions?: number;
        roi?: number;
        generatedAt: Date;
    };

    // Legal & Agreements
    contractUrl?: string;
    termsAgreed: boolean;
    agreementSignedAt?: Date;

    // Metadata
    tags: string[];
    priority: 'low' | 'medium' | 'high' | 'urgent';
    visibility: 'public' | 'private' | 'archived';

    // System Fields
    createdAt: Date;
    updatedAt: Date;
    completedAt?: Date;
}

const collaborationSchema = new Schema<ICollaboration>(
    {
        // Basic Information
        title: {
            type: String,
            required: [true, 'Collaboration title is required'],
            trim: true,
            minlength: [5, 'Title must be at least 5 characters'],
            maxlength: [200, 'Title cannot exceed 200 characters']
        },

        description: {
            type: String,
            required: [true, 'Description is required'],
            trim: true,
            maxlength: [2000, 'Description cannot exceed 2000 characters']
        },

        collaborationType: {
            type: String,
            required: true,
            enum: Object.values(CollaborationType),
            default: CollaborationType.SPONSORED_POST
        },

        contentType: [{
            type: String,
            required: true,
            enum: Object.values(ContentType)
        }],

        // Timeline
        proposedStartDate: {
            type: Date,
            required: [true, 'Proposed start date is required']
        },

        proposedEndDate: {
            type: Date,
            required: [true, 'Proposed end date is required'],
            validate: {
                validator: function (this: any, value: Date) {
                    return value > this.proposedStartDate;
                },
                message: 'End date must be after start date'
            }
        },

        actualStartDate: {
            type: Date
        },

        actualEndDate: {
            type: Date
        },

        // Participants
        brand: {
            type: Schema.Types.ObjectId,
            ref: 'Brand',
            required: [true, 'Brand reference is required'],
            index: true
        },

        influencer: {
            type: Schema.Types.ObjectId,
            ref: 'Influencer',
            required: [true, 'Influencer reference is required'],
            index: true
        },

        // Budget & Payment
        budget: {
            type: Number,
            required: [true, 'Budget is required'],
            min: [0, 'Budget cannot be negative']
        },

        currency: {
            type: String,
            default: 'USD',
            enum: ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'JPY', 'CNY']
        },

        paymentTerms: {
            type: String,
            maxlength: [500, 'Payment terms cannot exceed 500 characters']
        },

        paymentStatus: {
            type: String,
            enum: ['pending', 'partial', 'completed', 'refunded'],
            default: 'pending'
        },

        paymentSchedule: [{
            amount: {
                type: Number,
                required: true,
                min: [0, 'Payment amount cannot be negative']
            },
            dueDate: {
                type: Date,
                required: true
            },
            status: {
                type: String,
                enum: ['pending', 'paid'],
                default: 'pending'
            },
            paymentMethod: {
                type: String,
                enum: ['bank_transfer', 'paypal', 'stripe', 'cash', 'other']
            }
        }],

        // Requirements & Deliverables
        requirements: [{
            type: String,
            trim: true,
            maxlength: [500, 'Requirement cannot exceed 500 characters']
        }],

        deliverables: [{
            description: {
                type: String,
                required: true,
                trim: true,
                maxlength: [500, 'Deliverable description cannot exceed 500 characters']
            },
            deadline: {
                type: Date,
                required: true
            },
            status: {
                type: String,
                enum: ['pending', 'in_progress', 'completed', 'reviewed', 'rejected'],
                default: 'pending'
            },
            submittedContent: [{
                type: String
            }],
            notes: {
                type: String,
                maxlength: [1000, 'Notes cannot exceed 1000 characters']
            },
            reviewFeedback: {
                type: String,
                maxlength: [1000, 'Feedback cannot exceed 1000 characters']
            },
            reviewedAt: {
                type: Date
            }
        }],

        // Communication & Status
        status: {
            type: String,
            enum: Object.values(CollaborationStatus),
            default: CollaborationStatus.PENDING,
            index: true
        },

        initiatedBy: {
            type: String,
            enum: ['brand', 'influencer'],
            required: true
        },

        initiatedAt: {
            type: Date,
            default: Date.now
        },

        // Communication History
        messages: [{
            sender: {
                type: Schema.Types.ObjectId,
                required: true
            },
            senderType: {
                type: String,
                enum: ['brand', 'influencer'],
                required: true
            },
            message: {
                type: String,
                required: true,
                trim: true,
                maxlength: [2000, 'Message cannot exceed 2000 characters']
            },
            attachments: [{
                type: String
            }],
            timestamp: {
                type: Date,
                default: Date.now
            },
            read: {
                type: Boolean,
                default: false
            }
        }],

        // Negotiation History
        negotiationHistory: [{
            field: {
                type: String,
                required: true
            },
            oldValue: {
                type: Schema.Types.Mixed
            },
            newValue: {
                type: Schema.Types.Mixed
            },
            changedBy: {
                type: Schema.Types.ObjectId,
                required: true
            },
            changedAt: {
                type: Date,
                default: Date.now
            },
            notes: {
                type: String,
                maxlength: [500, 'Notes cannot exceed 500 characters']
            }
        }],

        // Reviews & Ratings
        brandReview: {
            rating: {
                type: Number,
                min: [1, 'Rating must be at least 1'],
                max: [5, 'Rating cannot exceed 5']
            },
            comment: {
                type: String,
                maxlength: [1000, 'Comment cannot exceed 1000 characters']
            },
            strengths: [{
                type: String,
                maxlength: [200, 'Strength cannot exceed 200 characters']
            }],
            areasForImprovement: [{
                type: String,
                maxlength: [200, 'Area for improvement cannot exceed 200 characters']
            }],
            submittedAt: {
                type: Date
            }
        },

        influencerReview: {
            rating: {
                type: Number,
                min: [1, 'Rating must be at least 1'],
                max: [5, 'Rating cannot exceed 5']
            },
            comment: {
                type: String,
                maxlength: [1000, 'Comment cannot exceed 1000 characters']
            },
            brandCommunication: {
                type: String,
                maxlength: [500, 'Communication feedback cannot exceed 500 characters']
            },
            paymentTimeliness: {
                type: String,
                maxlength: [500, 'Payment feedback cannot exceed 500 characters']
            },
            submittedAt: {
                type: Date
            }
        },

        // Analytics & Results
        analytics: {
            reach: {
                type: Number,
                min: [0, 'Reach cannot be negative']
            },
            impressions: {
                type: Number,
                min: [0, 'Impressions cannot be negative']
            },
            engagement: {
                type: Number,
                min: [0, 'Engagement cannot be negative']
            },
            clicks: {
                type: Number,
                min: [0, 'Clicks cannot be negative']
            },
            conversions: {
                type: Number,
                min: [0, 'Conversions cannot be negative']
            },
            roi: {
                type: Number
            },
            generatedAt: {
                type: Date,
                default: Date.now
            }
        },

        // Legal & Agreements
        contractUrl: {
            type: String
        },

        termsAgreed: {
            type: Boolean,
            default: false
        },

        agreementSignedAt: {
            type: Date
        },

        // Metadata
        tags: [{
            type: String,
            trim: true,
            maxlength: [50, 'Tag cannot exceed 50 characters']
        }],

        priority: {
            type: String,
            enum: ['low', 'medium', 'high', 'urgent'],
            default: 'medium'
        },

        visibility: {
            type: String,
            enum: ['public', 'private', 'archived'],
            default: 'private'
        },

        // System Fields
        completedAt: {
            type: Date
        }
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform: function (doc, ret) {
                // Remove sensitive data
                return ret;
            }
        },
        toObject: {
            virtuals: true
        }
    }
);

// Indexes for better query performance
collaborationSchema.index({ brand: 1, status: 1 });
collaborationSchema.index({ influencer: 1, status: 1 });
collaborationSchema.index({ status: 1, proposedStartDate: 1 });
collaborationSchema.index({ 'deliverables.deadline': 1 });
collaborationSchema.index({ createdAt: -1 });
collaborationSchema.index({ updatedAt: -1 });
collaborationSchema.index({ tags: 1 });

// Virtual for collaboration duration in days
collaborationSchema.virtual('duration').get(function () {
    if (this.actualStartDate && this.actualEndDate) {
        const diff = this.actualEndDate.getTime() - this.actualStartDate.getTime();
        return Math.ceil(diff / (1000 * 3600 * 24));
    }
    if (this.proposedStartDate && this.proposedEndDate) {
        const diff = this.proposedEndDate.getTime() - this.proposedStartDate.getTime();
        return Math.ceil(diff / (1000 * 3600 * 24));
    }
    return 0;
});

// Virtual for collaboration progress percentage
collaborationSchema.virtual('progress').get(function () {
    if (!this.deliverables || this.deliverables.length === 0) {
        return 0;
    }

    const completedDeliverables = this.deliverables.filter(
        (d: any) => d.status === 'completed' || d.status === 'reviewed'
    ).length;

    return Math.round((completedDeliverables / this.deliverables.length) * 100);
});

// Virtual for overdue deliverables count
collaborationSchema.virtual('overdueDeliverables').get(function () {
    if (!this.deliverables) return 0;
    const now = new Date();
    return this.deliverables.filter(
        (d: any) => d.deadline < now && (d.status === 'pending' || d.status === 'in_progress')
    ).length;
});

// Virtual for upcoming deliverables count
collaborationSchema.virtual('upcomingDeliverables').get(function () {
    if (!this.deliverables) return 0;
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return this.deliverables.filter(
        (d: any) => d.deadline <= nextWeek && d.deadline > now && (d.status === 'pending' || d.status === 'in_progress')
    ).length;
});

// Pre-save middleware
collaborationSchema.pre('save', function (next) {
    // Update completedAt when status changes to 'completed'
    if (this.isModified('status') && this.status === CollaborationStatus.COMPLETED) {
        this.completedAt = new Date();
    }

    next();
});

// Method to check if collaboration is active
collaborationSchema.methods.isActive = function (): boolean {
    return [
        CollaborationStatus.ACCEPTED,
        CollaborationStatus.IN_PROGRESS
    ].includes(this.status as CollaborationStatus);
};

// Method to check if collaboration can be completed
collaborationSchema.methods.canComplete = function (): boolean {
    if (this.status !== CollaborationStatus.IN_PROGRESS) {
        return false;
    }

    // Check if all deliverables are completed
    if (this.deliverables && this.deliverables.length > 0) {
        const incompleteDeliverables = this.deliverables.filter(
            (d: any) => !['completed', 'reviewed'].includes(d.status)
        );
        return incompleteDeliverables.length === 0;
    }

    return true;
};

export const Collaboration = model<ICollaboration>("Collaboration", collaborationSchema);