import type {
  PublisherAccountInfoBO,
  PublisherBaseInfoBO,
  PublisherContactInfoBO,
} from '@slt/services';

export type PublisherManagementListDTO = PublisherBaseInfoBO &
  PublisherContactInfoBO &
  PublisherAccountInfoBO & { id: string };
