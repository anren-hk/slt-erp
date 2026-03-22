import type { RefObject } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import type { ChannelPlatformSelectInputDTO } from '@slt/services';

export type DownloadStandardTemplateProps = {
  currentChannelPlatform?: ChannelPlatformSelectInputDTO;
  onReload: () => void;
};

export type BatchEditTemplateProps = {
  tableRef: RefObject<BizTableRef<CommonRecord>>;
  onReload: () => void;
};
