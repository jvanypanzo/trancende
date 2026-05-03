export async function followUser(userId: string): Promise<boolean> {
  // TODO: Implement actual follow via API/GraphQL
  // For now return true as mock (frontend-only stub)
  console.debug('followUser stub called for', userId);
  return true;
}

export async function unfollowUser(userId: string): Promise<boolean> {
  // TODO: Implement actual unfollow via API/GraphQL
  console.debug('unfollowUser stub called for', userId);
  return true;
}
