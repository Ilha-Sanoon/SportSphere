import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Screen,
} from './src/components';
import { radius, spacing, theme, typography } from './src/theme';

type FeatherName = ComponentProps<typeof Feather>['name'];

const iconExamples: { iconName: FeatherName; label: string }[] = [
  { iconName: 'home', label: 'Home' },
  { iconName: 'heart', label: 'Favourites' },
  { iconName: 'user', label: 'Profile' },
  { iconName: 'search', label: 'Search' },
  { iconName: 'share-2', label: 'Share' },
  { iconName: 'eye', label: 'Show' },
  { iconName: 'eye-off', label: 'Hide' },
  { iconName: 'check-circle', label: 'Success' },
];

export default function App() {
  const [searchText, setSearchText] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [buttonFeedback, setButtonFeedback] = useState(
    'Tap a button to preview its press feedback.',
  );

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Screen
        contentContainerStyle={styles.screenContent}
        keyboardAvoiding
        scrollable
      >
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.brandIcon}>
              <Feather
                accessible={false}
                color={theme.colors.primary}
                name="activity"
                size={22}
              />
            </View>
            <View>
              <Text style={styles.brandName}>SportSphere</Text>
              <Text style={styles.tagline}>Discover. Follow. Share.</Text>
            </View>
          </View>
          <Text style={styles.headerNote}>A clearer way to find your game.</Text>
          <View style={styles.previewBadge}>
            <Text style={styles.previewBadgeText}>DESIGN SYSTEM PREVIEW</Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.eyebrow}>PHASE 2</Text>
            <Text style={styles.pageTitle}>Your game, in focus.</Text>
            <Text style={styles.intro}>
              A preview of the shared styles and reusable building blocks for
              SportSphere.
            </Text>
          </View>

          <View style={styles.section}>
            <SectionHeading title="Team card" />
            <Card style={styles.teamCard}>
              <View style={styles.teamCardTop}>
                <View style={styles.teamIcon}>
                  <Feather
                    accessible={false}
                    color={theme.colors.primary}
                    name="shield"
                    size={24}
                  />
                </View>
                <View style={styles.teamDetails}>
                  <Text style={styles.teamName}>Northbridge FC</Text>
                  <Text style={styles.secondaryText}>Sample club · preview only</Text>
                </View>
                <Feather
                  accessible={false}
                  color={theme.colors.favourite}
                  name="heart"
                  size={20}
                />
              </View>
              <View style={styles.divider} />
              <View style={styles.teamMeta}>
                <Feather
                  accessible={false}
                  color={theme.colors.secondary}
                  name="map-pin"
                  size={16}
                />
                <Text style={styles.secondaryText}>Sample team information</Text>
              </View>
            </Card>
          </View>

          <View style={styles.section}>
            <SectionHeading title="Buttons" />
            <View style={styles.buttonList}>
              <Button
                iconName="arrow-right"
                label="Primary action"
                onPress={() => setButtonFeedback('Primary button pressed.')}
              />
              <Button
                iconName="share-2"
                label="Secondary action"
                onPress={() => setButtonFeedback('Secondary button pressed.')}
                variant="secondary"
              />
              <Button
                label="Outline action"
                onPress={() => setButtonFeedback('Outline button pressed.')}
                variant="outline"
              />
              <Text style={styles.buttonFeedback}>{buttonFeedback}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <SectionHeading title="Input" />
            <Input
              accessibilityHint="Type in this field to preview the input component"
              label="Find a team"
              leadingIcon="search"
              onChangeText={setSearchText}
              placeholder="Search teams"
              value={searchText}
            />
          </View>

          <View style={styles.section}>
            <SectionHeading title="Feather icons" />
            <Card style={styles.iconCard}>
              {iconExamples.map(({ iconName, label }) => (
                <View key={iconName} style={styles.iconExample}>
                  <Feather
                    accessible={false}
                    color={theme.colors.secondary}
                    name={iconName}
                    size={18}
                  />
                  <Text style={styles.iconLabel}>{label}</Text>
                </View>
              ))}
            </Card>
          </View>

          <View style={styles.section}>
            <SectionHeading title="Loading state" />
            <Card>
              <LoadingState message="Loading preview content..." />
            </Card>
          </View>

          <View style={styles.section}>
            <SectionHeading title="Error state" />
            <Card>
              <ErrorState
                message={`This is a sample error state. Retry tapped ${retryCount} ${
                  retryCount === 1 ? 'time' : 'times'
                }.`}
                onRetry={() => setRetryCount((count) => count + 1)}
                title="Preview error"
              />
            </Card>
          </View>

          <View style={styles.section}>
            <SectionHeading title="Empty state" />
            <Card>
              <EmptyState
                description="When there is nothing to show, a helpful message can go here."
                iconName="search"
                title="No teams to display"
              />
            </Card>
          </View>

          <Text style={styles.footer}>
            UI preview content only · No live sports data
          </Text>
        </View>
      </Screen>
    </SafeAreaProvider>
  );
}

function SectionHeading({ title }: { title: string }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

const styles = StyleSheet.create({
  screenContent: {
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  header: {
    backgroundColor: theme.colors.primary,
    borderBottomLeftRadius: radius.extraLarge,
    borderBottomRightRadius: radius.extraLarge,
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  brandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  brandIcon: {
    alignItems: 'center',
    backgroundColor: theme.colors.accent,
    borderRadius: radius.medium,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  brandName: {
    color: theme.colors.textOnPrimary,
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 26,
  },
  tagline: {
    color: theme.colors.accent,
    ...typography.caption,
    fontWeight: '600',
  },
  headerNote: {
    color: theme.colors.textOnPrimary,
    fontSize: 25,
    fontWeight: '700',
    lineHeight: 32,
    maxWidth: 300,
  },
  previewBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#254B39',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  previewBadgeText: {
    color: theme.colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  content: {
    gap: spacing.xxxl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.huge,
  },
  section: {
    gap: spacing.md,
  },
  eyebrow: {
    color: theme.colors.secondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  pageTitle: {
    color: theme.colors.textPrimary,
    ...typography.screenTitle,
  },
  intro: {
    color: theme.colors.textSecondary,
    ...typography.body,
  },
  sectionTitle: {
    color: theme.colors.textPrimary,
    ...typography.sectionHeading,
  },
  teamCard: {
    gap: spacing.lg,
    padding: spacing.lg,
  },
  teamCardTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  teamIcon: {
    alignItems: 'center',
    backgroundColor: '#EFF4E8',
    borderRadius: radius.medium,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  teamDetails: {
    flex: 1,
    gap: spacing.xs,
  },
  teamName: {
    color: theme.colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 23,
  },
  secondaryText: {
    color: theme.colors.textSecondary,
    ...typography.caption,
  },
  divider: {
    backgroundColor: theme.colors.border,
    height: StyleSheet.hairlineWidth,
  },
  teamMeta: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  buttonList: {
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  buttonFeedback: {
    color: theme.colors.textSecondary,
    ...typography.caption,
  },
  iconCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xl,
  },
  iconExample: {
    alignItems: 'center',
    gap: spacing.xs,
    minWidth: 64,
  },
  iconLabel: {
    color: theme.colors.textSecondary,
    ...typography.caption,
  },
  footer: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
    ...typography.caption,
  },
});
