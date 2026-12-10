import { auth } from '@clerk/tanstack-react-start/server';
import { createServerFn } from '@tanstack/react-start';
import { eq } from 'drizzle-orm';
import { db } from '#/db';
import { skills, users } from '#/db/schema';
import { syncUser } from '#/lib/auth';

export const getMySkills = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { userId } = await auth();

    if (!userId) {
      throw new Error('Unauthorized');
    }

    const data = await db
      .select({
        id: skills.id,
        title: skills.title,
        description: skills.description,
        tags: skills.tags,
        createdAt: skills.createdAt,
        installCommand: skills.installCommand,
        promptConfig: skills.promptConfig,
        usageExample: skills.usageExample,

        author: {
          clerkId: users.clerkId,
          email: users.email,
          username: users.username,
          imageUrl: users.imageUrl,
        },
      })
      .from(skills)
      .leftJoin(users, eq(skills.authorId, users.clerkId))
      .where(eq(skills.authorId, userId));

    return {
      data,
    };
  },
);

export const createSkill = createServerFn({
  method: 'POST',
})
  .validator(
    (data: {
      title: string;
      description: string;
      tags: string[];
      installCommand: string;
      promptConfig: string;
      usageExample: string;
    }) => data,
  )
  .handler(async ({ data }) => {
    const { userId } = await auth();

    if (!userId) {
      throw new Error('Unauthorized');
    }

    await syncUser();

    const [skill] = await db
      .insert(skills)
      .values({
        ...data,
        authorId: userId,
      })
      .returning();

    return skill;
  });
