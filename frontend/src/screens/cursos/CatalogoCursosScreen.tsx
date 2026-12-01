import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, getStatusTone } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { ScreenContainer } from '../../components/ScreenContainer';
import {
  EmptyState,
  ErrorBanner,
  LoadingState,
} from '../../components/StateViews';
import { useAuth } from '../../context/AuthContext';
import { CursosStackParamList } from '../../navigation/types';
import { academicoService } from '../../services/academicoService';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { CursoItem } from '../../types/api';
import { extractApiError } from '../../utils/error.util';

type Props = NativeStackScreenProps<CursosStackParamList, 'CatalogoCursos'>;

const SEMESTRES = [null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function CatalogoCursosScreen({ navigation }: Props) {
  const { hasPermission } = useAuth();
  const [cursos, setCursos] = useState<CursoItem[]>([]);
  const [search, setSearch] = useState('');
  const [semestre, setSemestre] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canManageCourses = hasPermission('CURSOS_GESTION');
  const canManageSkills = hasPermission('SKILL_GESTIONAR');

  const loadCursos = useCallback(async () => {
    setErrorMsg(null);
    try {
      const res = await academicoService.listCursos({
        q: search.trim() || undefined,
        semestre: semestre ?? undefined,
      });
      setCursos(res.items);
    } catch (error) {
      setErrorMsg(extractApiError(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, semestre]);

  useFocusEffect(
    useCallback(() => {
      void loadCursos();
    }, [loadCursos]),
  );

  useEffect(() => {
    void loadCursos();
  }, [semestre, loadCursos]);

  if (loading) {
    return <LoadingState message="Cargando catalogo de cursos..." />;
  }

  return (
    <ScreenContainer scroll={false}>
      <View style={styles.topBar}>
        <View style={styles.searchWrap}>
          <Input
            label="Buscar cursos"
            placeholder="Titulo, descripcion u objetivo"
            leftIcon="search-outline"
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={() => loadCursos()}
          />
        </View>
        <Button
          title="Ir"
          compact
          onPress={() => loadCursos()}
          style={styles.searchBtn}
        />
      </View>

      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {SEMESTRES.map((sem) => {
            const selected = semestre === sem;
            return (
              <TouchableOpacity
                key={sem === null ? 'all' : String(sem)}
                onPress={() => setSemestre(sem)}
                style={[styles.chip, selected && styles.chipSelected]}
              >
                <Text
                  style={[styles.chipText, selected && styles.chipTextSelected]}
                >
                  {sem === null ? 'Todos' : `Sem. ${sem}`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {(canManageCourses || canManageSkills) ? (
        <View style={styles.staffBar}>
          {canManageCourses ? (
            <Button
              title="Nuevo curso"
              icon="add-circle-outline"
              compact
              onPress={() => navigation.navigate('CursoForm')}
              style={styles.staffBtn}
            />
          ) : null}
          {canManageSkills ? (
            <Button
              title="Skills"
              icon="sparkles-outline"
              variant="secondary"
              compact
              onPress={() => navigation.navigate('SkillsManager')}
              style={styles.staffBtn}
            />
          ) : null}
        </View>
      ) : null}

      {errorMsg ? (
        <ErrorBanner message={errorMsg} onRetry={loadCursos} />
      ) : null}

      <FlatList
        data={cursos}
        keyExtractor={(item) => String(item.idCurso)}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          void loadCursos();
        }}
        ListEmptyComponent={
          <EmptyState
            icon="book-outline"
            title="Sin cursos disponibles"
            description="Prueba con otro termino de busqueda o quita el filtro de semestre."
            actionLabel="Limpiar filtros"
            onAction={() => {
              setSearch('');
              setSemestre(null);
            }}
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('CursoDetalle', { idCurso: item.idCurso })
            }
          >
            <Card>
              <View style={styles.cardHeader}>
                <Badge label={item.estado} tone={getStatusTone(item.estado)} />
                {item.semestreRecomendado ? (
                  <Badge
                    label={`Semestre ${item.semestreRecomendado}`}
                    tone="neutral"
                  />
                ) : null}
                {item.miInscripcion ? (
                  <Badge
                    label={`Insc: ${item.miInscripcion.estado}`}
                    tone={getStatusTone(item.miInscripcion.estado)}
                  />
                ) : null}
              </View>

              <Text style={styles.courseTitle}>{item.titulo}</Text>
              {item.descripcion ? (
                <Text style={styles.courseDesc} numberOfLines={2}>
                  {item.descripcion}
                </Text>
              ) : null}

              {item.skillsPrerequisito.length > 0 ? (
                <View style={styles.skillsRow}>
                  <Ionicons
                    name="git-branch-outline"
                    size={14}
                    color={colors.textMuted}
                  />
                  <Text style={styles.skillsLabel} numberOfLines={1}>
                    Prerrequisitos:{' '}
                    {item.skillsPrerequisito.map((s) => s.nombre).join(', ')}
                  </Text>
                </View>
              ) : null}

              <View style={styles.cardFooter}>
                <Text style={styles.creatorText}>
                  {item.responsables[0]
                    ? `Por ${item.responsables[0].nombres} ${item.responsables[0].apellidoPaterno}`
                    : 'Campus Smart'}
                </Text>
                <View style={styles.openLink}>
                  <Text style={styles.openLinkText}>Ver detalle</Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={colors.primary}
                  />
                </View>
              </View>
            </Card>
          </TouchableOpacity>
        )}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  searchWrap: {
    flex: 1,
  },
  searchBtn: {
    marginBottom: spacing.md + 2,
    height: 48,
  },
  filterContainer: {
    marginBottom: spacing.md,
  },
  chipsScroll: {
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipTextSelected: {
    color: colors.textOnPrimary,
  },
  staffBar: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  staffBtn: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  courseTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  courseDesc: {
    ...typography.caption,
    marginBottom: spacing.sm,
  },
  skillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  skillsLabel: {
    ...typography.caption,
    fontSize: 12,
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.surfaceMuted,
    paddingTop: spacing.sm,
  },
  creatorText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  openLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  openLinkText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
});
