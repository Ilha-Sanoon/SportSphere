import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { restoreSession } from '../features/auth/store/authSlice';
import { useAppDispatch } from '../features/auth/store/hooks';
import { store } from '../features/auth/store/store';
import { theme } from '../theme';

export default function RootLayout() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <RouterLayout />
      </SafeAreaProvider>
    </Provider>
  );
}

function RouterLayout() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(restoreSession());
  }, [dispatch]);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(app)" />
      </Stack>
    </>
  );
}
