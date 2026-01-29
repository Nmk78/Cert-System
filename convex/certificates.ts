import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

export const create = mutation({
  args: {
    memberId: v.id('memberAccounts'),
    courseId: v.id('courses'),
    uniqueId: v.string(),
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
    templateId: v.optional(v.id('certificateTemplates')),
    digitalSignature: v.optional(v.string()),
    metadata: v.optional(
      v.object({
        fileSize: v.optional(v.number()),
        mimeType: v.optional(v.string()),
        generatedFormats: v.optional(v.array(v.string())),
      })
    ),
  },
  handler: async (ctx, args) => {
    const certificateId = await ctx.db.insert('certificates', {
      ...args,
      isRevoked: false,
      viewCount: 0,
      downloadCount: 0,
      createdAt: Date.now(),
    });

    return certificateId;
  },
});

export const getById = query({
  args: { id: v.id('certificates') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getByUniqueId = query({
  args: { uniqueId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('certificates')
      .withIndex('by_unique_id', (q) => q.eq('uniqueId', args.uniqueId))
      .first();
  },
});

export const getByMember = query({
  args: { memberId: v.id('memberAccounts') },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('certificates')
      .withIndex('by_member', (q) => q.eq('memberId', args.memberId))
      .order('desc')
      .collect();
  },
});

export const getByCourse = query({
  args: { courseId: v.id('courses') },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('certificates')
      .withIndex('by_course', (q) => q.eq('courseId', args.courseId))
      .order('desc')
      .collect();
  },
});

export const getByMemberAndCourse = query({
  args: {
    memberId: v.id('memberAccounts'),
    courseId: v.id('courses'),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('certificates')
      .withIndex('by_member_course', (q) =>
        q.eq('memberId', args.memberId).eq('courseId', args.courseId)
      )
      .first();
  },
});

export const list = query({
  args: {
    limit: v.optional(v.number()),
    cursor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 50;

    const certificates = await ctx.db
      .query('certificates')
      .withIndex('by_created')
      .order('desc')
      .take(limit);

    return certificates;
  },
});

export const incrementViewCount = mutation({
  args: { id: v.id('certificates') },
  handler: async (ctx, args) => {
    const certificate = await ctx.db.get(args.id);
    if (!certificate) return;

    await ctx.db.patch(args.id, {
      viewCount: certificate.viewCount + 1,
      lastViewedAt: Date.now(),
    });
  },
});

export const incrementDownloadCount = mutation({
  args: { id: v.id('certificates') },
  handler: async (ctx, args) => {
    const certificate = await ctx.db.get(args.id);
    if (!certificate) return;

    await ctx.db.patch(args.id, {
      downloadCount: certificate.downloadCount + 1,
    });
  },
});

export const revoke = mutation({
  args: {
    id: v.id('certificates'),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      isRevoked: true,
      revokedAt: Date.now(),
      revokedReason: args.reason,
      updatedAt: Date.now(),
    });
  },
});

export const reinstate = mutation({
  args: { id: v.id('certificates') },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      isRevoked: false,
      revokedAt: undefined,
      revokedReason: undefined,
      updatedAt: Date.now(),
    });
  },
});

export const updateFileUrls = mutation({
  args: {
    id: v.id('certificates'),
    fileUrl: v.optional(v.string()),
    thumbnailUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },
});

export const recordVerification = mutation({
  args: {
    certificateId: v.id('certificates'),
    ipAddress: v.optional(v.string()),
    userAgent: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert('certificateVerifications', {
      certificateId: args.certificateId,
      ipAddress: args.ipAddress,
      userAgent: args.userAgent,
      verifiedAt: Date.now(),
    });
  },
});

export const recordDownload = mutation({
  args: {
    certificateId: v.id('certificates'),
    format: v.string(),
    ipAddress: v.optional(v.string()),
    userAgent: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert('certificateDownloads', {
      certificateId: args.certificateId,
      format: args.format,
      ipAddress: args.ipAddress,
      userAgent: args.userAgent,
      downloadedAt: Date.now(),
    });
  },
});

export const getVerificationStats = query({
  args: { certificateId: v.id('certificates') },
  handler: async (ctx, args) => {
    const verifications = await ctx.db
      .query('certificateVerifications')
      .withIndex('by_certificate', (q) => q.eq('certificateId', args.certificateId))
      .collect();

    const downloads = await ctx.db
      .query('certificateDownloads')
      .withIndex('by_certificate', (q) => q.eq('certificateId', args.certificateId))
      .collect();

    return {
      totalVerifications: verifications.length,
      totalDownloads: downloads.length,
      recentVerifications: verifications.slice(-10),
      downloadsByFormat: downloads.reduce(
        (acc, d) => {
          acc[d.format] = (acc[d.format] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>
      ),
    };
  },
});
