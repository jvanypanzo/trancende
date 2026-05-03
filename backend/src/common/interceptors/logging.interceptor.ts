import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  Logger,
} from '@nestjs/common';
import { GqlContextType } from '@nestjs/graphql';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next): Observable<any> {
    const contextType = context.getType<GqlContextType>();
    const now = Date.now();

    if (contextType === 'graphql') {
      const { fieldName } = context.getArgByIndex(3);
      return next
        .handle()
        .pipe(
          tap(() =>
            this.logger.log(
              `GraphQL ${fieldName} completed in ${Date.now() - now}ms`,
            ),
          ),
        );
    }

    return next
      .handle()
      .pipe(
        tap(() =>
          this.logger.log(
            `Request completed in ${Date.now() - now}ms`,
          ),
        ),
      );
  }
}
