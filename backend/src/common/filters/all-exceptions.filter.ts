import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';
import { MulterError } from 'multer';

type ExceptionResponse = string | object;

type ErrorBody = {
  error: string;
  message: unknown;
};

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const status = this.getStatus(exception);

    const errorBody = this.getErrorBody(exception, status);

    if (status === Number(HttpStatus.INTERNAL_SERVER_ERROR)) {
      this.logger.error(
        'Unhandled exception',
        exception instanceof Error ? exception.stack : exception,
      );
    }

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      ...errorBody,
    });
  }

  private getStatus(exception: unknown): number {
    if (exception instanceof HttpException) {
      return exception.getStatus();
    }

    if (exception instanceof MulterError) {
      return HttpStatus.BAD_REQUEST;
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2002') {
        return HttpStatus.CONFLICT;
      }

      if (exception.code === 'P2025') {
        return HttpStatus.NOT_FOUND;
      }
    }

    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private getErrorBody(exception: unknown, status: number): ErrorBody {
    if (exception instanceof HttpException) {
      return this.normalizeHttpException(exception.getResponse(), status);
    }

    if (exception instanceof MulterError) {
      return {
        error: 'Bad Request',
        message:
          exception.code === 'LIMIT_FILE_SIZE'
            ? 'Uploaded file is too large.'
            : (exception.message ?? 'Invalid file upload.'),
      };
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2002') {
        return {
          error: 'Conflict',
          message: 'A record with the same unique fields already exists.',
        };
      }

      if (exception.code === 'P2025') {
        return {
          error: 'Not Found',
          message: 'Record not found.',
        };
      }
    }

    return {
      error: 'Internal Server Error',
      message: 'An unexpected error occurred.',
    };
  }

  private normalizeHttpException(exceptionResponse: ExceptionResponse, status: number): ErrorBody {
    if (typeof exceptionResponse === 'string') {
      return {
        error: HttpStatus[status] ?? 'Error',
        message: exceptionResponse,
      };
    }

    const response = exceptionResponse as Record<string, unknown>;

    return {
      error: typeof response.error === 'string' ? response.error : (HttpStatus[status] ?? 'Error'),
      message: response.message ?? response,
    };
  }
}
