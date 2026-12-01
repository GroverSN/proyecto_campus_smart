import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ErrorBanner, SuccessBanner } from '../../components/StateViews';
import { AuthStackParamList } from '../../navigation/types';
import { authService } from '../../services/authService';
import { spacing, typography } from '../../theme/tokens';
import { extractApiError } from '../../utils/error.util';

const schema = z
  .object({
    token: z.string().trim().min(16, 'Ingresa el codigo recibido por correo.'),
    nuevaContrasena: z.string().min(8, 'Minimo 8 caracteres.'),
    confirmar: z.string().min(1, 'Confirma tu nueva contrasena.'),
  })
  .refine((v) => v.nuevaContrasena === v.confirmar, {
    message: 'Las contrasenas no coinciden.',
    path: ['confirmar'],
  });

type FormValues = z.infer<typeof schema>;
type Props = NativeStackScreenProps<AuthStackParamList, 'ResetPassword'>;

export function ResetPasswordScreen({ navigation, route }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      token: route.params?.token ?? '',
      nuevaContrasena: '',
      confirmar: '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    setSuccessMsg(null);
    try {
      const res = await authService.resetPassword(
        values.token.trim(),
        values.nuevaContrasena,
      );
      setSuccessMsg(res.message);
      setTimeout(() => {
        navigation.navigate('Login');
      }, 1200);
    } catch (error) {
      setServerError(extractApiError(error));
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Restablecer contrasena</Text>
        <Text style={styles.subtitle}>
          Pega el codigo enviado a tu correo y define tu nueva contrasena.
        </Text>
      </View>

      {serverError ? <ErrorBanner message={serverError} /> : null}
      {successMsg ? <SuccessBanner message={successMsg} /> : null}

      <Controller
        control={control}
        name="token"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Codigo de recuperacion *"
            placeholder="Pega el token aqui"
            autoCapitalize="none"
            leftIcon="key-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.token?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="nuevaContrasena"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Nueva contrasena *"
            placeholder="Minimo 8 caracteres"
            isPassword
            leftIcon="lock-closed-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.nuevaContrasena?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="confirmar"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Confirmar contrasena *"
            placeholder="Repite la contrasena"
            isPassword
            leftIcon="lock-closed-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.confirmar?.message}
          />
        )}
      />

      <Button
        title="Guardar nueva contrasena"
        onPress={handleSubmit(onSubmit)}
        loading={isSubmitting}
        icon="checkmark-circle-outline"
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.caption,
  },
});
