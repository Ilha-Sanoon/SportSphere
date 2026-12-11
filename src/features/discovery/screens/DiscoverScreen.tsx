import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Card, EmptyState, ErrorState, LoadingState, Screen } from '../../../components';
import { useAppDispatch, useAppSelector } from '../../auth/store/hooks';
import { FavouriteToggle } from '../../favourites/components/FavouriteToggle';
import { FavouritesStorageNotice } from '../../favourites/components/FavouritesStorageNotice';
import {
  hydrateFavouritesRequested,
  retryFavouritePersistence,
  selectFavouriteIds,
  selectFavouritesHydrationError,
  selectFavouritesHydrationStatus,
  selectFavouritesPersistenceError,
  toggleFavourite,
} from '../../favourites/store/favouritesSlice';
import { useGetSoccerLeaguesQuery, useGetTeamsByLeagueQuery } from '../services/sportsApi';
import { selectLeague } from '../store/discoverySlice';
import type { FootballTeam, SoccerLeague } from '../types';
import { radius, spacing, typography } from '../../../theme';
import type { ThemeColors } from '../../../theme/colors';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useThemeStyles } from '../../../theme/useThemeStyles';
import { TeamBadge } from '../components/TeamBadge';

const EMPTY_LEAGUES: SoccerLeague[] = [];

export function DiscoverScreen() {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const userId = user ? String(user.id) : '';
  const favouriteIds = useAppSelector(selectFavouriteIds);
  const favouritesHydrationStatus = useAppSelector(
    selectFavouritesHydrationStatus,
  );
  const favouritesHydrationError = useAppSelector(
    selectFavouritesHydrationError,
  );
  const favouritesPersistenceError = useAppSelector(
    selectFavouritesPersistenceError,
  );
  const selectedLeague = useAppSelector(
    (state) => state.discovery.selectedLeague,
  );
  const leaguesQuery = useGetSoccerLeaguesQuery();
  const teamsQuery = useGetTeamsByLeagueQuery(selectedLeague);
  const leagues = leaguesQuery.data?.leagues ?? EMPTY_LEAGUES;
  const teams = teamsQuery.data?.teams ?? [];
  const storageError =
    favouritesHydrationError || favouritesPersistenceError;

  function retryStorage() {
    if (favouritesHydrationError && userId) {
      dispatch(hydrateFavouritesRequested(userId));
    } else {
      dispatch(retryFavouritePersistence());
    }
  }

  useEffect(() => {
    if (
      leagues.length > 0 &&
      !leagues.some((league) => league.strLeague === selectedLeague)
    ) {
      dispatch(selectLeague(leagues[0].strLeague));
    }
  }, [dispatch, leagues, selectedLeague]);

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
          teamsQuery.isLoading ? (
            <LoadingState message={`Loading ${selectedLeague} teams...`} />
          ) : teamsQuery.isError ? (
            <ErrorState
              message="We couldn't load teams right now. Check your connection and try again."
              onRetry={() => {
                void teamsQuery.refetch();
              }}
            />
          ) : (
            <EmptyState
              description="Try another league to find teams to explore."
              iconName="shield"
              title="No teams found"
            />
          )
        }
        ListHeaderComponent={
          <DiscoverHeader
            hasLeagueError={leaguesQuery.isError}
            leagues={leagues}
            selectedLeague={selectedLeague}
            teamCount={teams.length}
            teamsLoading={teamsQuery.isFetching}
            storageError={storageError}
            storageActionLabel={
              favouritesHydrationError ? 'Retry loading' : 'Retry save'
            }
            onRetryStorage={retryStorage}
            onRetryLeagues={() => {
              void leaguesQuery.refetch();
            }}
            onSelectLeague={(league) => dispatch(selectLeague(league))}
          />
        }
        refreshControl={
          <RefreshControl
            colors={[theme.colors.primary]}
            onRefresh={() => {
              void Promise.all([
                leaguesQuery.refetch(),
                teamsQuery.refetch(),
              ]);
            }}
            refreshing={
              (leaguesQuery.isFetching || teamsQuery.isFetching) &&
              !teamsQuery.isLoading
            }
            tintColor={theme.colors.primary}
          />
        }
        renderItem={({ item }) => (
          <TeamCard
            canToggleFavourite={
              favouritesHydrationStatus === 'ready' && Boolean(userId)
            }
            isFavourite={favouriteIds.has(item.idTeam)}
            onToggleFavourite={() => {
              dispatch(
                toggleFavourite({
                  userId,
                  team: item,
                }),
              );
            }}
            team={item}
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </Screen>
  );
}

