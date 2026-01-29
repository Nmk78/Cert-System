import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

const fieldSchema = v.object({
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
});

const watermarkSchema = v.object({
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
});

export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    backgroundImageUrl: v.string(),
    width: v.number(),
    height: v.number(),
    fields: v.array(fieldSchema),
    watermark: v.optional(watermarkSchema),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const templateId = await ctx.db.insert('certificateTemplates', {
      ...args,
      isActive: args.isActive ?? true,
      createdAt: Date.now(),
    });

    return templateId;
  },
});

export const update = mutation({
  args: {
    id: v.id('certificateTemplates'),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    backgroundImageUrl: v.optional(v.string()),
    width: v.optional(v.number()),
    height: v.optional(v.number()),
    fields: v.optional(v.array(fieldSchema)),
    watermark: v.optional(watermarkSchema),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, {
      ...updates,
      updatedAt: Date.now(),
    });
  },
});

export const getById = query({
  args: { id: v.id('certificateTemplates') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const list = query({
  args: { activeOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    if (args.activeOnly) {
      return await ctx.db
        .query('certificateTemplates')
        .withIndex('by_active', (q) => q.eq('isActive', true))
        .collect();
    }

    return await ctx.db.query('certificateTemplates').collect();
  },
});

export const remove = mutation({
  args: { id: v.id('certificateTemplates') },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const setActive = mutation({
  args: {
    id: v.id('certificateTemplates'),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      isActive: args.isActive,
      updatedAt: Date.now(),
    });
  },
});
