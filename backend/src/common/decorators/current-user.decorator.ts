import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlContextType } from '@nestjs/graphql';

export const CurrentUser = createParamDecorator(
  (data: unknown, context: ExecutionContext) => {
    try {
      if (context.getType<GqlContextType>() === 'graphql') {
        const gqlContext = context.getArgByIndex(2);
        return gqlContext?.req?.user;
      }
      return context.switchToHttp().getRequest().user;
    } catch (error) {
      return null;
    }
  },
);
