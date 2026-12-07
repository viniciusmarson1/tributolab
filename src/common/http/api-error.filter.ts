import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response } from 'express';

interface HttpExceptionPayload {
  message?: string | string[];
  error?: string;
}

@Catch(HttpException)
export class ApiErrorFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();
    const statusCode = exception.getStatus();
    const payload = exception.getResponse();
    const details =
      typeof payload === 'string' ? { message: payload } : (payload as HttpExceptionPayload);

    response.status(statusCode).json({
      statusCode,
      error: details.error ?? HttpStatus[statusCode] ?? 'Error',
      message: details.message ?? exception.message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
