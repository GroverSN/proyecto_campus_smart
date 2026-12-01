import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components/Button';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AuthStackParamList } from '../../navigation/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <ScreenContainer scroll={false} contentStyle={styles.container}>
      <View style={styles.hero}>
        <View style={styles.logoCircle}>
          <Ionicons name="school" size={46} color={colors.textOnPrimary} />
        </View>
        <Text style={styles.title}>Campus Smart</Text>
        <Text style={styles.subtitle}>
          Tu plataforma academica universitaria para gestionar cursos, modulos,
          materiales PDF e inscripciones desde tu movil.
        </Text>
      </View>

      <View style={styles.features}>
        <FeatureRow
          icon="book-outline"
          text="Catalogo de cursos con estructura modular y skills"
        />
        <FeatureRow
          icon="document-text-outline"
          text="Acceso seguro a guias y materiales PDF de cada leccion"
        />
        <FeatureRow
          icon="shield-checkmark-outline"
          text="Control de inscripciones y roles academicos"
        />
      </View>

      <View style={styles.actions}>
        <Button
          title="Iniciar sesion"
          icon="log-in-outline"
          onPress={() => navigation.navigate('Login')}
        />
        <Button
          title="Crear cuenta universitaria"
          icon="person-add-outline"
          variant="outline"
          onPress={() => navigation.navigate('Register')}
          style={styles.secondaryBtn}
        />
      </View>
    </ScreenContainer>
  );
}

function FeatureRow({
  icon,
  text,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  text: string;
}) {
  return (
    <View style={styles.featureRow}>
      <View style={styles.featureIcon}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
  },
  hero: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 92,
    height: 92,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h1,
    fontSize: 30,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  features: {
    gap: spacing.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  featureText: {
    ...typography.caption,
    color: colors.text,
    flex: 1,
  },
  actions: {
    gap: spacing.md,
  },
  secondaryBtn: {
    marginTop: 0,
  },
});
