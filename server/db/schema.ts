import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
});

export const homeworkSolutions = sqliteTable('homework_solutions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  originalImageUrl: text('original_image_url').notNull(),
  solvedImageUrl: text('solved_image_url'),
  status: text('status', { enum: ['pending', 'processing', 'completed', 'failed'] }).notNull().default('pending'),
  errorMessage: text('error_message'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type HomeworkSolution = typeof homeworkSolutions.$inferSelect;
export type NewHomeworkSolution = typeof homeworkSolutions.$inferInsert;
