import { Resolver, Query, Args } from '@nestjs/graphql';
import { StoreService, Item } from '../store/store.service';

@Resolver('Item')
export class ItemsResolver {
  constructor(private readonly storeService: StoreService) {}

  @Query('items')
  findAll(@Args('filter') filter?: string): Item[] {
    return this.storeService.findAllItems(filter);
  }
}
