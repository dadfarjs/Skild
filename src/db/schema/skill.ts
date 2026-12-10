import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from './user';

export const skills = pgTable('skills', {
  id: uuid('id').defaultRandom().primaryKey(),

  authorId: text('author_id')
    .notNull()
    .references(() => users.clerkId, {
      onDelete: 'cascade',
    }),

  title: text('title').notNull(),

  description: text('description').notNull(),

  tags: text('tags').array().notNull(),

  installCommand: text('install_command').notNull(),

  promptConfig: text('prompt_config').notNull(),

  usageExample: text('usage_example').notNull(),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});
