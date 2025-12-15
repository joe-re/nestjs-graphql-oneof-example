import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { DirectiveLocation, GraphQLDirective } from 'graphql';
import { join } from 'path';
import { AppResolver } from './app.resolver';
import { StoreService } from './store/store.service';
import { ItemsResolver } from './items/items.resolver';
import { CartResolver } from './cart/cart.resolver';
import { oneOfValidationRule } from './graphql/plugins';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      buildSchemaOptions: {
        directives: [
          new GraphQLDirective({
            name: 'oneOf',
            locations: [DirectiveLocation.INPUT_OBJECT],
          }),
        ],
      },
      // Apollo Server 4 uses Apollo Sandbox by default in non-production environments.
      // The deprecated 'playground' option is removed in favor of the default Sandbox behavior.
      // Introspection is enabled for non-production environments.
      introspection: process.env.NODE_ENV !== 'production',
      validationRules: [oneOfValidationRule],
    }),
  ],
  providers: [AppResolver, StoreService, ItemsResolver, CartResolver],
})
export class AppModule {}
