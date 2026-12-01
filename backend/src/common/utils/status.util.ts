export function normalizeStatus(estado: string | null | undefined): string {
  return (estado ?? '').trim().toLowerCase();
}

export function isActiveStatus(estado: string | null | undefined): boolean {
  return normalizeStatus(estado) === 'activo';
}

export const USER_ESTADOS = ['activo', 'inactivo', 'suspendido', 'bloqueado'] as const;
export const COURSE_ESTADOS = ['borrador', 'publicado', 'archivado'] as const;
export const ENROLLMENT_ESTADOS = [
  'pendiente',
  'aprobada',
  'rechazada',
  'cancelada',
] as const;
