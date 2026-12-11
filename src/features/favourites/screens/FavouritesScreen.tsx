import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Card, EmptyState, ErrorState, LoadingState, Screen } from '../../../components';
import { useAppDispatch, useAppSelector } from '../../auth/store/hooks';
import { TeamBadge } from '../../discovery/components/TeamBadge';
import type { FavouriteTeam } from '../types';
import { FavouriteToggle } from '../components/FavouriteToggle';
import { FavouritesStorageNotice } from '../components/FavouritesStorageNotice';
import {
  hydrateFavouritesRequested,
  removeFavourite,
  retryFavouritePersistence,
  selectFavouriteTeams,
  selectFavouritesHydrationError,
  selectFavouritesHydrationStatus,
  selectFavouritesPersistenceError,
} from '../store/favouritesSlice';
import { radius, spacing, typography } from '../../../theme';
import type { ThemeColors } from '../../../theme/colors';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useThemeStyles } from '../../../theme/useThemeStyles';

export function FavouritesScreen() {
  const styles = useThemeStyles(createStyles);
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const userId = user ? String(user.id) : '';
  const teams = useAppSelector(selectFavouriteTeams);
  const hydrationStatus = useAppSelector(selectFavouritesHydrationStatus);
  const hydrationError = useAppSelector(selectFavouritesHydrationError);
  const persistenceError = useAppSelector(selectFavouritesPersistenceError);

  if (!userId || hydrationStatus === 'idle' || hydrationStatus === 'loading') {
    return (
      <Screen keyboardAvoiding={false}>
        <LoadingState message="Restoring your favourites..." />
      </Screen>
    );
  }

  if (hydrationStatus === 'error') {
    return (
      <Screen keyboardAvoiding={false}>
        <ErrorState
          message={
            hydrationError ??
            'Saved favourites could not be loaded. Check device storage and retry.'
          }
          onRetry={() => {
            dispatch(hydrateFavouritesRequested(userId));
          }}
          retryLabel="Retry loading"
          title="Favourites unavailable"
        />
      </Screen>
    );
  }

  return (
    <Screen
      contentContainerStyle={styles.screenContent}
      horizontalPadding={0}
      keyboardAvoiding={false}
    >
      <FlatList
        contentContainerStyle={styles.listContent}
        data={teams}
        keyExtractor={(team) => team.idTeam}
        ListEmptyComponent={
          <EmptyState
            actionLabel="Explore teams"
            description="Save clubs you love and they will be collected here for easy access."
            iconName="heart"
            onAction={() => router.navigate('/(app)/(tabs)')}
            title="No favourites yet"
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.eyebrow}>YOUR CLUB COLLECTION</Text>
            <Text style={styles.title}>Favourites</Text>
            <Text style={styles.description}>
              {teams.length === 1
                ? '1 team saved on this account'
                : `${teams.length} teams saved on this account`}
            </Text>
            {persistenceError ? (
              <FavouritesStorageNotice
                actionLabel="Retry save"
                message={persistenceError}
                onAction={() => dispatch(retryFavouritePersistence())}
              />
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <FavouriteTeamCard
            onRemove={() =>
              dispatch(
                removeFavourite({ userId, teamId: item.idTeam }),
              )
            }
            team={item}
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </Screen>
  );
}

function FavouriteTeamCard({
  team,
  onRemove,
}: {
  team: FavouriteTeam;
  onRemove: () => void;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  return (
    <Card style={styles.teamCard}>
      <Pressable
        accessibilityLabel={`View ${team.strTeam} details`}
        accessibilityRole="button"
        onPress={() =>
          router.push({
            pathname: '/(app)/team/[teamId]',
            params: { teamId: team.idTeam },
          })
        }
        style={styles.teamLink}
      >
        <View style={styles.badgeFrame}>
          <TeamBadge
            size={42}
            teamName={team.strTeam}
            uri={team.strBadge || team.strLogo}
          />
        </View>
        <View style={styles.teamInfo}>
          <Text numberOfLines={1} style={styles.teamName}>
            {team.strTeam}
          </Text>
          <View style={styles.teamMetaRow}>
            <Feather
              accessible={false}
              color={theme.colors.secondary}
              name="map-pin"
              size={13}
            />
            <Text numberOfLines={1} style={styles.teamMeta}>
              {team.strCountry || 'Country not listed'}
            </Text>
          </View>
          <Text numberOfLines={1} style={styles.teamLeague}>
            {team.strLeague || 'League not listed'}
          </Text>
        </View>
      </Pressable>
      <FavouriteToggle
        isFavourite
        onPress={onRemove}
        teamName={team.strTeam}
      />
    </Card>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screenContent: {
      flexGrow: 1,
      paddingVertical: 0,
    },
    listContent: {
      flexGrow: 1,
      paddingBottom: spacing.xxl,
      paddingHorizontal: spacing.xl,
    },
    header: {
      gap: spacing.sm,
      paddingBottom: spacing.xl,
      paddingTop: spacing.xxl,
    },
    eyebrow: {
      color: colors.secondary,
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 1.1,
    },
    title: {
      color: colors.textPrimary,
      ...typography.largeHeading,
    },
    description: {
      color: colors.textSecondary,
      ...typography.body,
    },
    teamCard: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: spacing.sm,
      marginBottom: spacing.md,
      padding: spacing.md,
    },
    teamLink: {
      alignItems: 'center',
      flex: 1,
      flexDirection: 'row',
      gap: spacing.md,
      minHeight: 64,
    },
    badgeFrame: {
      alignItems: 'center',
      backgroundColor: colors.background,
      borderRadius: radius.medium,
      height: 58,
      justifyContent: 'center',
      width: 58,
    },
    teamInfo: {
      flex: 1,
      gap: spacing.xs,
    },
    teamName: {
      color: colors.textPrimary,
      ...typography.sectionHeading,
      fontSize: 16,
    },
    teamMetaRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: spacing.xs,
    },
    teamMeta: {
      color: colors.textSecondary,
      flex: 1,
      ...typography.caption,
    },
    teamLeague: {
      color: colors.secondary,
      fontSize: 11,
      fontWeight: '600',
    },
  });
}
