import { Test, TestingModule } from '@nestjs/testing';
import { ItemsResolver } from './items.resolver';
import { StoreService } from '../store/store.service';
import { Item } from '../graphql/index';

describe('ItemsResolver', () => {
  let resolver: ItemsResolver;
  let storeService: StoreService;

  const mockItems: Item[] = [
    { id: 'item-1', sku: 'SKU-001', barcode: '4901234567890', name: 'Wireless Mouse' },
    { id: 'item-2', sku: 'SKU-002', barcode: '4901234567891', name: 'Mechanical Keyboard' },
  ];

  const mockStoreService = {
    findAllItems: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ItemsResolver,
        {
          provide: StoreService,
          useValue: mockStoreService,
        },
      ],
    }).compile();

    resolver = module.get<ItemsResolver>(ItemsResolver);
    storeService = module.get<StoreService>(StoreService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(resolver).toBeDefined();
  });

  describe('items', () => {
    it('should return all items when no filter provided', () => {
      mockStoreService.findAllItems.mockReturnValue(mockItems);

      const result = resolver.items();

      expect(storeService.findAllItems).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockItems);
    });

    it('should return filtered items when filter provided', () => {
      const filteredItems = [mockItems[0]];
      mockStoreService.findAllItems.mockReturnValue(filteredItems);

      const result = resolver.items('Mouse');

      expect(storeService.findAllItems).toHaveBeenCalledWith('Mouse');
      expect(result).toEqual(filteredItems);
    });

    it('should return empty array when no items match', () => {
      mockStoreService.findAllItems.mockReturnValue([]);

      const result = resolver.items('nonexistent');

      expect(storeService.findAllItems).toHaveBeenCalledWith('nonexistent');
      expect(result).toEqual([]);
    });
  });
});
