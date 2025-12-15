import { Resolver, Query, Args } from '@nestjs/graphql';
import { StoreService } from '../store/store.service';
import { Item } from '../graphql';

@Resolver(() => Item)
export class ItemsResolver {
  constructor(private readonly storeService: StoreService) {}

  @Query(() => [Item], { description: 'Get all items, optionally filtered' })
  items(@Args('filter', { nullable: true }) filter?: string): Item[] {
    return this.storeService.findAllItems(filter);
  }
}
