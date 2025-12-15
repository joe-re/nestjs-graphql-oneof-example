import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { AppResolver } from './app.resolver';
import { StoreService } from './store/store.service';
import { ItemsResolver } from './items/items.resolver';
import { CartResolver } from './cart/cart.resolver';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      typePaths: [join(__dirname, '**/*.graphql')],
      definitions: {
        path: join(__dirname, 'graphql.ts'),
        outputAs: 'class',
      },
      playground: process.env.NODE_ENV !== 'production',
      introspection: process.env.NODE_ENV !== 'production',
    }),
  ],
  providers: [AppResolver, StoreService, ItemsResolver, CartResolver],
})
export class AppModule {}
