import { IsVolume } from '@slt/utils';

/**
 *  图书关联标品状态
 * 1 审核通过 0 待审核 2 审核未通过  3 标品变更审核通过
 */
export enum BooksState {
  审核通过 = 1,
  待审核 = 0,
  审核未通过 = 2,
  标品变更审核通过 = 3,
}

export const isVolumeOptions = [
  {
    label: '否',
    value: IsVolume.否,
  },
  {
    label: '是',
    value: IsVolume.是,
  },
];

export type VolumeInfo = {
  booksIsbn?: string;
  volumeName?: string;
  volumeNo?: string;
  id: string;
};

export type SelectedBookDTO = {
  id: string;
  isbn: string;
  name: string;
  bookState?: BooksState;
  auditReason?: string;
};

/**是否同步到铺货资料 */
export enum MatchingPlatformDistributionSku {
  未同步 = 0,
  已同步 = 1,
}
