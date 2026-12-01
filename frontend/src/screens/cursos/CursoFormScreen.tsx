import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { ScreenContainer } from '../../components/ScreenContainer';
import {
  ErrorBanner,
  LoadingState,
  SuccessBanner,
} from '../../components/StateViews';
import { CursosStackParamList } from '../../navigation/types';
import { academicoService } from '../../services/academicoService';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import { SkillItem } from '../../types/api';
import { extractApiError } from '../../utils/error.util';

const schema = z.object({
  titulo: z.string().trim().min(3, 'Minimo 3 caracteres.'),
  descripcion: z.string().trim().optional(),
  objetivo: z.string().trim().optional(),
  semestreRecomendado: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) => !v || (/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 12),
      { message: 'Debe ser un numero entre 1 y 12.' },
    ),
});

type FormValues = z.infer<typeof schema>;
type Props = NativeStackScreenProps<CursosStackParamList, 'CursoForm'>;

export function CursoFormScreen({ navigation, route }: Props) {
  const idCurso = route.params?.idCurso;
  const isEdit = Boolean(idCurso);

  const [loading, setLoading] = useState(true);
  const [estado, setEstado] = useState<'borrador' | 'publicado' | 'archivado'>(
    'borrador',
  );
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [selectedPrereqIds, setSelectedPrereqIds] = useState<number[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      titulo: '',
      descripcion: '',
      objetivo: '',
      semestreRecomendado: '',
    },
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const skillsList = await academicoService.listSkills();
        if (active) setSkills(skillsList);

        if (idCurso) {
          const curso = await academicoService.getCurso(idCurso);
          if (active) {
            reset({
              titulo: curso.titulo,
              descripcion: curso.descripcion ?? '',
              objetivo: curso.objetivo ?? '',
              semestreRecomendado: curso.semestreRecomendado
                ? String(curso.semestreRecomendado)
                : '',
            });
            setEstado(
              (curso.estado.toLowerCase() as
                | 'borrador'
                | 'publicado'
                | 'archivado') || 'borrador',
            );
            setSelectedPrereqIds(
              curso.skillsPrerequisito.map((s) => s.idSkill),
            );
          }
        }
      } catch (error) {
        if (active) setErrorMsg(extractApiError(error));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [idCurso, reset]);

  const toggleSkill = (idSkill: number) => {
    setSelectedPrereqIds((prev) =>
      prev.includes(idSkill)
        ? prev.filter((id) => id !== idSkill)
        : [...prev, idSkill],
    );
  };

  const onSubmit = async (values: FormValues) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const sem = values.semestreRecomendado
        ? Number(values.semestreRecomendado)
        : undefined;

      if (isEdit && idCurso) {
        await academicoService.updateCurso(idCurso, {
          titulo: values.titulo.trim(),
          descripcion: values.descripcion?.trim() || null,
          objetivo: values.objetivo?.trim() || null,
          semestreRecomendado: sem ?? null,
        });
        await academicoService.updateCursoEstado(idCurso, estado);
        await academicoService.setCursoPrerequisitos(idCurso, selectedPrereqIds);
        setSuccessMsg('Curso actualizado correctamente.');
      } else {
        const created = await academicoService.createCurso({
          titulo: values.titulo.trim(),
          descripcion: values.descripcion?.trim() || undefined,
          objetivo: values.objetivo?.trim() || undefined,
          semestreRecomendado: sem,
          estado,
        });
        if (selectedPrereqIds.length > 0) {
          await academicoService.setCursoPrerequisitos(
            created.idCurso,
            selectedPrereqIds,
          );
        }
        setSuccessMsg('Curso creado correctamente.');
      }

      setTimeout(() => navigation.goBack(), 700);
    } catch (error) {
      setErrorMsg(extractApiError(error));
    }
  };

  if (loading) {
    return <LoadingState message="Preparando formulario..." />;
  }

  return (
    <ScreenContainer>
      {errorMsg ? <ErrorBanner message={errorMsg} /> : null}
      {successMsg ? <SuccessBanner message={successMsg} /> : null}

      <Controller
        control={control}
        name="titulo"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Titulo del curso *"
            placeholder="Ej. Programacion Movil con React Native"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.titulo?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="descripcion"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Descripcion"
            placeholder="Resumen del contenido del curso"
            multiline
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.descripcion?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="objetivo"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Objetivo academico"
            placeholder="Que lograra el estudiante al finalizar"
            multiline
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.objetivo?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="semestreRecomendado"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Semestre recomendado (1-12)"
            keyboardType="number-pad"
            placeholder="Ej. 5"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.semestreRecomendado?.message}
          />
        )}
      />

      <Card>
        <Text style={styles.sectionTitle}>Estado de publicacion</Text>
        <View style={styles.statusRow}>
          {(['borrador', 'publicado', 'archivado'] as const).map((item) => {
            const active = estado === item;
            return (
              <TouchableOpacity
                key={item}
                onPress={() => setEstado(item)}
                style={[styles.statusChip, active && styles.statusChipActive]}
              >
                <Text
                  style={[
                    styles.statusText,
                    active && styles.statusTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Skills prerrequisito</Text>
        {skills.length === 0 ? (
          <Text style={styles.muted}>No hay skills registradas aun.</Text>
        ) : (
          skills.map((skill) => {
            const selected = selectedPrereqIds.includes(skill.idSkill);
            return (
              <TouchableOpacity
                key={skill.idSkill}
                onPress={() => toggleSkill(skill.idSkill)}
                style={[styles.skillOption, selected && styles.skillSelected]}
              >
                <Ionicons
                  name={selected ? 'checkbox' : 'square-outline'}
                  size={20}
                  color={selected ? colors.primary : colors.textMuted}
                />
                <View style={styles.skillTextBox}>
                  <Text style={styles.skillName}>{skill.nombre}</Text>
                  {skill.categoria ? (
                    <Text style={styles.skillCat}>{skill.categoria}</Text>
                  ) : null}
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </Card>

      <Button
        title={isEdit ? 'Guardar cambios' : 'Crear curso'}
        onPress={handleSubmit(onSubmit)}
        loading={isSubmitting}
        icon="save-outline"
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusChip: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  statusChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  statusText: {
    ...typography.label,
    textTransform: 'capitalize',
  },
  statusTextActive: {
    color: colors.textOnPrimary,
  },
  muted: {
    ...typography.caption,
  },
  skillOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm + 2,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xs,
    gap: spacing.sm,
  },
  skillSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  skillTextBox: {
    flex: 1,
  },
  skillName: {
    ...typography.bodyMedium,
    fontSize: 14,
  },
  skillCat: {
    ...typography.caption,
    fontSize: 12,
  },
});
