import { Query, Resolver } from '@nestjs/graphql';

@Resolver()
export class AppResolver {
  @Query(() => String, { description: 'Health check endpoint' })
  ping(): string {
    return 'pong';
  }
}
