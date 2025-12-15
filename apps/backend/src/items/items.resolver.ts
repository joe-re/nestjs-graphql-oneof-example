import { Resolver, Query, Args } from '@nestjs/graphql';
import { StoreService } from '../store/store.service';
import { Item } from '../graphql';

@Resolver('Item')
export class ItemsResolver {
  constructor(private readonly storeService: StoreService) {}

  @Query('items')
  findAll(@Args('filter') filter?: string): Item[] {
    return this.storeService.findAllItems(filter);
  }
}
