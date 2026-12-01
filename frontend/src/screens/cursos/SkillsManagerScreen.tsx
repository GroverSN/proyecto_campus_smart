import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Badge, getStatusTone } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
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
import { SkillItem } from '../../types/api';
import { extractApiError } from '../../utils/error.util';

export function SkillsManagerScreen() {
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('SKILL_GESTIONAR');

  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [saving, setSaving] = useState(false);

  const loadSkills = useCallback(async () => {
    setErrorMsg(null);
    try {
      const list = await academicoService.listSkills();
      setSkills(list);
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadSkills();
  }, [loadSkills]);

  const handleCreate = async () => {
    if (nombre.trim().length < 2) {
      setErrorMsg('El nombre de la skill debe tener al menos 2 caracteres.');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await academicoService.createSkill({
        nombre: nombre.trim(),
        categoria: categoria.trim() || undefined,
        descripcion: descripcion.trim() || undefined,
      });
      setNombre('');
      setCategoria('');
      setDescripcion('');
      setSuccessMsg('Skill registrada correctamente.');
      await loadSkills();
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Cargando skills..." />;
  }

  return (
    <ScreenContainer
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        void loadSkills();
      }}
    >
      {errorMsg ? <ErrorBanner message={errorMsg} onRetry={loadSkills} /> : null}
      {successMsg ? <SuccessBanner message={successMsg} /> : null}

      {canCreate ? (
        <Card>
          <Text style={styles.sectionTitle}>Nueva skill academica</Text>
          <Input
            label="Nombre *"
            placeholder="Ej. Arquitectura REST"
            value={nombre}
            onChangeText={setNombre}
          />
          <Input
            label="Categoria"
            placeholder="Ej. Backend"
            value={categoria}
            onChangeText={setCategoria}
          />
          <Input
            label="Descripcion"
            placeholder="Detalle breve de la competencia"
            value={descripcion}
            onChangeText={setDescripcion}
          />
          <Button
            title="Agregar skill"
            icon="add-circle-outline"
            loading={saving}
            onPress={handleCreate}
          />
        </Card>
      ) : null}

      <Text style={styles.listHeader}>
        Skills disponibles ({skills.length})
      </Text>

      {skills.length === 0 ? (
        <EmptyState
          icon="sparkles-outline"
          title="Sin skills registradas"
          description="Agrega habilidades para asociarlas a cursos y lecciones."
        />
      ) : (
        skills.map((s) => (
          <Card key={s.idSkill}>
            <View style={styles.rowHeader}>
              <Text style={styles.skillTitle}>{s.nombre}</Text>
              <Badge label={s.estado} tone={getStatusTone(s.estado)} />
            </View>
            {s.categoria ? (
              <Badge
                label={s.categoria}
                tone="primary"
                style={styles.catBadge}
              />
            ) : null}
            {s.descripcion ? (
              <Text style={styles.skillDesc}>{s.descripcion}</Text>
            ) : null}
          </Card>
        ))
      )}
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
    marginBottom: spacing.md,
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  skillTitle: {
    ...typography.h3,
    flex: 1,
  },
  catBadge: {
    marginBottom: spacing.xs,
  },
  skillDesc: {
    ...typography.caption,
  },
});
