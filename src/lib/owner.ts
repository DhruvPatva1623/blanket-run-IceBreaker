/** Amplify stores owner as "<sub>::<username>" (sometimes just "<sub>"). */
export function isMine(owner: string | null | undefined, userId: string): boolean {
  return !!owner && (owner === userId || owner.startsWith(`${userId}::`));
}
