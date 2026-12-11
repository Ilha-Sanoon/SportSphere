import { useEffect } from 'react';
import { Redirect, Stack, useGlobalSearchParams } from 'expo-router';
import { LoadingState, Screen } from '../../components';
import { useAppDispatch, useAppSelector } from '../../features/auth/store/hooks';
import {
  hydrateFavouritesRequested,
  resetFavourites,
} from '../../features/favourites/store/favouritesSlice';
import { getSafeReturnTeamId } from '../../features/sharing/teamSharing';
import { useAppTheme } from '../../theme/useAppTheme';

export default function AuthenticatedLayout() {
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const { status, user } = useAppSelector((state) => state.auth);
  const { teamId: routeTeamId } = useGlobalSearchParams<{
    teamId?: string | string[];
  }>();
  const favouritesUserId = useAppSelector((state) => state.favourites.userId);
  const favouritesHydrationStatus = useAppSelector(
    (state) => state.favourites.hydrationStatus,
  );
  const userId = user ? String(user.id) : null;

  useEffect(() => {
    if (
      userId &&
      (favouritesUserId !== userId || favouritesHydrationStatus === 'idle')
    ) {
      dispatch(hydrateFavouritesRequested(userId));
    } else if (
      !userId &&
      status === 'unauthenticated' &&
      favouritesUserId !== null
    ) {
      dispatch(resetFavourites());
    }
  }, [
    dispatch,
    favouritesHydrationStatus,
    favouritesUserId,
    status,
    userId,
  ]);

  if (status === 'checking') {
    return (
      <Screen keyboardAvoiding={false}>
        <LoadingState message="Restoring your secure session..." />
      </Screen>
    );
  }

  if (!user) {
    const returnTeamId = getSafeReturnTeamId(routeTeamId);

    return (
      <Redirect
        href={
          returnTeamId
            ? {
                pathname: '/(auth)/login',
                params: { returnTeamId },
              }
            : '/(auth)/login'
        }
      />
    );
  }

  if (
    favouritesUserId !== userId ||
    favouritesHydrationStatus === 'idle' ||
    favouritesHydrationStatus === 'loading'
  ) {
    return (
      <Screen keyboardAvoiding={false}>
        <LoadingState message="Restoring your favourites..." />
      </Screen>
    );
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
