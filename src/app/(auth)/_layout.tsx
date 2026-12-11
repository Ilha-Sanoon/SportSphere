import { Redirect, Stack, useGlobalSearchParams } from 'expo-router';
import { LoadingState, Screen } from '../../components';
import { useAppSelector } from '../../features/auth/store/hooks';
import { getPostLoginDestination } from '../../features/sharing/teamSharing';
import { useAppTheme } from '../../theme/useAppTheme';

export default function AuthLayout() {
  const theme = useAppTheme();
  const { status, user } = useAppSelector((state) => state.auth);
  const { returnTeamId } = useGlobalSearchParams<{
    returnTeamId?: string | string[];
  }>();

  if (status === 'checking') {
    return (
      <Screen keyboardAvoiding={false}>
        <LoadingState message="Restoring your secure session..." />
      </Screen>
    );
  }

  if (user) {
    return <Redirect href={getPostLoginDestination(returnTeamId)} />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    />
  );
}
