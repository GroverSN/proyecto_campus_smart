import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, getStatusTone } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ConfirmModal } from '../../components/ConfirmModal';
import { Input } from '../../components/Input';
import { ScreenContainer } from '../../components/ScreenContainer';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
} from '../../components/StateViews';
import { adminService } from '../../services/adminService';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { RolItem, UsuarioAdminItem } from '../../types/api';
import { extractApiError } from '../../utils/error.util';

export function AdminUsuariosScreen() {
  const [usuarios, setUsuarios] = useState<UsuarioAdminItem[]>([]);
  const [roles, setRoles] = useState<RolItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [roleModalUser, setRoleModalUser] = useState<UsuarioAdminItem | null>(
    null,
  );
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [savingRoles, setSavingRoles] = useState(false);

  const [statusTarget, setStatusTarget] = useState<{
    user: UsuarioAdminItem;
    nextEstado: string;
  } | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);

  const loadData = useCallback(async (q?: string) => {
    setErrorMsg(null);
    try {
      const [usersRes, rolesRes] = await Promise.all([
        adminService.listUsuarios({ q: q?.trim() || undefined }),
        adminService.listRoles().catch(() => []),
      ]);
      setUsuarios(usersRes.items);
      if (rolesRes.length > 0) setRoles(rolesRes);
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

  const openRoleModal = (u: UsuarioAdminItem) => {
    setRoleModalUser(u);
    setSelectedRoleIds(u.roles.map((r) => r.idRol));
  };

  const toggleRole = (idRol: number) => {
    setSelectedRoleIds((prev) =>
      prev.includes(idRol)
        ? prev.filter((id) => id !== idRol)
        : [...prev, idRol],
    );
  };

  const saveRoles = async () => {
    if (!roleModalUser || selectedRoleIds.length === 0) return;
    setSavingRoles(true);
    setErrorMsg(null);
    try {
      await adminService.assignUsuarioRoles(
        roleModalUser.idUsuario,
        selectedRoleIds,
      );
      setRoleModalUser(null);
      await loadData(search);
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setSavingRoles(false);
    }
  };

  const confirmStatusChange = async () => {
    if (!statusTarget) return;
    setSavingStatus(true);
    setErrorMsg(null);
    try {
      await adminService.updateUsuarioEstado(
        statusTarget.user.idUsuario,
        statusTarget.nextEstado,
      );
      setStatusTarget(null);
      await loadData(search);
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setSavingStatus(false);
    }
  };

  if (loading) {
    return <LoadingState message="Cargando usuarios..." />;
  }

  return (
    <ScreenContainer scroll={false}>
      <View style={styles.searchRow}>
        <View style={styles.searchInput}>
          <Input
            label="Buscar usuario"
            placeholder="Nombre, correo, usuario o CI"
            leftIcon="search-outline"
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={() => loadData(search)}
          />
        </View>
        <Button
          title="Buscar"
          compact
          onPress={() => loadData(search)}
          style={styles.searchBtn}
        />
      </View>

      {errorMsg ? (
        <ErrorBanner message={errorMsg} onRetry={() => loadData(search)} />
      ) : null}

      <FlatList
        data={usuarios}
        keyExtractor={(item) => String(item.idUsuario)}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          void loadData(search);
        }}
        ListEmptyComponent={
          <EmptyState
            icon="people-outline"
            title="Sin usuarios"
            description="No se encontraron usuarios con ese criterio."
          />
        }
        renderItem={({ item }) => {
          const isActive = item.estado.toLowerCase() === 'activo';
          return (
            <Card>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleBox}>
                  <Text style={styles.userName}>
                    {item.nombres} {item.apellidoPaterno}
                  </Text>
                  <Text style={styles.userMeta}>{item.correo}</Text>
                  <Text style={styles.userMeta}>
                    @{item.usuario} · CI {item.ci}
                  </Text>
                </View>
                <Badge label={item.estado} tone={getStatusTone(item.estado)} />
              </View>

              <View style={styles.rolesRow}>
                {item.roles.map((r) => (
                  <Badge key={r.idRol} label={r.nombre} tone="primary" />
                ))}
              </View>

              <View style={styles.actionsRow}>
                <Button
                  title="Roles"
                  icon="shield-checkmark-outline"
                  variant="secondary"
                  compact
                  onPress={() => openRoleModal(item)}
                  style={styles.actionBtn}
                />
                <Button
                  title={isActive ? 'Suspender' : 'Activar'}
                  icon={isActive ? 'ban-outline' : 'checkmark-circle-outline'}
                  variant={isActive ? 'outline' : 'primary'}
                  compact
                  onPress={() =>
                    setStatusTarget({
                      user: item,
                      nextEstado: isActive ? 'suspendido' : 'activo',
                    })
                  }
                  style={styles.actionBtn}
                />
              </View>
            </Card>
          );
        }}
      />

      <Modal
        visible={Boolean(roleModalUser)}
        transparent
        animationType="slide"
        onRequestClose={() => setRoleModalUser(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Asignar roles a {roleModalUser?.nombres}
            </Text>
            {roles.map((rol) => {
              const selected = selectedRoleIds.includes(rol.idRol);
              return (
                <TouchableOpacity
                  key={rol.idRol}
                  onPress={() => toggleRole(rol.idRol)}
                  style={[styles.roleOption, selected && styles.roleSelected]}
                >
                  <Ionicons
                    name={selected ? 'checkbox' : 'square-outline'}
                    size={22}
                    color={selected ? colors.primary : colors.textMuted}
                  />
                  <View style={styles.roleOptionText}>
                    <Text style={styles.roleOptionTitle}>{rol.nombre}</Text>
                    {rol.descripcion ? (
                      <Text style={styles.roleOptionDesc}>
                        {rol.descripcion}
                      </Text>
                    ) : null}
                  </View>
                </TouchableOpacity>
              );
            })}
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="outline"
                compact
                onPress={() => setRoleModalUser(null)}
              />
              <Button
                title="Guardar roles"
                compact
                loading={savingRoles}
                disabled={selectedRoleIds.length === 0}
                onPress={saveRoles}
              />
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmModal
        visible={Boolean(statusTarget)}
        title="Cambiar estado de usuario"
        message={`¿Seguro que deseas cambiar el estado de ${statusTarget?.user.nombres ?? ''} a "${statusTarget?.nextEstado ?? ''}"?`}
        confirmLabel="Confirmar"
        destructive={statusTarget?.nextEstado !== 'activo'}
        loading={savingStatus}
        onConfirm={confirmStatusChange}
        onCancel={() => setStatusTarget(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  searchInput: {
    flex: 1,
  },
  searchBtn: {
    marginBottom: spacing.md + 2,
    height: 48,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  cardTitleBox: {
    flex: 1,
  },
  userName: {
    ...typography.h3,
  },
  userMeta: {
    ...typography.caption,
  },
  rolesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionBtn: {
    flex: 1,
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
    gap: spacing.sm,
  },
  modalTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  roleSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  roleOptionText: {
    flex: 1,
  },
  roleOptionTitle: {
    ...typography.bodyMedium,
  },
  roleOptionDesc: {
    ...typography.caption,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
