import { auth } from '@clerk/tanstack-react-start/server';
import { createServerFn } from '@tanstack/react-start';
import { eq } from 'drizzle-orm';
import { db } from '#/db';
import { skills } from '#/db/schema';
import { syncUser } from '#/lib/auth';

export const getMySkills = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { userId } = await auth();
    console.log('userIduserIduserId:', userId);

    if (!userId) {
      throw new Error('Unauthorized');
    }

    return {
      data: await db.select().from(skills).where(eq(skills.authorId, userId)),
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
