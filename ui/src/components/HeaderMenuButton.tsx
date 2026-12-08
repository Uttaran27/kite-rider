import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SymbolView } from 'expo-symbols';

import { useAuth } from '../features/auth/AuthContext';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors, MIN_TOUCH_TARGET, radius, spacing } from '../theme';
import { AppText } from './AppText';

type MenuNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function HeaderMenuButton() {
  const [open, setOpen] = useState(false);
  const { signOut } = useAuth();
  const navigation = useNavigation<MenuNavigation>();

  function close() {
    setOpen(false);
  }

  function openSettings() {
    close();
    navigation.navigate('Settings');
  }

  function handleLogout() {
    close();
    void signOut();
  }

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Open menu"
        hitSlop={8}
        style={({ pressed }) => [styles.gearButton, pressed && styles.pressed]}
      >
        <SymbolView
          name={{ ios: 'gearshape', android: 'settings', web: 'settings' }}
          tintColor={colors.textPrimary}
          size={22}
        />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Close menu">
          <Pressable style={styles.menu} onPress={(event) => event.stopPropagation()}>
            <AppText variant="caption" color="textMuted" style={styles.menuTitle}>
              Menu
            </AppText>

            <Pressable
              style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
              onPress={openSettings}
              accessibilityRole="button"
              accessibilityLabel="Settings"
            >
              <SymbolView
                name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }}
                tintColor={colors.textPrimary}
                size={20}
              />
              <AppText variant="bodyStrong">Settings</AppText>
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
              onPress={handleLogout}
              accessibilityRole="button"
              accessibilityLabel="Log out"
            >
              <SymbolView
                name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' }}
                tintColor={colors.danger}
                size={20}
              />
              <AppText variant="bodyStrong" color="dangerStrong">
                Log out
              </AppText>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  gearButton: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  pressed: {
    opacity: 0.6,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.35)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 56,
    paddingRight: spacing.lg,
  },
  menu: {
    width: 220,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  menuTitle: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  menuItem: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  menuItemPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.divider,
    marginVertical: spacing.xs,
  },
});
