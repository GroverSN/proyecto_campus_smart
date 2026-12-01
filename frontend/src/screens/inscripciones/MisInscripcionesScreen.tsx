import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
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
import { useAuth } from '../../context/AuthContext';
import { academicoService } from '../../services/academicoService';
import { spacing, typography } from '../../theme/tokens';
import { InscripcionItem } from '../../types/api';
import { extractApiError } from '../../utils/error.util';
import { formatShortDate } from '../../utils/format.util';

export function MisInscripcionesScreen({ navigation }: { navigation: any }) {
  const { hasPermission } = useAuth();
  const canManageQueue =
    hasPermission('INSCRIPCION_GESTIONAR') || hasPermission('CURSOS_GESTION');

  const [inscripciones, setInscripciones] = useState<InscripcionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<InscripcionItem | null>(
    null,
  );
  const [canceling, setCanceling] = useState(false);

  const loadMine = useCallback(async () => {
    setErrorMsg(null);
    try {
      const data = await academicoService.misInscripciones();
      setInscripciones(data);
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadMine();
    }, [loadMine]),
  );

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCanceling(true);
    setErrorMsg(null);
    try {
      await academicoService.cancelarInscripcion(cancelTarget.idInscripcion);
      setCancelTarget(null);
      setSuccessMsg('Inscripcion cancelada.');
      await loadMine();
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setCanceling(false);
    }
  };

  if (loading) {
    return <LoadingState message="Cargando tus inscripciones..." />;
  }

  return (
    <ScreenContainer
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        void loadMine();
      }}
    >
      {canManageQueue ? (
        <Button
          title="Gestionar solicitudes de estudiantes"
          icon="clipboard-outline"
          variant="secondary"
          onPress={() => navigation.navigate('GestionInscripciones')}
          style={styles.manageBtn}
        />
      ) : null}

      {errorMsg ? <ErrorBanner message={errorMsg} onRetry={loadMine} /> : null}
      {successMsg ? <SuccessBanner message={successMsg} /> : null}

      {inscripciones.length === 0 ? (
        <EmptyState
          icon="school-outline"
          title="Aun no tienes inscripciones"
          description="Explora el catalogo de cursos y solicita inscripcion en el que te interese."
        />
      ) : (
        inscripciones.map((item) => {
          const estadoLower = item.estado.toLowerCase();
          const canCancel =
            estadoLower === 'pendiente' || estadoLower === 'aprobada';
          return (
            <Card key={item.idInscripcion}>
              <View style={styles.header}>
                <Text style={styles.courseTitle}>
                  {item.curso?.titulo ?? `Curso #${item.idCurso}`}
                </Text>
                <Badge label={item.estado} tone={getStatusTone(item.estado)} />
              </View>
              <Text style={styles.meta}>
                Solicitada: {formatShortDate(item.fechaSolicitud)}
              </Text>
              {item.fechaAprobacion ? (
                <Text style={styles.meta}>
                  Aprobada: {formatShortDate(item.fechaAprobacion)}
                </Text>
              ) : null}

              {canCancel ? (
                <Button
                  title="Cancelar inscripcion"
                  variant="outline"
                  compact
                  onPress={() => setCancelTarget(item)}
                  style={styles.cancelBtn}
                />
              ) : null}
            </Card>
          );
        })
      )}

      <ConfirmModal
        visible={Boolean(cancelTarget)}
        title="Cancelar inscripcion"
        message={`¿Deseas cancelar tu inscripcion en "${cancelTarget?.curso?.titulo ?? ''}"?`}
        confirmLabel="Si, cancelar"
        destructive
        loading={canceling}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  manageBtn: {
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  courseTitle: {
    ...typography.h3,
    flex: 1,
  },
  meta: {
    ...typography.caption,
  },
  cancelBtn: {
    marginTop: spacing.md,
  },
});
