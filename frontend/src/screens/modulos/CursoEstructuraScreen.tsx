import React, { useCallback, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ConfirmModal } from '../../components/ConfirmModal';
import { Input } from '../../components/Input';
import { ScreenContainer } from '../../components/ScreenContainer';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
  SuccessBanner,
} from '../../components/StateViews';
import { CursosStackParamList } from '../../navigation/types';
import { academicoService } from '../../services/academicoService';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { CursoEstructuraResponse } from '../../types/api';
import { extractApiError } from '../../utils/error.util';

type Props = NativeStackScreenProps<CursosStackParamList, 'CursoEstructura'>;

export function CursoEstructuraScreen({ navigation, route }: Props) {
  const { idCurso } = route.params;
  const [estructura, setEstructura] = useState<CursoEstructuraResponse | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [modModalVisible, setModModalVisible] = useState(false);
  const [modTitulo, setModTitulo] = useState('');
  const [modDesc, setModDesc] = useState('');
  const [savingMod, setSavingMod] = useState(false);

  const [lessonModalModuloId, setLessonModalModuloId] = useState<number | null>(
    null,
  );
  const [lecTitulo, setLecTitulo] = useState('');
  const [lecDesc, setLecDesc] = useState('');
  const [lecIntro, setLecIntro] = useState('');
  const [savingLec, setSavingLec] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'modulo' | 'leccion';
    id: number;
    titulo: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadEstructura = useCallback(async () => {
    setErrorMsg(null);
    try {
      const data = await academicoService.getCursoEstructura(idCurso);
      setEstructura(data);
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [idCurso]);

  useFocusEffect(
    useCallback(() => {
      void loadEstructura();
    }, [loadEstructura]),
  );

  const handleCreateModulo = async () => {
    if (modTitulo.trim().length < 2) return;
    setSavingMod(true);
    setErrorMsg(null);
    try {
      await academicoService.createModulo(idCurso, {
        titulo: modTitulo.trim(),
        descripcion: modDesc.trim() || undefined,
      });
      setModTitulo('');
      setModDesc('');
      setModModalVisible(false);
      setSuccessMsg('Modulo agregado.');
      await loadEstructura();
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setSavingMod(false);
    }
  };

  const handleCreateLeccion = async () => {
    if (!lessonModalModuloId || lecTitulo.trim().length < 2) return;
    setSavingLec(true);
    setErrorMsg(null);
    try {
      await academicoService.createLeccion(lessonModalModuloId, {
        titulo: lecTitulo.trim(),
        descripcion: lecDesc.trim() || undefined,
        introduccion: lecIntro.trim() || undefined,
      });
      setLecTitulo('');
      setLecDesc('');
      setLecIntro('');
      setLessonModalModuloId(null);
      setSuccessMsg('Leccion agregada.');
      await loadEstructura();
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setSavingLec(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMsg(null);
    try {
      if (deleteTarget.type === 'modulo') {
        await academicoService.deleteModulo(deleteTarget.id);
      } else {
        await academicoService.deleteLeccion(deleteTarget.id);
      }
      setDeleteTarget(null);
      setSuccessMsg('Elemento eliminado.');
      await loadEstructura();
    } catch (error) {
      setErrorMsg(extractApiError(error));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingState message="Cargando estructura academica..." />;
  }

  if (!estructura) {
    return (
      <ScreenContainer>
        <ErrorBanner
          message={errorMsg ?? 'No se pudo cargar el curso.'}
          onRetry={loadEstructura}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        void loadEstructura();
      }}
    >
      <Text style={styles.courseTitle}>{estructura.titulo}</Text>

      {!estructura.tieneAccesoContenido ? (
        <Card style={styles.lockCard}>
          <View style={styles.lockRow}>
            <Ionicons name="lock-closed" size={22} color={colors.warning} />
            <Text style={styles.lockText}>
              Contenido protegido. Solicita y espera la aprobacion de tu
              inscripcion para abrir las lecciones y descargar PDFs.
            </Text>
          </View>
        </Card>
      ) : null}

      {errorMsg ? <ErrorBanner message={errorMsg} /> : null}
      {successMsg ? <SuccessBanner message={successMsg} /> : null}

      {estructura.puedeAdministrar ? (
        <Button
          title="Agregar modulo"
          icon="add-circle-outline"
          onPress={() => setModModalVisible(true)}
          style={styles.addModBtn}
        />
      ) : null}

      {estructura.modulos.length === 0 ? (
        <EmptyState
          icon="layers-outline"
          title="Sin modulos registrados"
          description="Este curso aun no tiene modulos creados."
        />
      ) : (
        estructura.modulos.map((mod) => (
          <Card key={mod.idModulo}>
            <View style={styles.modHeader}>
              <View style={styles.modTitleWrap}>
                <Badge label={`Modulo ${mod.orden}`} tone="primary" />
                <Text style={styles.modTitle}>{mod.titulo}</Text>
                {mod.descripcion ? (
                  <Text style={styles.modDesc}>{mod.descripcion}</Text>
                ) : null}
              </View>
              {estructura.puedeAdministrar ? (
                <TouchableOpacity
                  onPress={() =>
                    setDeleteTarget({
                      type: 'modulo',
                      id: mod.idModulo,
                      titulo: mod.titulo,
                    })
                  }
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons
                    name="trash-outline"
                    size={20}
                    color={colors.error}
                  />
                </TouchableOpacity>
              ) : null}
            </View>

            <View style={styles.lessonsList}>
              {mod.lecciones.length === 0 ? (
                <Text style={styles.emptyLessons}>
                  No hay lecciones en este modulo.
                </Text>
              ) : (
                mod.lecciones.map((lec) => (
                  <TouchableOpacity
                    key={lec.idLeccion}
                    disabled={lec.bloqueada}
                    onPress={() =>
                      navigation.navigate('LeccionDetalle', {
                        idLeccion: lec.idLeccion,
                        canManage: estructura.puedeAdministrar,
                      })
                    }
                    style={[
                      styles.lessonRow,
                      lec.bloqueada && styles.lessonLocked,
                    ]}
                  >
                    <View style={styles.lessonIcon}>
                      <Ionicons
                        name={
                          lec.bloqueada
                            ? 'lock-closed-outline'
                            : 'document-text-outline'
                        }
                        size={18}
                        color={
                          lec.bloqueada ? colors.textMuted : colors.primary
                        }
                      />
                    </View>
                    <View style={styles.lessonInfo}>
                      <Text style={styles.lessonTitle}>
                        {lec.orden}. {lec.titulo}
                      </Text>
                      <Text style={styles.lessonMeta}>
                        {lec.cantidadArchivos} PDF(s) adjunto(s)
                      </Text>
                    </View>
                    {estructura.puedeAdministrar ? (
                      <TouchableOpacity
                        onPress={() =>
                          setDeleteTarget({
                            type: 'leccion',
                            id: lec.idLeccion,
                            titulo: lec.titulo,
                          })
                        }
                        style={styles.deleteLessonBtn}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={18}
                          color={colors.error}
                        />
                      </TouchableOpacity>
                    ) : !lec.bloqueada ? (
                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color={colors.textMuted}
                      />
                    ) : null}
                  </TouchableOpacity>
                ))
              )}
            </View>

            {estructura.puedeAdministrar ? (
              <Button
                title="Agregar leccion"
                icon="add-outline"
                variant="secondary"
                compact
                onPress={() => setLessonModalModuloId(mod.idModulo)}
                style={styles.addLessonBtn}
              />
            ) : null}
          </Card>
        ))
      )}

      <Modal
        visible={modModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Nuevo modulo</Text>
            <Input
              label="Titulo *"
              placeholder="Ej. Modulo 2: Persistencia"
              value={modTitulo}
              onChangeText={setModTitulo}
            />
            <Input
              label="Descripcion"
              placeholder="Objetivos de este modulo"
              multiline
              value={modDesc}
              onChangeText={setModDesc}
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="outline"
                compact
                onPress={() => setModModalVisible(false)}
              />
              <Button
                title="Crear"
                compact
                loading={savingMod}
                onPress={handleCreateModulo}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={Boolean(lessonModalModuloId)}
        transparent
        animationType="slide"
        onRequestClose={() => setLessonModalModuloId(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Nueva leccion</Text>
            <Input
              label="Titulo *"
              placeholder="Ej. Leccion 2: Migraciones en TypeORM"
              value={lecTitulo}
              onChangeText={setLecTitulo}
            />
            <Input
              label="Descripcion"
              placeholder="Resumen de la leccion"
              value={lecDesc}
              onChangeText={setLecDesc}
            />
            <Input
              label="Introduccion"
              placeholder="Texto introductorio para el estudiante"
              multiline
              value={lecIntro}
              onChangeText={setLecIntro}
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="outline"
                compact
                onPress={() => setLessonModalModuloId(null)}
              />
              <Button
                title="Crear"
                compact
                loading={savingLec}
                onPress={handleCreateLeccion}
              />
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmModal
        visible={Boolean(deleteTarget)}
        title={`Eliminar ${deleteTarget?.type ?? ''}`}
        message={`¿Seguro que deseas eliminar "${deleteTarget?.titulo ?? ''}"? Esta accion no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  courseTitle: {
    ...typography.h2,
    marginBottom: spacing.md,
  },
  lockCard: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.accent,
  },
  lockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  lockText: {
    ...typography.caption,
    color: colors.warning,
    flex: 1,
    fontWeight: '500',
  },
  addModBtn: {
    marginBottom: spacing.md,
  },
  modHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  modTitleWrap: {
    flex: 1,
    gap: spacing.xs,
  },
  modTitle: {
    ...typography.h3,
  },
  modDesc: {
    ...typography.caption,
  },
  lessonsList: {
    gap: spacing.sm,
  },
  emptyLessons: {
    ...typography.caption,
    fontStyle: 'italic',
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  lessonLocked: {
    opacity: 0.65,
  },
  lessonIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  lessonInfo: {
    flex: 1,
  },
  lessonTitle: {
    ...typography.bodyMedium,
    fontSize: 14,
  },
  lessonMeta: {
    ...typography.caption,
    fontSize: 12,
  },
  deleteLessonBtn: {
    padding: spacing.xs,
  },
  addLessonBtn: {
    marginTop: spacing.md,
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
  },
  modalTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
});
