import { Pressable, StyleSheet, View } from 'react-native';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors } from '../theme';
import { AppText } from './AppText';

type HeaderNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>;

type HeaderBrandTitleProps = {
  screenName: string;
};

export function HeaderBrandTitle({ screenName }: HeaderBrandTitleProps) {
  const navigation = useNavigation<HeaderNavigation>();

  function goHome() {
    navigation.navigate('MainTabs', { screen: 'Home' });
  }

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={goHome}
        accessibilityRole="link"
        accessibilityLabel="Kite Rider home"
        style={({ pressed }) => [pressed && styles.pressed]}
        hitSlop={8}
      >
        <AppText variant="heading" style={styles.brand}>
          Kite Rider
        </AppText>
      </Pressable>
      <AppText variant="caption" color="textMuted" numberOfLines={1}>
        {screenName}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    justifyContent: 'center',
  },
  brand: {
    fontWeight: '700',
    color: colors.textPrimary,
  },
  pressed: {
    opacity: 0.6,
  },
});
