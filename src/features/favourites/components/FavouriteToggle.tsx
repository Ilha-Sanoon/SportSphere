import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';
import { radius, theme } from '../../../theme';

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
        isFavourite && styles.selected,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Feather
        accessible={false}
        color={
          isFavourite ? theme.colors.favourite : theme.colors.textSecondary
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
    backgroundColor: theme.colors.background,
    borderRadius: radius.pill,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  selected: {
    backgroundColor: theme.colors.accent,
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.72,
  },
});
