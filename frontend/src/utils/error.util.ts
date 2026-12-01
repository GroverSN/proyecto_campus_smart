import axios from 'axios';

export function extractApiError(error: unknown, fallback = 'Ocurrio un error inesperado.'): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'No se pudo conectar con el servidor. Verifica que el backend este activo y `adb reverse` configurado.';
    }
    const data = error.response.data as { message?: string | string[] } | undefined;
    if (Array.isArray(data?.message)) {
      return data.message.join('\n');
    }
    if (typeof data?.message === 'string' && data.message.trim()) {
      return data.message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
