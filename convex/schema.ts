import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  memberAccounts: defineTable({
    name: v.string(),
    email: v.string(),
    avatarUrl: v.optional(v.string()),
    createdAt: v.number(),
  }).index('by_email', ['email']),

  courses: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    instructorName: v.optional(v.string()),
    templateId: v.optional(v.id('certificateTemplates')),
    createdAt: v.number(),
  }),

  certificateTemplates: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    backgroundImageUrl: v.string(),
    width: v.number(),
    height: v.number(),
    fields: v.array(
      v.object({
        type: v.union(
          v.literal('recipientName'),
          v.literal('courseName'),
          v.literal('completionDate'),
          v.literal('certificateId'),
          v.literal('instructorName'),
          v.literal('qrCode'),
          v.literal('customText')
        ),
        x: v.number(),
        y: v.number(),
        fontSize: v.optional(v.number()),
        fontFamily: v.optional(v.string()),
        fontColor: v.optional(v.string()),
        fontWeight: v.optional(v.string()),
        textAlign: v.optional(v.union(v.literal('left'), v.literal('center'), v.literal('right'))),
        maxWidth: v.optional(v.number()),
        content: v.optional(v.string()),
      })
    ),
    watermark: v.optional(
      v.object({
        text: v.optional(v.string()),
        imageUrl: v.optional(v.string()),
        opacity: v.number(),
        position: v.union(
          v.literal('center'),
          v.literal('bottom-right'),
          v.literal('bottom-left'),
          v.literal('top-right'),
          v.literal('top-left')
        ),
      })
    ),
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.optional(v.number()),
  }).index('by_active', ['isActive']),

  certificates: defineTable({
    uniqueId: v.string(),
    memberId: v.id('memberAccounts'),
    courseId: v.id('courses'),
    templateId: v.optional(v.id('certificateTemplates')),
    recipientName: v.string(),
    courseName: v.string(),
    completionDate: v.number(),
    instructorName: v.optional(v.string()),
    fileKey: v.string(),
    fileName: v.optional(v.string()),
    fileUrl: v.optional(v.string()),
    thumbnailKey: v.optional(v.string()),
    thumbnailUrl: v.optional(v.string()),
    qrCodeDataUrl: v.optional(v.string()),
    verificationUrl: v.string(),
    metadata: v.optional(
      v.object({
        fileSize: v.optional(v.number()),
        mimeType: v.optional(v.string()),
        generatedFormats: v.optional(v.array(v.string())),
      })
    ),
    digitalSignature: v.optional(v.string()),
    isRevoked: v.boolean(),
    revokedAt: v.optional(v.number()),
    revokedReason: v.optional(v.string()),
    viewCount: v.number(),
    downloadCount: v.number(),
    lastViewedAt: v.optional(v.number()),
    updatedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index('by_unique_id', ['uniqueId'])
    .index('by_member', ['memberId'])
    .index('by_course', ['courseId'])
    .index('by_member_course', ['memberId', 'courseId'])
    .index('by_created', ['createdAt']),

  certificateDownloads: defineTable({
    certificateId: v.id('certificates'),
    format: v.string(),
    ipAddress: v.optional(v.string()),
    userAgent: v.optional(v.string()),
    downloadedAt: v.number(),
  }).index('by_certificate', ['certificateId']),

  certificateVerifications: defineTable({
    certificateId: v.id('certificates'),
    ipAddress: v.optional(v.string()),
    userAgent: v.optional(v.string()),
    verifiedAt: v.number(),
  }).index('by_certificate', ['certificateId']),
});
