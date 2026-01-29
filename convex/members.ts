import { v } from 'convex/values';
import { mutation, query } from './_generated/server';

export const create = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('memberAccounts')
      .withIndex('by_email', (q) => q.eq('email', args.email))
      .first();

    if (existing) {
      return existing._id;
    }

    const memberId = await ctx.db.insert('memberAccounts', {
      ...args,
      createdAt: Date.now(),
    });

    return memberId;
  },
});

export const getById = query({
  args: { id: v.id('memberAccounts') },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('memberAccounts')
      .withIndex('by_email', (q) => q.eq('email', args.email))
      .first();
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query('memberAccounts').collect();
  },
});

export const update = mutation({
  args: {
    id: v.id('memberAccounts'),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});
