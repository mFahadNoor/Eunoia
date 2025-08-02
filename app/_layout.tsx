import * as Notifications from 'expo-notifications';
import { Slot, Stack } from 'expo-router';

export default function RootLayout() {
  Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: false,
        shouldShowList: false,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* all nested layouts like (tabs) will now inherit no headers */}
      <Slot />;
    </Stack>
  );
}
