import { ArgumentsHost, BadRequestException, Catch, ExceptionFilter } from '@nestjs/common';

import { DomainException } from '../domain/domain.exception';

@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: DomainException, _host: ArgumentsHost): never {
    throw new BadRequestException(exception.message);
  }
}
