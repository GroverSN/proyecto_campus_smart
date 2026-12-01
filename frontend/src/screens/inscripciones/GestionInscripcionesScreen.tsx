import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Badge, getStatusTone } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ConfirmModal } from '../../components/ConfirmModal';
import { ScreenContainer } from '../../components/ScreenContainer';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  SuccessBanner,
} from '../../components/StateViews';
import { academicoService } from '../../services/academicoService';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { InscripcionItem } from '../../types/api';
import { extractApiError } from '../../utils/error.util';
import { formatShortDate } from '../../utils/format.util';

const FILTERS = ['pendiente', 'aprobada', 'rechazada', 'cancelada', ''] as const;

export function GestionInscripcionesScreen() {
  const [estadoFiltro, setEstadoFiltro] = useState<string>('pendiente');
  const [items, setItems] = useState<InscripcionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [actionTarget, setActionTarget] = useState<{
    item: InscripcionItem;
    action: 'aprobar' | 'rechazar';
  } | null>(null);
  const [processing, setProcessing] = useState(false);

  const loadList = useCallback(async () => {
    setErrorMsg(null);
    try {
      const res = await academicoService.listInscripcionesAdmin({
        estado: estadoFiltro || undefined,
      });
      setItems(res.items);
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [estadoFiltro]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const confirmAction = async () => {
    if (!actionTarget) return;
    setProcessing(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      if (actionTarget.action === 'aprobar') {
        await academicoService.aprobarInscripcion(
          actionTarget.item.idInscripcion,
        );
        setSuccessMsg('Inscripcion aprobada.');
      } else {
        await academicoService.rechazarInscripcion(
          actionTarget.item.idInscripcion,
        );
        setSuccessMsg('Inscripcion rechazada.');
      }
      setActionTarget(null);
      await loadList();
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <LoadingState message="Cargando solicitudes..." />;
  }

  return (
    <ScreenContainer
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        void loadList();
      }}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {FILTERS.map((f) => {
          const active = estadoFiltro === f;
          return (
            <TouchableOpacity
              key={f || 'all'}
              onPress={() => setEstadoFiltro(f)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {f ? f : 'Todas'}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {errorMsg ? <ErrorBanner message={errorMsg} onRetry={loadList} /> : null}
      {successMsg ? <SuccessBanner message={successMsg} /> : null}

      {items.length === 0 ? (
        <EmptyState
          icon="clipboard-outline"
          title="Sin solicitudes"
          description="No hay solicitudes de inscripcion para el filtro seleccionado."
        />
      ) : (
        items.map((item) => {
          const isPending = item.estado.toLowerCase() === 'pendiente';
          return (
            <Card key={item.idInscripcion}>
              <View style={styles.header}>
                <View style={styles.headerInfo}>
                  <Text style={styles.courseTitle}>
                    {item.curso?.titulo ?? `Curso #${item.idCurso}`}
                  </Text>
                  <Text style={styles.studentName}>
                    {item.usuario
                      ? `${item.usuario.nombres} ${item.usuario.apellidoPaterno} (${item.usuario.correo})`
                      : `Usuario #${item.idUsuario}`}
                  </Text>
                  <Text style={styles.meta}>
                    Solicitada: {formatShortDate(item.fechaSolicitud)}
                  </Text>
                </View>
                <Badge label={item.estado} tone={getStatusTone(item.estado)} />
              </View>

              {isPending ? (
                <View style={styles.actions}>
                  <Button
                    title="Rechazar"
                    variant="outline"
                    compact
                    onPress={() =>
                      setActionTarget({ item, action: 'rechazar' })
                    }
                    style={styles.actionBtn}
                  />
                  <Button
                    title="Aprobar"
                    compact
                    onPress={() =>
                      setActionTarget({ item, action: 'aprobar' })
                    }
                    style={styles.actionBtn}
                  />
                </View>
              ) : null}
            </Card>
          );
        })
      )}

      <ConfirmModal
        visible={Boolean(actionTarget)}
        title={
          actionTarget?.action === 'aprobar'
            ? 'Aprobar inscripcion'
            : 'Rechazar inscripcion'
        }
        message={`¿Confirmas ${actionTarget?.action ?? ''} la solicitud de ${actionTarget?.item.usuario?.nombres ?? 'este estudiante'}?`}
        confirmLabel={
          actionTarget?.action === 'aprobar' ? 'Aprobar' : 'Rechazar'
        }
        destructive={actionTarget?.action === 'rechazar'}
        loading={processing}
        onConfirm={confirmAction}
        onCancel={() => setActionTarget(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  chipsRow: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'capitalize',
  },
  chipTextActive: {
    color: colors.textOnPrimary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  headerInfo: {
    flex: 1,
  },
  courseTitle: {
    ...typography.h3,
  },
  studentName: {
    ...typography.caption,
    color: colors.text,
    marginTop: 2,
  },
  meta: {
    ...typography.caption,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  actionBtn: {
    flex: 1,
  },
});
