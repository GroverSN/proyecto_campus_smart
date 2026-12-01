import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { ScreenContainer } from '../../components/ScreenContainer';
import { ErrorBanner } from '../../components/StateViews';
import { useAuth } from '../../context/AuthContext';
import { AuthStackParamList } from '../../navigation/types';
import { colors, spacing, typography } from '../../theme/tokens';
import { extractApiError } from '../../utils/error.util';

const registerSchema = z
  .object({
    nombres: z.string().trim().min(2, 'Minimo 2 caracteres.'),
    apellidoPaterno: z.string().trim().min(2, 'Minimo 2 caracteres.'),
    apellidoMaterno: z.string().trim().optional(),
    ci: z.string().trim().min(4, 'Ingresa tu CI.'),
    correo: z.string().trim().email('Correo electronico invalido.'),
    usuario: z
      .string()
      .trim()
      .min(3, 'Minimo 3 caracteres.')
      .regex(/^[a-zA-Z0-9._-]+$/, 'Solo letras, numeros, punto o guiones.'),
    telefono: z.string().trim().optional(),
    password: z
      .string()
      .min(8, 'La contrasena debe tener al menos 8 caracteres.'),
    confirmPassword: z.string().min(1, 'Confirma tu contrasena.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contrasenas no coinciden.',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;
type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      nombres: '',
      apellidoPaterno: '',
      apellidoMaterno: '',
      ci: '',
      correo: '',
      usuario: '',
      telefono: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterForm) => {
    setServerError(null);
    try {
      await register({
        nombres: values.nombres.trim(),
        apellidoPaterno: values.apellidoPaterno.trim(),
        apellidoMaterno: values.apellidoMaterno?.trim() || undefined,
        ci: values.ci.trim(),
        correo: values.correo.trim(),
        usuario: values.usuario.trim(),
        telefono: values.telefono?.trim() || undefined,
        password: values.password,
      });
    } catch (error) {
      setServerError(extractApiError(error, 'No se pudo completar el registro.'));
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Crear cuenta</Text>
        <Text style={styles.subtitle}>
          Completa tus datos academicos para acceder a Campus Smart.
        </Text>
      </View>

      {serverError ? <ErrorBanner message={serverError} /> : null}

      <Controller
        control={control}
        name="nombres"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Nombres *"
            placeholder="Ej. Sofia"
            leftIcon="person-outline"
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
            placeholder="Ej. Quispe"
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
            label="Apellido materno (opcional)"
            placeholder="Ej. Mamani"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.apellidoMaterno?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="ci"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Carnet de identidad (CI) *"
            placeholder="Ej. 8451209"
            leftIcon="card-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.ci?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="correo"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Correo electronico *"
            placeholder="nombre@umsa.bo"
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon="mail-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.correo?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="usuario"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Identificador de usuario *"
            placeholder="Ej. squispe"
            autoCapitalize="none"
            leftIcon="at-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.usuario?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="telefono"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Telefono (opcional)"
            placeholder="Ej. 71234567"
            keyboardType="phone-pad"
            leftIcon="call-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.telefono?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Contrasena *"
            placeholder="Minimo 8 caracteres"
            leftIcon="lock-closed-outline"
            isPassword
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Confirmar contrasena *"
            placeholder="Repite tu contrasena"
            leftIcon="lock-closed-outline"
            isPassword
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.confirmPassword?.message}
          />
        )}
      />

      <Button
        title="Registrarme"
        onPress={handleSubmit(onSubmit)}
        loading={isSubmitting}
        icon="person-add-outline"
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>¿Ya tienes cuenta? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.linkText}>Inicia sesion</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.caption,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    ...typography.caption,
  },
  linkText: {
    ...typography.label,
    color: colors.primaryLight,
  },
});
