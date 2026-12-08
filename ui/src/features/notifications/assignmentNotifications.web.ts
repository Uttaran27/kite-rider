/** Web: expo-notifications is not supported in Metro — no-ops. */
export async function ensureNotificationPermission(): Promise<boolean> {
  return false;
}

export async function notifyNewAssignment(_input: {
  deliveryId: string;
  deliveryCode: string;
}): Promise<void> {
  // Intentionally empty on web.
}
