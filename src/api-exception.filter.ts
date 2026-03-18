import { ExceptionFilter, Catch, ArgumentsHost } from '@nestjs/common';
import { Response } from 'express';
import { ApiException } from './api.exception';

@Catch(ApiException)
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: ApiException, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const body: any = { message: exception.getErrorMessage() };

    // ErrorCauseがあれば追加
    if (exception.getCause()) {
      body.cause = exception.getCause();
    }

    res.status(exception.getStatus()).json(body);
  }
}
