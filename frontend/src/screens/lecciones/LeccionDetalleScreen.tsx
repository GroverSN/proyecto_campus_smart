import React, { useCallback, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Linking from 'expo-linking';
import * as Sharing from 'expo-sharing';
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
import { ArchivoLeccionItem, LeccionDetalleResponse } from '../../types/api';
import { extractApiError } from '../../utils/error.util';
import { formatBytes, formatShortDate } from '../../utils/format.util';

type Props = NativeStackScreenProps<CursosStackParamList, 'LeccionDetalle'>;

export function LeccionDetalleScreen({ route }: Props) {
  const { idLeccion, canManage } = route.params;
  const [leccion, setLeccion] = useState<LeccionDetalleResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const [uploadModal, setUploadModal] = useState(false);
  const [pdfTitulo, setPdfTitulo] = useState('');
  const [pdfDesc, setPdfDesc] = useState('');
  const [selectedFile, setSelectedFile] = useState<{
    uri: string;
    name: string;
    mimeType?: string;
    size?: number;
  } | null>(null);
  const [uploading, setUploading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ArchivoLeccionItem | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  const loadLeccion = useCallback(async () => {
    setErrorMsg(null);
    try {
      const data = await academicoService.getLeccion(idLeccion);
      setLeccion(data);
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [idLeccion]);

  useFocusEffect(
    useCallback(() => {
      void loadLeccion();
    }, [loadLeccion]),
  );

  const handleOpenPdf = async (archivo: ArchivoLeccionItem) => {
    setDownloadingId(archivo.idArchivo);
    setErrorMsg(null);
    try {
      const res = await academicoService.getArchivoDownloadUrl(
        archivo.idArchivo,
      );
      const safeName = (res.nombreOriginal || `archivo-${archivo.idArchivo}.pdf`)
        .replace(/[^a-zA-Z0-9._-]/g, '_');
      const localPath = `${FileSystem.cacheDirectory ?? ''}${safeName}`;

      if (FileSystem.cacheDirectory && (await Sharing.isAvailableAsync())) {
        const downloaded = await FileSystem.downloadAsync(
          res.signedUrl,
          localPath,
        );
        await Sharing.shareAsync(downloaded.uri, {
          mimeType: 'application/pdf',
          dialogTitle: archivo.titulo,
          UTI: 'com.adobe.pdf',
        });
      } else {
        await Linking.openURL(res.signedUrl);
      }
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setDownloadingId(null);
    }
  };

  const handlePickPdf = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
    });
    if (result.canceled || result.assets.length === 0) return;
    const asset = result.assets[0];
    setSelectedFile({
      uri: asset.uri,
      name: asset.name,
      mimeType: asset.mimeType ?? 'application/pdf',
      size: asset.size,
    });
    if (!pdfTitulo.trim()) {
      setPdfTitulo(asset.name.replace(/\.pdf$/i, ''));
    }
  };

  const handleUploadPdf = async () => {
    if (!selectedFile || pdfTitulo.trim().length < 2) {
      setErrorMsg('Selecciona un archivo PDF e ingresa un titulo.');
      return;
    }
    setUploading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await academicoService.uploadPdfLeccion(idLeccion, {
        uri: selectedFile.uri,
        name: selectedFile.name,
        mimeType: selectedFile.mimeType,
        titulo: pdfTitulo.trim(),
        descripcion: pdfDesc.trim() || undefined,
      });
      setUploadModal(false);
      setSelectedFile(null);
      setPdfTitulo('');
      setPdfDesc('');
      setSuccessMsg('PDF subido a Supabase Storage correctamente.');
      await loadLeccion();
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePdf = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMsg(null);
    try {
      await academicoService.deleteArchivoLeccion(deleteTarget.idArchivo);
      setDeleteTarget(null);
      setSuccessMsg('Archivo PDF eliminado.');
      await loadLeccion();
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingState message="Cargando leccion..." />;
  }

  if (!leccion) {
    return (
      <ScreenContainer>
        <ErrorBanner
          message={errorMsg ?? 'No se pudo cargar la leccion.'}
          onRetry={loadLeccion}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        void loadLeccion();
      }}
    >
      {errorMsg ? <ErrorBanner message={errorMsg} /> : null}
      {successMsg ? <SuccessBanner message={successMsg} /> : null}

      <Card>
        <Text style={styles.breadcrumb}>
          {leccion.modulo.tituloCurso} · {leccion.modulo.titulo}
        </Text>
        <Text style={styles.title}>{leccion.titulo}</Text>
        {leccion.descripcion ? (
          <Text style={styles.desc}>{leccion.descripcion}</Text>
        ) : null}
        {leccion.skillsGenera.length > 0 ? (
          <View style={styles.skillsWrap}>
            {leccion.skillsGenera.map((s) => (
              <Badge key={s.idSkill} label={s.nombre} tone="success" />
            ))}
          </View>
        ) : null}
      </Card>

      {leccion.introduccion ? (
        <Card>
          <Text style={styles.sectionTitle}>Introduccion</Text>
          <Text style={styles.introText}>{leccion.introduccion}</Text>
        </Card>
      ) : null}

      <View style={styles.pdfHeader}>
        <Text style={styles.sectionTitle}>
          Materiales PDF ({leccion.archivos.length})
        </Text>
        {canManage ? (
          <Button
            title="Subir PDF"
            icon="cloud-upload-outline"
            compact
            onPress={() => setUploadModal(true)}
          />
        ) : null}
      </View>

      {leccion.archivos.length === 0 ? (
        <EmptyState
          icon="document-outline"
          title="Sin archivos PDF"
          description="Esta leccion aun no tiene guias PDF adjuntas."
        />
      ) : (
        leccion.archivos.map((archivo) => (
          <Card key={archivo.idArchivo}>
            <View style={styles.pdfRow}>
              <View style={styles.pdfIcon}>
                <Ionicons
                  name="document-attach"
                  size={24}
                  color={colors.error}
                />
              </View>
              <View style={styles.pdfInfo}>
                <Text style={styles.pdfTitle}>{archivo.titulo}</Text>
                {archivo.descripcion ? (
                  <Text style={styles.pdfDesc}>{archivo.descripcion}</Text>
                ) : null}
                <Text style={styles.pdfMeta}>
                  {formatBytes(archivo.tamano)} · {formatShortDate(archivo.fecha)}
                </Text>
              </View>
            </View>

            <View style={styles.pdfActions}>
              <Button
                title="Abrir / Compartir PDF"
                icon="download-outline"
                variant="secondary"
                compact
                loading={downloadingId === archivo.idArchivo}
                onPress={() => handleOpenPdf(archivo)}
                style={styles.openPdfBtn}
              />
              {canManage ? (
                <TouchableOpacity
                  onPress={() => setDeleteTarget(archivo)}
                  style={styles.deleteBtn}
                >
                  <Ionicons
                    name="trash-outline"
                    size={20}
                    color={colors.error}
                  />
                </TouchableOpacity>
              ) : null}
            </View>
          </Card>
        ))
      )}

      <Modal
        visible={uploadModal}
        transparent
        animationType="slide"
        onRequestClose={() => setUploadModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Subir PDF a la leccion</Text>
            <Button
              title={
                selectedFile
                  ? `Seleccionado: ${selectedFile.name}`
                  : 'Seleccionar archivo PDF'
              }
              icon="folder-open-outline"
              variant="outline"
              onPress={handlePickPdf}
              style={styles.pickBtn}
            />
            <Input
              label="Titulo del documento *"
              placeholder="Ej. Diapositivas Semana 1"
              value={pdfTitulo}
              onChangeText={setPdfTitulo}
            />
            <Input
              label="Descripcion"
              placeholder="Breve resumen del PDF"
              value={pdfDesc}
              onChangeText={setPdfDesc}
            />
            <View style={styles.modalActions}>
              <Button
                title="Cancelar"
                variant="outline"
                compact
                onPress={() => setUploadModal(false)}
              />
              <Button
                title="Subir"
                compact
                loading={uploading}
                disabled={!selectedFile}
                onPress={handleUploadPdf}
              />
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmModal
        visible={Boolean(deleteTarget)}
        title="Eliminar archivo PDF"
        message={`¿Seguro que deseas eliminar "${deleteTarget?.titulo ?? ''}"?`}
        confirmLabel="Eliminar"
        destructive
        loading={deleting}
        onConfirm={handleDeletePdf}
        onCancel={() => setDeleteTarget(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  breadcrumb: {
    ...typography.caption,
    color: colors.primaryLight,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  desc: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  skillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.sm,
  },
  introText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  pdfHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  pdfRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  pdfIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.errorSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfInfo: {
    flex: 1,
  },
  pdfTitle: {
    ...typography.bodyMedium,
  },
  pdfDesc: {
    ...typography.caption,
    marginTop: 2,
  },
  pdfMeta: {
    ...typography.caption,
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  pdfActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  openPdfBtn: {
    flex: 1,
  },
  deleteBtn: {
    padding: spacing.sm,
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
  pickBtn: {
    marginBottom: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
});
