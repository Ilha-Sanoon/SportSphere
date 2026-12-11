import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { skipToken } from '@reduxjs/toolkit/query';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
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
  selectFavouritesHydrationError,
  selectFavouritesHydrationStatus,
  selectFavouritesPersistenceError,
  selectIsFavourite,
  toggleFavourite,
} from '../../favourites/store/favouritesSlice';
import { useGetTeamByIdQuery } from '../services/sportsApi';
import type { FootballTeam } from '../types';
import { radius, spacing, theme, typography } from '../../../theme';
import { TeamBadge } from '../components/TeamBadge';

export function TeamDetailsScreen() {
  const dispatch = useAppDispatch();
  const { teamId } = useLocalSearchParams<'/(app)/team/[teamId]'>();
  const resolvedTeamId = Array.isArray(teamId) ? teamId[0] : teamId;
  const user = useAppSelector((state) => state.auth.user);
  const userId = user ? String(user.id) : '';
  const favouritesHydrationStatus = useAppSelector(
    selectFavouritesHydrationStatus,
  );
  const favouritesHydrationError = useAppSelector(
    selectFavouritesHydrationError,
  );
  const favouritesPersistenceError = useAppSelector(
    selectFavouritesPersistenceError,
  );
  const isFavourite = useAppSelector((state) =>
    selectIsFavourite(state, resolvedTeamId ?? ''),
  );
  const { data, isError, isFetching, isLoading, refetch } =
    useGetTeamByIdQuery(resolvedTeamId ?? skipToken);
  const team = data?.teams?.[0];
  const storageError =
    favouritesHydrationError || favouritesPersistenceError;

  function retryStorage() {
    if (favouritesHydrationError && userId) {
      dispatch(hydrateFavouritesRequested(userId));
    } else {
      dispatch(retryFavouritePersistence());
    }
  }

  return (
    <Screen
      contentContainerStyle={styles.content}
      horizontalPadding={0}
      keyboardAvoiding={false}
      refreshControl={
        <RefreshControl
          colors={[theme.colors.primary]}
          onRefresh={() => {
            void refetch();
          }}
          refreshing={isFetching && !isLoading}
          tintColor={theme.colors.primary}
        />
      }
      scrollable
    >
      <View style={styles.navBar}>
        <Text style={styles.navTitle}>TEAM PROFILE</Text>
        <Text style={styles.navTagline}>SportSphere</Text>
      </View>
      {storageError ? (
        <View style={styles.storageNotice}>
          <FavouritesStorageNotice
            actionLabel={
              favouritesHydrationError ? 'Retry loading' : 'Retry save'
            }
            message={storageError}
            onAction={retryStorage}
          />
        </View>
      ) : null}

      {isLoading ? (
        <LoadingState message="Loading team details..." />
      ) : isError ? (
        <ErrorState
          message="We couldn't load this team. Check your connection and try again."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : team ? (
        <TeamProfile
          canToggleFavourite={
            Boolean(userId) && favouritesHydrationStatus === 'ready'
          }
          isFavourite={isFavourite}
          onToggleFavourite={() => {
            if (userId) {
              dispatch(toggleFavourite({ userId, team }));
            }
          }}
          team={team}
        />
      ) : (
        <EmptyState
          description="This team may have been removed from the sports directory."
          iconName="shield"
          title="Team not found"
        />
      )}
    </Screen>
  );
}

function TeamProfile({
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
  const badge = team.strBadge || team.strLogo;
  const bannerImages = [
    team.strBanner,
    team.strFanart1,
    team.strStadiumThumb,
  ].filter((uri): uri is string => Boolean(uri));
  const bannerKey = bannerImages.join('|');
  const [bannerState, setBannerState] = useState({
    key: bannerKey,
    index: 0,
    loading: bannerImages.length > 0,
  });
  const currentBannerState =
    bannerState.key === bannerKey
      ? bannerState
      : { key: bannerKey, index: 0, loading: bannerImages.length > 0 };
  const bannerUri = bannerImages[currentBannerState.index];

  return (
    <>
      <View style={styles.hero}>
        {bannerUri ? (
          <Image
            fadeDuration={200}
            onError={() => {
              setBannerState((state) => {
                const currentIndex = state.key === bannerKey ? state.index : 0;

                return {
                  key: bannerKey,
                  index: Math.min(currentIndex + 1, bannerImages.length),
                  loading: false,
                };
              });
            }}
            onLoadEnd={() => {
              setBannerState((state) =>
                state.key === bannerKey ? { ...state, loading: false } : state,
              );
            }}
            onLoadStart={() => {
              setBannerState({
                key: bannerKey,
                index: currentBannerState.index,
                loading: true,
              });
            }}
            resizeMode="cover"
            source={{ uri: bannerUri }}
            style={styles.heroImage}
          />
        ) : (
          <View style={styles.heroFallback} />
        )}
        {bannerUri ? <View pointerEvents="none" style={styles.heroShade} /> : null}
        {bannerUri && currentBannerState.loading ? (
          <View pointerEvents="none" style={styles.bannerLoader}>
            <ActivityIndicator color={theme.colors.accent} size="large" />
          </View>
        ) : null}
        <View style={styles.heroFavourite}>
          <FavouriteToggle
            disabled={!canToggleFavourite}
            isFavourite={isFavourite}
            onPress={onToggleFavourite}
            teamName={team.strTeam}
          />
        </View>
        <View style={styles.heroContent}>
          <Text style={styles.heroEyebrow}>{team.strLeague || 'SOCCER'}</Text>
          <Text style={styles.heroTeamName}>{team.strTeam}</Text>
          {team.strAlternate ? (
            <Text style={styles.heroAlternate}>{team.strAlternate}</Text>
          ) : null}
        </View>
        <View style={styles.badgeWrap}>
          <TeamBadge size={54} teamName={team.strTeam} uri={badge} />
        </View>
      </View>

      <View style={styles.mainContent}>
        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.eyebrow}>THE CLUB</Text>
            <Text style={styles.title}>{team.strTeam}</Text>
          </View>
          <View style={styles.sportBadge}>
            <Feather
              accessible={false}
              color={theme.colors.primary}
              name="activity"
              size={15}
            />
            <Text style={styles.sportBadgeText}>SOCCER</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <TeamStat icon="map-pin" label="COUNTRY" value={team.strCountry} />
          <TeamStat
            icon="calendar"
            label="FOUNDED"
            value={team.intFormedYear}
          />
        </View>

        {team.strStadium ? (
          <Card style={styles.stadiumCard}>
            <View style={styles.stadiumIcon}>
              <Feather
                accessible={false}
                color={theme.colors.primary}
                name="flag"
                size={18}
              />
            </View>
            <View style={styles.stadiumText}>
              <Text style={styles.stadiumLabel}>HOME GROUND</Text>
              <Text style={styles.stadiumName}>{team.strStadium}</Text>
            </View>
          </Card>
        ) : null}

        {team.strDescriptionEN ? (
          <View style={styles.about}>
            <Text style={styles.aboutTitle}>About the club</Text>
            <Text style={styles.aboutText}>{team.strDescriptionEN}</Text>
          </View>
        ) : (
          <EmptyState
            description="More club history will be available when the directory is updated."
            iconName="book-open"
            title="No club story yet"
          />
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to discovery"
          onPress={() => router.back()}
          style={styles.backRow}
        >
          <Text style={styles.backText}>
            {'‹  Back to discovery'}
          </Text>
        </Pressable>
      </View>
    </>
  );
}

function TeamStat({
  icon,
  label,
  value,
}: {
  icon: 'map-pin' | 'calendar';
  label: string;
  value?: string | null;
}) {
  return (
    <View style={styles.stat}>
      <Feather
        accessible={false}
        color={theme.colors.secondary}
        name={icon}
        size={17}
      />
      <Text style={styles.statLabel}>{label}</Text>
      <Text numberOfLines={1} style={styles.statValue}>
        {value || 'Not listed'}
      </Text>
    </View>
  );
}

const absoluteFill = {
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
};

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  navBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  navTitle: {
    color: theme.colors.secondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  navTagline: {
    color: theme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  storageNotice: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  hero: {
    backgroundColor: theme.colors.primary,
    height: 244,
    justifyContent: 'flex-end',
    overflow: 'visible',
  },
  heroImage: {
    ...absoluteFill,
    opacity: 0.56,
  },
  heroFallback: {
    ...absoluteFill,
    backgroundColor: theme.colors.primary,
  },
  heroShade: {
    ...absoluteFill,
    backgroundColor: 'rgba(18,55,42,0.38)',
  },
  bannerLoader: {
    ...absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroFavourite: {
    position: 'absolute',
    right: spacing.xl,
    top: spacing.xl,
    zIndex: 1,
  },
  heroContent: {
    gap: spacing.xs,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  heroEyebrow: {
    color: theme.colors.accent,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  heroTeamName: {
    color: theme.colors.textOnPrimary,
    ...typography.largeHeading,
  },
  heroAlternate: {
    color: theme.colors.textOnPrimary,
    ...typography.caption,
  },
  badgeWrap: {
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: radius.large,
    borderWidth: 1,
    bottom: -34,
    height: 76,
    justifyContent: 'center',
    position: 'absolute',
    right: spacing.xl,
    width: 76,
  },
  mainContent: {
    gap: spacing.xl,
    paddingBottom: spacing.giant,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
  },
  sectionHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
    paddingRight: 82,
  },
  eyebrow: {
    color: theme.colors.secondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: theme.colors.textPrimary,
    marginTop: spacing.xs,
    ...typography.sectionHeading,
  },
  sportBadge: {
    alignItems: 'center',
    backgroundColor: theme.colors.accent,
    borderRadius: radius.pill,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  sportBadgeText: {
    color: theme.colors.primary,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  stat: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: radius.large,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
    padding: spacing.md,
  },
  statLabel: {
    color: theme.colors.textSecondary,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  statValue: {
    color: theme.colors.textPrimary,
    ...typography.caption,
    fontWeight: '600',
  },
  stadiumCard: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
  },
  stadiumIcon: {
    alignItems: 'center',
    backgroundColor: theme.colors.accent,
    borderRadius: radius.medium,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  stadiumText: {
    flex: 1,
    gap: spacing.xs,
  },
  stadiumLabel: {
    color: theme.colors.textSecondary,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  stadiumName: {
    color: theme.colors.textPrimary,
    ...typography.body,
    fontWeight: '600',
  },
  about: {
    gap: spacing.sm,
  },
  aboutTitle: {
    color: theme.colors.textPrimary,
    ...typography.sectionHeading,
  },
  aboutText: {
    color: theme.colors.textSecondary,
    ...typography.body,
  },
  backRow: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
  },
  backText: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '700',
    paddingVertical: spacing.sm,
  },
});
