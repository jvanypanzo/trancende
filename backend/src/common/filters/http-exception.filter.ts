import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { GqlContextType, GqlExceptionFilter } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

@Catch(HttpException)
export class HttpExceptionFilter implements GqlExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const contextType = host.getType<GqlContextType>();

    if (contextType === 'graphql') {
      const status = exception.getStatus();
      const response = exception.getResponse() as Record<string, any>;

      this.logger.error(
        `Exception caught: ${exception.message}`,
        exception.stack,
      );

      return new GraphQLError(
        response.message || exception.message,
        {
          extensions: {
            code: response.error || 'INTERNAL_SERVER_ERROR',
            statusCode: status,
            timestamp: new Date().toISOString(),
          },
        },
      );
    }
  }
}
