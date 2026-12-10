import { auth, clerkClient } from '@clerk/tanstack-react-start/server';

import { db } from '#/db';
import { users } from '#/db/schema/user';

export async function syncUser() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error('Unauthorized');
  }

  const clerk = await clerkClient();
  const clerkUser = await clerk.users.getUser(userId);

  const email = clerkUser.primaryEmailAddress?.emailAddress;

  if (!email) {
    throw new Error('User email not found');
  }

  const userData = {
    clerkId: userId,
    email,
    username: clerkUser.username ?? null,
    imageUrl: clerkUser.imageUrl ?? null,
  };

  const [user] = await db
    .insert(users)
    .values(userData)
    .onConflictDoUpdate({
      target: users.clerkId,
      set: {
        email: userData.email,
        username: userData.username,
        imageUrl: userData.imageUrl,
      },
    })
    .returning();

  return user;
}
