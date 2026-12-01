import React, { useState } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ErrorBanner, SuccessBanner } from '../../components/StateViews';
import { useAuth } from '../../context/AuthContext';
import { PerfilStackParamList } from '../../navigation/types';
import { authService } from '../../services/authService';
import { extractApiError } from '../../utils/error.util';

const schema = z.object({
  nombres: z.string().trim().min(2, 'Minimo 2 caracteres.'),
  apellidoPaterno: z.string().trim().min(2, 'Minimo 2 caracteres.'),
  apellidoMaterno: z.string().trim().optional(),
  telefono: z.string().trim().optional(),
  fechaNac: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), {
      message: 'Usa formato YYYY-MM-DD.',
    }),
});

type FormValues = z.infer<typeof schema>;
type Props = NativeStackScreenProps<PerfilStackParamList, 'EditPerfil'>;

export function EditPerfilScreen({ navigation }: Props) {
  const { user, refreshProfile } = useAuth();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      nombres: user?.nombres ?? '',
      apellidoPaterno: user?.apellidoPaterno ?? '',
      apellidoMaterno: user?.apellidoMaterno ?? '',
      telefono: user?.telefono ?? '',
      fechaNac: user?.fechaNac ?? '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await authService.updateProfile({
        nombres: values.nombres.trim(),
        apellidoPaterno: values.apellidoPaterno.trim(),
        apellidoMaterno: values.apellidoMaterno?.trim() || null,
        telefono: values.telefono?.trim() || null,
        fechaNac: values.fechaNac?.trim() || null,
      });
      await refreshProfile();
      setSuccessMsg('Perfil actualizado correctamente.');
      setTimeout(() => navigation.goBack(), 700);
    } catch (error) {
      setErrorMsg(extractApiError(error));
    }
  };

  return (
    <ScreenContainer>
      {errorMsg ? <ErrorBanner message={errorMsg} /> : null}
      {successMsg ? <SuccessBanner message={successMsg} /> : null}

      <Controller
        control={control}
        name="nombres"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Nombres *"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.nombres?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="apellidoPaterno"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Apellido paterno *"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.apellidoPaterno?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="apellidoMaterno"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Apellido materno"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.apellidoMaterno?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="telefono"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Telefono"
            keyboardType="phone-pad"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.telefono?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="fechaNac"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Fecha de nacimiento (YYYY-MM-DD)"
            placeholder="2002-05-14"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.fechaNac?.message}
          />
        )}
      />

      <Button
        title="Guardar cambios"
        onPress={handleSubmit(onSubmit)}
        loading={isSubmitting}
        icon="save-outline"
      />
    </ScreenContainer>
  );
}
