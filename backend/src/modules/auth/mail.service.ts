import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;
  private readonly smtpConfigured: boolean;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('smtp.host') ?? '';
    const port = this.configService.get<number>('smtp.port') ?? 587;
    const secure = this.configService.get<boolean>('smtp.secure') ?? false;
    const user = this.configService.get<string>('smtp.user') ?? '';
    const pass = this.configService.get<string>('smtp.password') ?? '';

    this.smtpConfigured = Boolean(
      host &&
        host !== 'smtp.example.com' &&
        user &&
        user !== 'usuario_smtp' &&
        pass &&
        pass !== 'clave_smtp',
    );

    if (this.smtpConfigured) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
      });
    } else {
      this.transporter = nodemailer.createTransport({
        jsonTransport: true,
      });
    }
  }

  async sendPasswordResetEmail(params: {
    to: string;
    nombreCompleto: string;
    token: string;
    expiresMinutes: number;
  }): Promise<void> {
    const from =
      this.configService.get<string>('smtp.from') ??
      'Campus Smart <no-reply@campussmart.edu>';
    const frontendResetUrl =
      this.configService.get<string>('passwordReset.frontendUrl') ??
      'campussmart://reset-password';
    const resetLink = `${frontendResetUrl}?token=${encodeURIComponent(params.token)}`;

    const html = `
      <div style="font-family: Arial, sans-serif; color: #1f2937; max-width: 560px; margin: 0 auto;">
        <h2 style="color: #1b4332;">Recuperacion de contrasena - Campus Smart</h2>
        <p>Hola <strong>${this.escapeHtml(params.nombreCompleto)}</strong>,</p>
        <p>Recibimos una solicitud para restablecer la contrasena de tu cuenta en Campus Smart.</p>
        <p>Ingresa el siguiente codigo de recuperacion en la aplicacion movil:</p>
        <div style="background: #f3f4f6; padding: 14px 18px; border-radius: 8px; font-family: monospace; font-size: 14px; word-break: break-all;">
          ${this.escapeHtml(params.token)}
        </div>
        <p style="margin-top: 16px;">
          Tambien puedes abrir el siguiente enlace desde tu dispositivo movil:
        </p>
        <p><a href="${this.escapeHtml(resetLink)}" style="color: #2d6a4f;">Restablecer contrasena</a></p>
        <p style="color: #6b7280; font-size: 13px;">
          Este codigo es de un solo uso y caduca en ${params.expiresMinutes} minutos.
          Si no solicitaste este cambio, puedes ignorar este correo de forma segura.
        </p>
      </div>
    `;

    const text = [
      `Hola ${params.nombreCompleto},`,
      '',
      'Recibimos una solicitud para restablecer tu contrasena en Campus Smart.',
      `Codigo de recuperacion (valido por ${params.expiresMinutes} minutos): ${params.token}`,
      `Enlace movil: ${resetLink}`,
      '',
      'Si no realizaste esta solicitud, ignora este mensaje.',
    ].join('\n');

    await this.transporter.sendMail({
      from,
      to: params.to,
      subject: 'Campus Smart - Restablecimiento de contrasena',
      text,
      html,
    });

    if (!this.smtpConfigured) {
      this.logger.warn(
        'SMTP no configurado con credenciales reales; el correo de recuperacion se genero en modo simulado.',
      );
    }
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
