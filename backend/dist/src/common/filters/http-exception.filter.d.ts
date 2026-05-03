import { ArgumentsHost, HttpException } from '@nestjs/common';
import { GqlExceptionFilter } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';
export declare class HttpExceptionFilter implements GqlExceptionFilter {
    private readonly logger;
    catch(exception: HttpException, host: ArgumentsHost): GraphQLError | undefined;
}
