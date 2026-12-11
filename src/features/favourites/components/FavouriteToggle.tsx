import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';
import { radius } from '../../../theme';
import { useAppTheme } from '../../../theme/useAppTheme';

interface FavouriteToggleProps {
  teamName: string;
  isFavourite: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export function FavouriteToggle({
  teamName,
  isFavourite,
  disabled = false,
  onPress,
}: FavouriteToggleProps) {
  const colors = useAppTheme().colors;
  return (
    <Pressable
      accessibilityLabel={
        isFavourite
          ? `Remove ${teamName} from favourites`
          : `Add ${teamName} to favourites`
      }
      accessibilityRole="button"
      accessibilityState={{ checked: isFavourite, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isFavourite && { backgroundColor: colors.accent },
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Feather
        accessible={false}
        color={
          isFavourite ? colors.favourite : colors.textSecondary
        }
        name="heart"
        size={20}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderRadius: radius.pill,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.72,
  },
});
