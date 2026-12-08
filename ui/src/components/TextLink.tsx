import { Pressable, StyleSheet } from 'react-native';

import { MIN_TOUCH_TARGET } from '../theme';
import { AppText } from './AppText';

type TextLinkProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
};

/** Low-emphasis action for things like "Forgot password?". */
export function TextLink({ title, onPress, disabled = false }: TextLinkProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="link"
      accessibilityLabel={title}
      style={({ pressed }) => [styles.base, pressed && styles.pressed, disabled && styles.disabled]}
      hitSlop={8}
    >
      <AppText variant="bodyStrong" color="infoStrong">
        {title}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  disabled: {
    opacity: 0.5,
  },
});
