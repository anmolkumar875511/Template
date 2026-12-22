import {
    pgTable,
    uuid,
    varchar,
    text,
    timestamp,
    index,
    pgEnum,
} from 'drizzle-orm/pg-core';

function tz(name: string) {
    return timestamp(name, { withTimezone: true });
}

function id() {
    return uuid('id').primaryKey().defaultRandom();
}

export const roleType = pgEnum('role_type', ['user', 'admin']);
export const tokenType = pgEnum('token_type', [
    'verify_email',
    'reset_password',
]);

const users = pgTable('users', {
    id: id(),
    firstName: varchar('first_name', { length: 50 }).notNull(),
    lastName: varchar('last_name', { length: 50 }),
    email: varchar('email', { length: 322 }).notNull().unique(),
    role: roleType('role').notNull().default('user'),
    passwordHash: text('password_hash').notNull(),
    emailVerifiedAt: tz('email_verified_at'),
    createdAt: tz('created_at').notNull().defaultNow(),
    updatedAt: tz('updated_at')
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
});

const sessions = pgTable(
    'sessions',
    {
        id: id(),
        userId: uuid('user_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        familyId: uuid('family_id').notNull(),
        tokenHash: text('token_hash').notNull().unique(),
        createdAt: tz('created_at').notNull().defaultNow(),
        expiresAt: tz('expires_at').notNull(),
        revokedAt: tz('revoked_at'),
    },
    (t) => [
        index('sessions_users_idx').on(t.userId),
        index('sessions_family_idx').on(t.familyId),
    ]
);

const oneTimeTokens = pgTable(
    'one_time_tokens',
    {
        id: id(),
        userId: uuid('user_id')
            .notNull()
            .references(() => users.id, { onDelete: 'cascade' }),
        type: tokenType().notNull(),
        tokenHash: text('token_hash').notNull().unique(),
        createdAt: tz('created_at').notNull().defaultNow(),
        expiresAt: tz('expires_at').notNull(),
    },
    (t) => [index('one_time_tokens_users_type_idx').on(t.userId, t.type)]
);

export { users, sessions, oneTimeTokens };
export type User = typeof users.$inferSelect;
