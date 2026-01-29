import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    instructorName: v.optional(v.string()),
    templateId: v.optional(v.id('certificateTemplates')),
  },
  handler: async (ctx, args) => {
    const courseId = await ctx.db.insert('courses', {
      ...args,
      createdAt: Date.now(),
    });

    return courseId;
  },
});

export const getById = query({
  args: { id: v.id('courses') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query('courses').collect();
  },
});

export const update = mutation({
  args: {
    id: v.id('courses'),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    instructorName: v.optional(v.string()),
    templateId: v.optional(v.id('certificateTemplates')),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id('courses') },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
