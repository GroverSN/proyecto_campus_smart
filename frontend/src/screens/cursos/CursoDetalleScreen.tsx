import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, getStatusTone } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ConfirmModal } from '../../components/ConfirmModal';
import { ScreenContainer } from '../../components/ScreenContainer';
import {
  ErrorBanner,
  LoadingState,
  SuccessBanner,
} from '../../components/StateViews';
import { CursosStackParamList } from '../../navigation/types';
import { academicoService } from '../../services/academicoService';
import { colors, spacing, typography } from '../../theme/tokens';
import { CursoItem } from '../../types/api';
import { extractApiError } from '../../utils/error.util';

type Props = NativeStackScreenProps<CursosStackParamList, 'CursoDetalle'>;

export function CursoDetalleScreen({ navigation, route }: Props) {
  const { idCurso } = route.params;
  const [curso, setCurso] = useState<CursoItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submittingEnroll, setSubmittingEnroll] = useState(false);
  const [cancelModal, setCancelModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadCurso = useCallback(async () => {
    setErrorMsg(null);
    try {
      const data = await academicoService.getCurso(idCurso);
      setCurso(data);
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [idCurso]);

  useFocusEffect(
    useCallback(() => {
      void loadCurso();
    }, [loadCurso]),
  );

  const handleEnroll = async () => {
    setSubmittingEnroll(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await academicoService.solicitarInscripcion(idCurso);
      setSuccessMsg('Solicitud de inscripcion enviada. Queda pendiente de aprobacion.');
      await loadCurso();
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setSubmittingEnroll(false);
    }
  };

  const handleCancelEnrollment = async () => {
    if (!curso?.miInscripcion) return;
    setSubmittingEnroll(true);
    setErrorMsg(null);
    try {
      await academicoService.cancelarInscripcion(
        curso.miInscripcion.idInscripcion,
      );
      setCancelModal(false);
      setSuccessMsg('Inscripcion cancelada.');
      await loadCurso();
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setSubmittingEnroll(false);
    }
  };

  if (loading) {
    return <LoadingState message="Cargando detalle del curso..." />;
  }

  if (!curso) {
    return (
      <ScreenContainer>
        <ErrorBanner
          message={errorMsg ?? 'Curso no encontrado.'}
          onRetry={loadCurso}
        />
      </ScreenContainer>
    );
  }

  const enrollState = curso.miInscripcion?.estado.toLowerCase();
  const canRequestEnrollment =
    !curso.puedeAdministrar &&
    curso.estado.toLowerCase() === 'publicado' &&
    (!enrollState || enrollState === 'rechazada' || enrollState === 'cancelada');

  return (
    <ScreenContainer
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        void loadCurso();
      }}
    >
      {errorMsg ? <ErrorBanner message={errorMsg} /> : null}
      {successMsg ? <SuccessBanner message={successMsg} /> : null}

      <Card>
        <View style={styles.badges}>
          <Badge label={curso.estado} tone={getStatusTone(curso.estado)} />
          {curso.semestreRecomendado ? (
            <Badge
              label={`Semestre ${curso.semestreRecomendado}`}
              tone="primary"
            />
          ) : null}
          {curso.miInscripcion ? (
            <Badge
              label={`Inscripcion: ${curso.miInscripcion.estado}`}
              tone={getStatusTone(curso.miInscripcion.estado)}
            />
          ) : null}
        </View>
        <Text style={styles.title}>{curso.titulo}</Text>
        {curso.descripcion ? (
          <Text style={styles.desc}>{curso.descripcion}</Text>
        ) : null}
      </Card>

      {curso.objetivo ? (
        <Card>
          <Text style={styles.sectionTitle}>Objetivo academico</Text>
          <Text style={styles.bodyText}>{curso.objetivo}</Text>
        </Card>
      ) : null}

      <Card>
        <Text style={styles.sectionTitle}>Skills y prerrequisitos</Text>
        <Text style={styles.subLabel}>Prerrequisitos:</Text>
        <View style={styles.skillsWrap}>
          {curso.skillsPrerequisito.length === 0 ? (
            <Text style={styles.mutedText}>Sin prerrequisitos definidos</Text>
          ) : (
            curso.skillsPrerequisito.map((s) => (
              <Badge key={s.idSkill} label={s.nombre} tone="warning" />
            ))
          )}
        </View>

        <Text style={[styles.subLabel, { marginTop: spacing.md }]}>
          Skills que desarrolla:
        </Text>
        <View style={styles.skillsWrap}>
          {(curso.skillsGenera ?? []).length === 0 ? (
            <Text style={styles.mutedText}>Ninguna skill asignada aun</Text>
          ) : (
            curso.skillsGenera?.map((sg) => (
              <Badge
                key={`${sg.idSkill}-${sg.idLeccion}`}
                label={sg.nombre}
                tone="success"
              />
            ))
          )}
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Acceso y contenido</Text>
        <View style={styles.accessInfo}>
          <Ionicons
            name={
              curso.tieneAccesoContenido
                ? 'lock-open-outline'
                : 'lock-closed-outline'
            }
            size={20}
            color={
              curso.tieneAccesoContenido ? colors.success : colors.warning
            }
          />
          <Text style={styles.accessText}>
            {curso.tieneAccesoContenido
              ? 'Tienes acceso habilitado a las lecciones y archivos PDF.'
              : 'El contenido completo esta restringido hasta contar con una inscripcion aprobada.'}
          </Text>
        </View>

        <View style={styles.actionStack}>
          <Button
            title="Ver modulos y lecciones"
            icon="layers-outline"
            onPress={() =>
              navigation.navigate('CursoEstructura', {
                idCurso: curso.idCurso,
              })
            }
          />

          {canRequestEnrollment ? (
            <Button
              title="Solicitar inscripcion"
              icon="paper-plane-outline"
              variant="secondary"
              loading={submittingEnroll}
              onPress={handleEnroll}
            />
          ) : null}

          {enrollState === 'pendiente' || enrollState === 'aprobada' ? (
            <Button
              title="Cancelar inscripcion"
              icon="close-circle-outline"
              variant="outline"
              onPress={() => setCancelModal(true)}
            />
          ) : null}

          {curso.puedeAdministrar ? (
            <Button
              title="Editar curso y estado"
              icon="create-outline"
              variant="outline"
              onPress={() =>
                navigation.navigate('CursoForm', { idCurso: curso.idCurso })
              }
            />
          ) : null}
        </View>
      </Card>

      <ConfirmModal
        visible={cancelModal}
        title="Cancelar inscripcion"
        message="¿Deseas cancelar tu inscripcion en este curso? Perderas el acceso al contenido restringido."
        confirmLabel="Si, cancelar"
        destructive
        loading={submittingEnroll}
        onConfirm={handleCancelEnrollment}
        onCancel={() => setCancelModal(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.h2,
    marginBottom: spacing.sm,
  },
  desc: {
    ...typography.body,
    color: colors.textSecondary,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.sm,
  },
  bodyText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  subLabel: {
    ...typography.label,
    marginBottom: spacing.xs,
  },
  skillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  mutedText: {
    ...typography.caption,
    fontStyle: 'italic',
  },
  accessInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  accessText: {
    ...typography.caption,
    flex: 1,
  },
  actionStack: {
    gap: spacing.sm,
  },
});
