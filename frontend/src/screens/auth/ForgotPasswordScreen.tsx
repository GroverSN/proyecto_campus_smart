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

const schema = z.object({
  correo: z.string().trim().email('Ingresa un correo valido.'),
});

type FormValues = z.infer<typeof schema>;
type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({ navigation }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { correo: '' },
  });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    setSuccessMsg(null);
    try {
      const res = await authService.forgotPassword(values.correo.trim());
      setSuccessMsg(res.message);
    } catch (error) {
      setServerError(extractApiError(error));
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Recuperar contrasena</Text>
        <Text style={styles.subtitle}>
          Ingresa tu correo registrado. Si existe en el sistema, recibiras un
          codigo de recuperacion de un solo uso.
        </Text>
      </View>

      {serverError ? <ErrorBanner message={serverError} /> : null}
      {successMsg ? <SuccessBanner message={successMsg} /> : null}

      <Controller
        control={control}
        name="correo"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Correo electronico"
            placeholder="ejemplo@campussmart.edu"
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

      <Button
        title="Enviar codigo de recuperacion"
        onPress={handleSubmit(onSubmit)}
        loading={isSubmitting}
        icon="send-outline"
      />

      <Button
        title="Ya tengo mi codigo"
        variant="outline"
        onPress={() => navigation.navigate('ResetPassword')}
        style={styles.secondaryBtn}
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
  secondaryBtn: {
    marginTop: spacing.md,
  },
});
