import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';

interface PgDriverError {
  code?: string;
  detail?: string;
  constraint?: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Error interno del servidor.';
    let error = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const resBody = exception.getResponse();
      if (typeof resBody === 'string') {
        message = resBody;
      } else if (typeof resBody === 'object' && resBody !== null) {
        const bodyObj = resBody as Record<string, unknown>;
        message = (bodyObj.message as string | string[]) ?? exception.message;
        error = (bodyObj.error as string) ?? exception.name;
      }
    } else if (exception instanceof QueryFailedError) {
      const driverError = (exception as QueryFailedError & { driverError?: PgDriverError })
        .driverError;
      const code = driverError?.code;

      if (code === '23505') {
        status = HttpStatus.CONFLICT;
        error = 'Conflict';
        message = 'Ya existe un registro con los mismos datos unicos.';
      } else if (code === '23503') {
        status = HttpStatus.BAD_REQUEST;
        error = 'Bad Request';
        message = 'Referencia invalida o registro relacionado en uso.';
      } else if (code === '23514' || code === '23502') {
        status = HttpStatus.BAD_REQUEST;
        error = 'Bad Request';
        message = 'Los datos enviados no cumplen las restricciones de integridad.';
      } else {
        this.logger.error(`Database error (${code ?? 'unknown'}) on ${request.method} ${request.url}`);
      }
    } else if (exception instanceof Error) {
      this.logger.error(
        `Unhandled error on ${request.method} ${request.url}: ${exception.message}`,
      );
    }

    response.status(status).json({
      statusCode: status,
      error,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
