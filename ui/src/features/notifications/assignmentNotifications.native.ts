import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermission(): Promise<boolean> {
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) {
    return true;
  }
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/** Local alert only — no customer name/address (privacy). */
export async function notifyNewAssignment(input: {
  deliveryId: string;
  deliveryCode: string;
}): Promise<void> {
  const allowed = await ensureNotificationPermission();
  if (!allowed) {
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'New assignment',
      body: `${input.deliveryCode} is available.`,
      data: { deliveryId: input.deliveryId },
    },
    trigger: null,
  });
}
