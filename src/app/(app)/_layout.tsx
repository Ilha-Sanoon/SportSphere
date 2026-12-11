import { Redirect, Stack } from 'expo-router';
import { LoadingState, Screen } from '../../components';
import { useAppSelector } from '../../features/auth/store/hooks';
import { theme } from '../../theme';

export default function AuthenticatedLayout() {
  const { status, user } = useAppSelector((state) => state.auth);

  if (status === 'checking') {
    return (
      <Screen keyboardAvoiding={false}>
        <LoadingState message="Restoring your secure session..." />
      </Screen>
    );
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="team/[teamId]" />
    </Stack>
  );
}
