import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Badge, getStatusTone } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ConfirmModal } from '../../components/ConfirmModal';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useAuth } from '../../context/AuthContext';
import { PerfilStackParamList } from '../../navigation/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Props = NativeStackScreenProps<PerfilStackParamList, 'PerfilHome'>;

export function PerfilScreen({ navigation }: Props) {
  const { user, logout, refreshProfile, hasPermission } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshProfile();
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
      setLogoutModal(false);
    }
  };

  if (!user) return null;

  const fullName = [user.nombres, user.apellidoPaterno, user.apellidoMaterno]
    .filter(Boolean)
    .join(' ');

  const canManageUsers = hasPermission('USUARIO_GESTIONAR');
  const canManageRoles =
    hasPermission('ROL_GESTIONAR') || hasPermission('PERMISO_GESTIONAR');
  const canManageSkills = hasPermission('SKILL_GESTIONAR');
  const canManageEnrollments =
    hasPermission('INSCRIPCION_GESTIONAR') || hasPermission('CURSOS_GESTION');

  return (
    <ScreenContainer refreshing={refreshing} onRefresh={onRefresh}>
      <Card style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={34} color={colors.textOnPrimary} />
        </View>
        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.email}>{user.correo}</Text>
        <View style={styles.badgesRow}>
          <Badge label={user.estado} tone={getStatusTone(user.estado)} />
          {user.roles.map((r) => (
            <Badge key={r} label={r} tone="primary" />
          ))}
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Datos academicos</Text>
        <InfoRow label="Usuario" value={user.usuario} />
        <InfoRow label="CI" value={user.ci} />
        <InfoRow label="Telefono" value={user.telefono ?? 'No registrado'} />
        <InfoRow
          label="Fecha de nacimiento"
          value={user.fechaNac ?? 'No registrada'}
        />
        <Button
          title="Editar perfil"
          icon="create-outline"
          variant="outline"
          compact
          onPress={() => navigation.navigate('EditPerfil')}
          style={styles.editBtn}
        />
      </Card>

      {(canManageUsers || canManageRoles || canManageSkills || canManageEnrollments) ? (
        <Card>
          <Text style={styles.sectionTitle}>Panel administrativo</Text>
          <View style={styles.adminButtons}>
            {canManageUsers ? (
              <Button
                title="Gestionar usuarios"
                icon="people-outline"
                variant="secondary"
                onPress={() => navigation.navigate('AdminUsuarios')}
              />
            ) : null}
            {canManageRoles ? (
              <Button
                title="Roles y permisos"
                icon="shield-outline"
                variant="secondary"
                onPress={() => navigation.navigate('AdminRolesPermisos')}
              />
            ) : null}
            {canManageEnrollments ? (
              <Button
                title="Solicitudes de inscripcion"
                icon="checkmark-done-outline"
                variant="secondary"
                onPress={() => navigation.navigate('GestionInscripciones')}
              />
            ) : null}
            {canManageSkills ? (
              <Button
                title="Catalogo de skills"
                icon="sparkles-outline"
                variant="secondary"
                onPress={() => navigation.navigate('SkillsManager')}
              />
            ) : null}
          </View>
        </Card>
      ) : null}

      <Button
        title="Cerrar sesion"
        icon="log-out-outline"
        variant="danger"
        onPress={() => setLogoutModal(true)}
      />

      <ConfirmModal
        visible={logoutModal}
        title="Cerrar sesion"
        message="¿Seguro que deseas cerrar tu sesion actual en Campus Smart?"
        confirmLabel="Cerrar sesion"
        destructive
        loading={loggingOut}
        onConfirm={handleLogout}
        onCancel={() => setLogoutModal(false)}
      />
    </ScreenContainer>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  name: {
    ...typography.h2,
    textAlign: 'center',
  },
  email: {
    ...typography.caption,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
  },
  infoLabel: {
    ...typography.caption,
  },
  infoValue: {
    ...typography.bodyMedium,
    fontSize: 14,
  },
  editBtn: {
    marginTop: spacing.md,
  },
  adminButtons: {
    gap: spacing.sm,
  },
});
