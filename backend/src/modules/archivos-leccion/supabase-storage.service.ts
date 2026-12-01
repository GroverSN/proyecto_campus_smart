import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseStorageService {
  private readonly logger = new Logger(SupabaseStorageService.name);
  private readonly client: SupabaseClient | null;
  private readonly bucket: string;
  private readonly signedUrlExpiresSeconds: number;

  constructor(private readonly configService: ConfigService) {
    const url = this.configService.get<string>('supabase.url') ?? '';
    const serviceRoleKey =
      this.configService.get<string>('supabase.serviceRoleKey') ?? '';
    this.bucket =
      this.configService.get<string>('supabase.bucket') ?? 'lecciones-pdfs';
    this.signedUrlExpiresSeconds =
      this.configService.get<number>('supabase.signedUrlExpiresSeconds') ?? 120;

    const isConfigured = Boolean(
      url &&
        !url.includes('tu-proyecto.supabase.co') &&
        serviceRoleKey &&
        !serviceRoleKey.includes('reemplaza_con_tu_service_role_key'),
    );

    if (isConfigured) {
      this.client = createClient(url, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    } else {
      this.client = null;
      this.logger.warn(
        'Supabase Storage no esta configurado con credenciales reales.',
      );
    }
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  async uploadPdf(params: {
    objectPath: string;
    buffer: Buffer;
    contentType: string;
  }): Promise<{ path: string }> {
    const client = this.requireClient();
    const { data, error } = await client.storage
      .from(this.bucket)
      .upload(params.objectPath, params.buffer, {
        contentType: params.contentType,
        upsert: false,
      });

    if (error || !data) {
      this.logger.error(`Error subiendo PDF a Supabase: ${error?.message ?? 'unknown'}`);
      throw new ServiceUnavailableException(
        'No se pudo almacenar el PDF en Supabase Storage.',
      );
    }

    return { path: data.path };
  }

  async createSignedUrl(objectPath: string): Promise<{
    signedUrl: string;
    expiresIn: number;
  }> {
    const client = this.requireClient();
    const { data, error } = await client.storage
      .from(this.bucket)
      .createSignedUrl(objectPath, this.signedUrlExpiresSeconds);

    if (error || !data?.signedUrl) {
      this.logger.error(
        `Error generando URL firmada en Supabase: ${error?.message ?? 'unknown'}`,
      );
      throw new ServiceUnavailableException(
        'No se pudo generar el enlace temporal de descarga.',
      );
    }

    return {
      signedUrl: data.signedUrl,
      expiresIn: this.signedUrlExpiresSeconds,
    };
  }

  async deleteFile(objectPath: string): Promise<void> {
    if (!this.client) return;
    const { error } = await this.client.storage
      .from(this.bucket)
      .remove([objectPath]);
    if (error) {
      this.logger.warn(
        `No se pudo eliminar archivo de Supabase (${objectPath}): ${error.message}`,
      );
    }
  }

  private requireClient(): SupabaseClient {
    if (!this.client) {
      throw new ServiceUnavailableException(
        'Supabase Storage no esta configurado. Define SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en backend/.env.',
      );
    }
    return this.client;
  }
}