interface DiscoverHeaderProps {
  hasLeagueError: boolean;
  leagues: SoccerLeague[];
  selectedLeague: string;
  teamCount: number;
  teamsLoading: boolean;
  storageError: string | null;
  storageActionLabel: string;
  onRetryStorage: () => void;
  onRetryLeagues: () => void;
  onSelectLeague: (leagueName: string) => void;
}

function DiscoverHeader({
  hasLeagueError,
  leagues,
  selectedLeague,
  teamCount,
  teamsLoading,
  storageError,
  storageActionLabel,
  onRetryStorage,
  onRetryLeagues,
  onSelectLeague,
}: DiscoverHeaderProps) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  return (
    <View style={styles.header}>
      {storageError ? (
        <FavouritesStorageNotice
          actionLabel={storageActionLabel}
          message={storageError}
          onAction={onRetryStorage}
        />
      ) : null}
      <View style={styles.brandRow}>
        <View style={styles.brandIcon}>
          <Feather
            accessible={false}
            color={theme.colors.primary}
            name="activity"
            size={18}
          />
        </View>
        <View>
          <Text style={styles.brandName}>SportSphere</Text>
          <Text style={styles.tagline}>Discover. Follow. Share.</Text>
        </View>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroEyebrow}>THE BEAUTIFUL GAME</Text>
        <Text style={styles.heroTitle}>Find your next club.</Text>
        <Text style={styles.heroDescription}>
          Explore teams, stories and the leagues you love.
        </Text>
        <View style={styles.heroMark}>
          <Feather
            accessible={false}
            color={theme.colors.accent}
            name="target"
            size={28}
          />
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>Choose a league</Text>
          <Text style={styles.sectionSubtitle}>
            {leagues.length > 0
              ? `${leagues.length} leagues to explore`
              : 'Loading football leagues'}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate('/(app)/(tabs)/leagues')}
          style={styles.viewAllButton}
        >
          <Text style={styles.viewAllText}>View all</Text>
          <Feather
            accessible={false}
            color={theme.colors.primary}
            name="arrow-up-right"
            size={15}
          />
        </Pressable>
      </View>

      {hasLeagueError && leagues.length === 0 ? (
        <ErrorState
          message="Football leagues are temporarily unavailable."
          onRetry={onRetryLeagues}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.leagueChips}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {leagues.map((league) => {
            const isSelected = league.strLeague === selectedLeague;

            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                key={league.idLeague}
                onPress={() => onSelectLeague(league.strLeague)}
                style={[
                  styles.leagueChip,
                  isSelected && styles.leagueChipSelected,
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.leagueChipText,
                    isSelected && styles.leagueChipTextSelected,
                  ]}
                >
                  {league.strLeague}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      <View style={styles.teamSectionHeading}>
        <Text style={styles.sectionTitle}>{selectedLeague}</Text>
        <Text style={styles.teamCount}>
          {teamsLoading ? 'Updating...' : `${teamCount} teams`}
        </Text>
      </View>
    </View>
  );
}

function TeamCard({
  team,
  isFavourite,
  canToggleFavourite,
  onToggleFavourite,
}: {
  team: FootballTeam;
  isFavourite: boolean;
  canToggleFavourite: boolean;
  onToggleFavourite: () => void;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const badge = team.strBadge || team.strLogo;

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
        <View style={styles.teamBadge}>
          <TeamBadge size={42} teamName={team.strTeam} uri={badge} />
        </View>
        <View style={styles.teamInfo}>
          <Text numberOfLines={1} style={styles.teamName}>
            {team.strTeam}
          </Text>
          <Text numberOfLines={1} style={styles.teamMeta}>
            {[team.strCountry, team.intFormedYear].filter(Boolean).join(' · ') ||
              team.strLeague}
          </Text>
        </View>
        <View style={styles.arrow}>
          <Feather
            accessible={false}
            color={theme.colors.secondary}
            name="chevron-right"
            size={19}
          />
        </View>
      </Pressable>
      <FavouriteToggle
        disabled={!canToggleFavourite}
        isFavourite={isFavourite}
        onPress={onToggleFavourite}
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
      gap: spacing.xl,
      paddingBottom: spacing.lg,
      paddingTop: spacing.lg,
    },
    brandRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: spacing.sm,
    },
    brandIcon: {
      alignItems: 'center',
      backgroundColor: colors.accent,
      borderRadius: radius.medium,
      height: 38,
      justifyContent: 'center',
      width: 38,
    },
    brandName: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
    tagline: {
      color: colors.textSecondary,
      fontSize: 11,
    },
    hero: {
      backgroundColor: colors.primary,
      borderRadius: radius.extraLarge,
      gap: spacing.sm,
      minHeight: 176,
      overflow: 'hidden',
      padding: spacing.xl,
      justifyContent: 'center',
    },
    heroEyebrow: {
      color: colors.accent,
      fontSize: 10,
      fontWeight: '700',
      letterSpacing: 1.4,
    },
    heroTitle: {
      color: colors.textOnPrimary,
      maxWidth: '80%',
      ...typography.screenTitle,
    },
    heroDescription: {
      color: colors.textOnPrimary,
      maxWidth: '78%',
      opacity: 0.86,
      ...typography.caption,
    },
    heroMark: {
      alignItems: 'center',
      backgroundColor: colors.heroMarkOverlay,
      borderRadius: radius.pill,
      height: 54,
      justifyContent: 'center',
      position: 'absolute',
      right: spacing.xl,
      top: spacing.xl,
      width: 54,
    },
    sectionHeading: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    sectionTitle: {
      color: colors.textPrimary,
      ...typography.sectionHeading,
    },
    sectionSubtitle: {
      color: colors.textSecondary,
      marginTop: spacing.xs,
      ...typography.caption,
    },
    viewAllButton: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: spacing.xs,
      minHeight: 44,
      paddingLeft: spacing.sm,
    },
    viewAllText: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '700',
    },
    leagueChips: {
      gap: spacing.sm,
      paddingRight: spacing.xl,
    },
    leagueChip: {
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: radius.pill,
      borderWidth: 1,
      justifyContent: 'center',
      maxWidth: 210,
      minHeight: 42,
      paddingHorizontal: spacing.lg,
    },
    leagueChipSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    leagueChipText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: '600',
    },
    leagueChipTextSelected: {
      color: colors.textOnPrimary,
    },
    teamSectionHeading: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    teamCount: {
      color: colors.textSecondary,
      ...typography.caption,
    },
    teamCard: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: spacing.md,
      marginBottom: spacing.md,
      padding: spacing.md,
    },
    teamLink: {
      alignItems: 'center',
      flex: 1,
      flexDirection: 'row',
      gap: spacing.md,
      minHeight: 58,
    },
    teamBadge: {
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
    teamMeta: {
      color: colors.textSecondary,
      ...typography.caption,
    },
    arrow: {
      alignItems: 'center',
      height: 40,
      justifyContent: 'center',
      width: 24,
    },
  });
}
