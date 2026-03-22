import type { ResourceType } from '@slt/utils';

export interface ResourceListDTO {
  title: string;
  key: string;
  extra: Extra;
  children: ResourceListDTO[];
}

interface Extra {
  moduleNo: string;
  type: ResourceType;
  iconCode?: string;
}
