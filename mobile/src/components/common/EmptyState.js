import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { Typography, Spacing } from '../../theme';

export default function EmptyState({ icon = 'inbox', title, subtitle }) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <View style={[styles.iconBox, { backgroundColor: colors.primaryGhost }]}>
        <Feather name={icon} size={32} color={colors.primary} />
      </View>
      <Text style={[Typography.styles.cardTitle, { color: colors.text, marginTop: 16 }]}>
        {title}
      </Text>
      {subtitle && (
        <Text
          style={[
            Typography.styles.caption,
            { color: colors.textSecondary, marginTop: 6, textAlign: 'center' },
          ]}
        >
          {subtitle}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.massive,
    paddingHorizontal: Spacing.xxxl,
  },
  iconBox: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
