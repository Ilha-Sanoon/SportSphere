import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingState, Screen } from './src/components';
import { AuthNavigator } from './src/features/auth/navigation/AuthNavigator';
import { restoreSession } from './src/features/auth/store/authSlice';
import { useAppDispatch, useAppSelector } from './src/features/auth/store/hooks';
import { store } from './src/features/auth/store/store';

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <AppContent />
      </SafeAreaProvider>
    </Provider>
  );
}

function AppContent() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.auth.status);

  useEffect(() => {
    void dispatch(restoreSession());
  }, [dispatch]);

  if (status === 'checking') {
    return (
      <Screen keyboardAvoiding={false}>
        <LoadingState message="Restoring your secure session..." />
      </Screen>
    );
  }

  return <AuthNavigator />;
}
