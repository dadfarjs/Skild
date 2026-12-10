import { pgTable, text } from 'drizzle-orm/pg-core';

// 1. User Table
export const users = pgTable('users', {
  clerkId: text('clerk_id').primaryKey(),

  email: text('email').notNull(),

  username: text('username'),

  imageUrl: text('image_url'),
});
