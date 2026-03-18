import { HttpException, HttpStatus } from '@nestjs/common';

export class ApiException extends HttpException {
  constructor(
    private readonly errorMessage: string,
    private readonly errorCause?: string,
    status: HttpStatus = HttpStatus.BAD_REQUEST,
  ) {
    super(errorMessage, status);
  }

  getErrorMessage() {
    return this.errorMessage;
  }
  getCause() {
    return this.errorCause;
  }
}
