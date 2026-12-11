import { Redirect } from 'expo-router';
import { LoadingState, Screen } from '../components';
import { useAppSelector } from '../features/auth/store/hooks';

export default function IndexRoute() {
  const { status, user } = useAppSelector((state) => state.auth);

  if (status === 'checking') {
    return (
      <Screen keyboardAvoiding={false}>
        <LoadingState message="Restoring your secure session..." />
      </Screen>
    );
  }

  return user ? (
    <Redirect href="/(app)/(tabs)" />
  ) : (
    <Redirect href="/(auth)/login" />
  );
}
