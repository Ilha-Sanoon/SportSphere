import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Card, EmptyState, ErrorState, LoadingState, Screen } from '../../../components';
import { useAppDispatch, useAppSelector } from '../../auth/store/hooks';
import { useGetSoccerLeaguesQuery } from '../services/sportsApi';
import { selectLeague } from '../store/discoverySlice';
import type { SoccerLeague } from '../types';
import { radius, spacing, typography } from '../../../theme';
import type { ThemeColors } from '../../../theme/colors';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useThemeStyles } from '../../../theme/useThemeStyles';

export function LeaguesScreen() {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const dispatch = useAppDispatch();
  const selectedLeague = useAppSelector(
    (state) => state.discovery.selectedLeague,
  );
  const { data, isError, isFetching, isLoading, refetch } =
    useGetSoccerLeaguesQuery();
  const leagues = data?.leagues ?? [];

  function chooseLeague(leagueName: string) {
    dispatch(selectLeague(leagueName));
    router.navigate('/(app)/(tabs)');
  }

  return (
    <Screen
      contentContainerStyle={styles.screenContent}
      horizontalPadding={0}
      keyboardAvoiding={false}
    >
      <FlatList
        contentContainerStyle={styles.listContent}
        data={leagues}
        keyExtractor={(league) => league.idLeague}
        ListEmptyComponent={
          isLoading ? (
            <LoadingState message="Loading football leagues..." />
          ) : isError ? (
            <ErrorState
              message="Football leagues couldn't be loaded. Check your connection and retry."
              onRetry={() => {
                void refetch();
              }}
            />
          ) : (
            <EmptyState
              description="There are no football leagues available right now."
              iconName="award"
              title="No leagues found"
            />
          )
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.eyebrow}>EXPLORE FOOTBALL</Text>
            <Text style={styles.title}>Leagues</Text>
            <Text style={styles.description}>
              Pick a competition to discover its clubs.
            </Text>
          </View>
        }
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
        renderItem={({ item }) => (
          <LeagueCard
            isSelected={item.strLeague === selectedLeague}
            league={item}
            onPress={() => chooseLeague(item.strLeague)}
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </Screen>
  );
}

function LeagueCard({
  league,
  isSelected,
  onPress,
}: {
  league: SoccerLeague;
  isSelected: boolean;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  return (
    <Card
      accessibilityLabel={`Discover teams in ${league.strLeague}`}
      onPress={onPress}
      style={styles.leagueCard}
    >
      <View style={styles.leagueIcon}>
        <Feather
          accessible={false}
          color={theme.colors.primary}
          name="award"
          size={20}
        />
      </View>
      <View style={styles.leagueDetails}>
        <Text numberOfLines={1} style={styles.leagueName}>
          {league.strLeague}
        </Text>
        <Text style={styles.leagueMeta}>
          {league.strLeagueAlternate || 'Football competition'}
        </Text>
      </View>
      {isSelected ? (
        <View style={styles.selectedBadge}>
          <Text style={styles.selectedText}>SELECTED</Text>
        </View>
      ) : (
        <Feather
          accessible={false}
          color={theme.colors.secondary}
          name="chevron-right"
          size={19}
        />
      )}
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
    leagueCard: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: spacing.md,
      marginBottom: spacing.md,
      padding: spacing.md,
    },
    leagueIcon: {
      alignItems: 'center',
      backgroundColor: colors.accent,
      borderRadius: radius.medium,
      height: 46,
      justifyContent: 'center',
      width: 46,
    },
    leagueDetails: {
      flex: 1,
      gap: spacing.xs,
    },
    leagueName: {
      color: colors.textPrimary,
      ...typography.sectionHeading,
      fontSize: 15,
    },
    leagueMeta: {
      color: colors.textSecondary,
      ...typography.caption,
    },
    selectedBadge: {
      backgroundColor: colors.accent,
      borderRadius: radius.pill,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
    },
    selectedText: {
      color: colors.primary,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 0.4,
    },
  });
}
