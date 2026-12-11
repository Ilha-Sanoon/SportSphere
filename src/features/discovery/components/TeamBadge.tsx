import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import { useAppTheme } from '../../../theme/useAppTheme';

interface TeamBadgeProps {
  teamName: string;
  uri?: string | null;
  size: number;
}

export function TeamBadge({ teamName, uri, size }: TeamBadgeProps) {
  const colors = useAppTheme().colors;
  const [imageState, setImageState] = useState({
    uri,
    failed: false,
    loading: Boolean(uri),
  });
  const currentState =
    imageState.uri === uri
      ? imageState
      : { uri, failed: false, loading: Boolean(uri) };

  if (!uri || currentState.failed) {
    return (
      <Feather
        accessible={false}
        color={colors.secondary}
        name="shield"
        size={Math.min(size * 0.68, 42)}
      />
    );
  }

  return (
    <View style={[styles.imageFrame, { height: size, width: size }]}>
      <Image
        accessibilityLabel={`${teamName} badge`}
        fadeDuration={200}
        onError={() => {
          setImageState({ uri, failed: true, loading: false });
        }}
        onLoadEnd={() => {
          setImageState((state) =>
            state.uri === uri ? { ...state, loading: false } : state,
          );
        }}
        onLoadStart={() => {
          setImageState({ uri, failed: false, loading: true });
        }}
        resizeMode="contain"
        source={{ uri }}
        style={styles.image}
      />
      {currentState.loading ? (
        <ActivityIndicator
          accessible={false}
          color={colors.primary}
          size="small"
          style={styles.loader}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  imageFrame: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    height: '100%',
    width: '100%',
  },
  loader: {
    ...StyleSheet.absoluteFill,
  },
});
