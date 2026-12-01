export interface AppConfiguration {
  nodeEnv: string;
  port: number;
  databaseUrl: string;
  jwt: {
    secret: string;
    expiresIn: string;
  };
  corsOrigins: string[];
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    password: string;
    from: string;
  };
  passwordReset: {
    frontendUrl: string;
    expiresMinutes: number;
  };
  supabase: {
    url: string;
    serviceRoleKey: string;
    bucket: string;
    maxPdfSizeMb: number;
    signedUrlExpiresSeconds: number;
  };
}

export default (): AppConfiguration => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '3000', 10),
  databaseUrl:
    process.env.DATABASE_URL ??
    'postgresql://campus_smart_user:cambia_esta_clave_postgres@localhost:5432/campus_smart',
  jwt: {
    secret: process.env.JWT_SECRET ?? 'dev_jwt_secret_change_in_production',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  },
  corsOrigins: (process.env.CORS_ORIGINS ?? '*')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  smtp: {
    host: process.env.SMTP_HOST ?? '',
    port: parseInt(process.env.SMTP_PORT ?? '587', 10),
    secure: (process.env.SMTP_SECURE ?? 'false').toLowerCase() === 'true',
    user: process.env.SMTP_USER ?? '',
    password: process.env.SMTP_PASSWORD ?? '',
    from: process.env.SMTP_FROM ?? 'Campus Smart <no-reply@campussmart.edu>',
  },
  passwordReset: {
    frontendUrl:
      process.env.FRONTEND_RESET_PASSWORD_URL ?? 'campussmart://reset-password',
    expiresMinutes: parseInt(process.env.PASSWORD_RESET_EXPIRES_MINUTES ?? '30', 10),
  },
  supabase: {
    url: process.env.SUPABASE_URL ?? '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
    bucket: process.env.SUPABASE_STORAGE_BUCKET ?? 'lecciones-pdfs',
    maxPdfSizeMb: parseInt(process.env.MAX_PDF_SIZE_MB ?? '15', 10),
    signedUrlExpiresSeconds: parseInt(
      process.env.SIGNED_URL_EXPIRES_SECONDS ?? '120',
      10,
    ),
  },
});
