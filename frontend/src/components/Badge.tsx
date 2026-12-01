import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';

type BadgeTone = 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'primary';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  style?: ViewStyle;
}

const TONE_STYLES: Record<BadgeTone, { bg: string; fg: string }> = {
  success: { bg: colors.successSoft, fg: colors.success },
  warning: { bg: colors.warningSoft, fg: colors.warning },
  error: { bg: colors.errorSoft, fg: colors.error },
  info: { bg: colors.infoSoft, fg: colors.info },
  primary: { bg: colors.primarySoft, fg: colors.primary },
  neutral: { bg: colors.surfaceMuted, fg: colors.textSecondary },
};

export function getStatusTone(estado: string): BadgeTone {
  const normalized = (estado ?? '').trim().toLowerCase();
  if (['activo', 'publicado', 'aprobada'].includes(normalized)) return 'success';
  if (['pendiente', 'borrador'].includes(normalized)) return 'warning';
  if (['rechazada', 'suspendido', 'bloqueado', 'inactivo'].includes(normalized))
    return 'error';
  if (['archivado', 'cancelada'].includes(normalized)) return 'neutral';
  return 'info';
}

export function Badge({ label, tone = 'neutral', style }: BadgeProps) {
  const palette = TONE_STYLES[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }, style]}>
      <Text style={[styles.text, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});
