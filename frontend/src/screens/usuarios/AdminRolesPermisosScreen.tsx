import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, getStatusTone } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { ScreenContainer } from '../../components/ScreenContainer';
import {
  ErrorBanner,
  LoadingState,
  SuccessBanner,
} from '../../components/StateViews';
import { adminService } from '../../services/adminService';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { PermisoItem, RolItem } from '../../types/api';
import { extractApiError } from '../../utils/error.util';

export function AdminRolesPermisosScreen() {
  const [roles, setRoles] = useState<RolItem[]>([]);
  const [permisos, setPermisos] = useState<PermisoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [creatingRole, setCreatingRole] = useState(false);

  const [editingRole, setEditingRole] = useState<RolItem | null>(null);
  const [selectedPermIds, setSelectedPermIds] = useState<number[]>([]);
  const [savingPerms, setSavingPerms] = useState(false);

  const loadData = useCallback(async () => {
    setErrorMsg(null);
    try {
      const [r, p] = await Promise.all([
        adminService.listRoles().catch(() => []),
        adminService.listPermisos().catch(() => []),
      ]);
      setRoles(r);
      setPermisos(p);
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateRole = async () => {
    if (newRoleName.trim().length < 2) {
      setErrorMsg('El nombre del rol debe tener al menos 2 caracteres.');
      return;
    }
    setCreatingRole(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await adminService.createRol({
        nombre: newRoleName.trim(),
        descripcion: newRoleDesc.trim() || undefined,
      });
      setNewRoleName('');
      setNewRoleDesc('');
      setSuccessMsg('Rol creado correctamente.');
      await loadData();
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setCreatingRole(false);
    }
  };

  const openPermsModal = (rol: RolItem) => {
    setEditingRole(rol);
    setSelectedPermIds(rol.permisos.map((p) => p.idPermiso));
  };

  const togglePerm = (idPermiso: number) => {
    setSelectedPermIds((prev) =>
      prev.includes(idPermiso)
        ? prev.filter((id) => id !== idPermiso)
        : [...prev, idPermiso],
    );
  };

  const savePerms = async () => {
    if (!editingRole) return;
    setSavingPerms(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await adminService.assignRolPermisos(editingRole.idRol, selectedPermIds);
      setEditingRole(null);
      setSuccessMsg('Permisos del rol actualizados.');
      await loadData();
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setSavingPerms(false);
    }
  };

  if (loading) {
    return <LoadingState message="Cargando roles y permisos..." />;
  }

  return (
    <ScreenContainer
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        void loadData();
      }}
    >
      {errorMsg ? <ErrorBanner message={errorMsg} onRetry={loadData} /> : null}
      {successMsg ? <SuccessBanner message={successMsg} /> : null}

      <Card>
        <Text style={styles.sectionTitle}>Crear nuevo rol</Text>
        <Input
          label="Nombre del rol *"
          placeholder="Ej. Coordinador_Academico"
          value={newRoleName}
          onChangeText={setNewRoleName}
        />
        <Input
          label="Descripcion"
          placeholder="Responsabilidades del rol"
          value={newRoleDesc}
          onChangeText={setNewRoleDesc}
        />
        <Button
          title="Crear rol"
          icon="add-circle-outline"
          loading={creatingRole}
          onPress={handleCreateRole}
        />
      </Card>

      <Text style={styles.listHeader}>Roles del sistema ({roles.length})</Text>

      {roles.map((rol) => (
        <Card key={rol.idRol}>
          <View style={styles.roleHeader}>
            <Text style={styles.roleTitle}>{rol.nombre}</Text>
            <Badge label={rol.estado} tone={getStatusTone(rol.estado)} />
          </View>
          {rol.descripcion ? (
            <Text style={styles.roleDesc}>{rol.descripcion}</Text>
          ) : null}
          <View style={styles.permsWrap}>
            {rol.permisos.length === 0 ? (
              <Text style={styles.noPerms}>Sin permisos asignados</Text>
            ) : (
              rol.permisos.map((p) => (
                <Badge key={p.idPermiso} label={p.codigo} tone="info" />
              ))
            )}
          </View>
          {permisos.length > 0 ? (
            <Button
              title="Asignar permisos"
              icon="key-outline"
              variant="secondary"
              compact
              onPress={() => openPermsModal(rol)}
            />
          ) : null}
        </Card>
      ))}

      <Modal
        visible={Boolean(editingRole)}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingRole(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.sectionTitle}>
              Permisos de {editingRole?.nombre}
            </Text>
            <ScrollView style={styles.modalList}>
              {permisos.map((perm) => {
                const selected = selectedPermIds.includes(perm.idPermiso);
                return (
                  <TouchableOpacity
                    key={perm.idPermiso}
                    onPress={() => togglePerm(perm.idPermiso)}
                    style={[styles.permItem, selected && styles.permSelected]}
                  >
                    <Ionicons
                      name={selected ? 'checkbox' : 'square-outline'}
                      size={20}
                      color={selected ? colors.primary : colors.textMuted}
                    />
                    <View style={styles.permInfo}>
                      <Text style={styles.permCode}>{perm.codigo}</Text>
                      {perm.descripcion ? (
                        <Text style={styles.permDesc}>{perm.descripcion}</Text>
                      ) : null}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="outline"
                compact
                onPress={() => setEditingRole(null)}
              />
              <Button
                title="Guardar"
                compact
                loading={savingPerms}
                onPress={savePerms}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  listHeader: {
    ...typography.h3,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  roleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  roleTitle: {
    ...typography.h3,
  },
  roleDesc: {
    ...typography.caption,
    marginBottom: spacing.sm,
  },
  permsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  noPerms: {
    ...typography.caption,
    fontStyle: 'italic',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    maxHeight: '80%',
  },
  modalList: {
    marginBottom: spacing.md,
  },
  permItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm + 2,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xs,
    gap: spacing.sm,
  },
  permSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  permInfo: {
    flex: 1,
  },
  permCode: {
    ...typography.label,
  },
  permDesc: {
    ...typography.caption,
    fontSize: 12,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
});
