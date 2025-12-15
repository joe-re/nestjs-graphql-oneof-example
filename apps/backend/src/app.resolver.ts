import { Query, Resolver } from '@nestjs/graphql';

@Resolver()
export class AppResolver {
  @Query('ping')
  ping(): string {
    return 'pong';
  }
}
