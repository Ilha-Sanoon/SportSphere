import { router } from 'expo-router';
import { EmptyState, LoadingState, Screen } from '../components';
import { useAppSelector } from '../features/auth/store/hooks';

export default function NotFoundScreen() {
  const { status, user } = useAppSelector((state) => state.auth);

  if (status === 'checking') {
    return (
      <Screen keyboardAvoiding={false}>
        <LoadingState message="Restoring your secure session..." />
      </Screen>
    );
  }

  return (
    <Screen keyboardAvoiding={false}>
      <EmptyState
        actionLabel={user ? 'Back to Discover' : 'Go to Login'}
        description="This link does not point to a SportSphere screen. Check it and try again."
        iconName="alert-triangle"
        onAction={() =>
          router.replace(user ? '/(app)/(tabs)' : '/(auth)/login')
        }
        title="Link not found"
      />
    </Screen>
  );
}
