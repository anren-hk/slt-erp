import type { TagProps } from '@slt/base-ui';
import { CooperativeStatusEnum } from './enum';

type CooperativeStatusIconData = {
  iconfontName: string;
  tagColor: TagProps['color'];
};

export const cooperativeStatusIconMap: Record<
  CooperativeStatusEnum,
  CooperativeStatusIconData
> = {
  [CooperativeStatusEnum['未合作']]: {
    iconfontName: 'Badge_grey',
    tagColor: 'default',
  },
  [CooperativeStatusEnum['待授权']]: {
    iconfontName: 'Badge_yellow',
    tagColor: 'orange',
  },
  [CooperativeStatusEnum['待审核']]: {
    iconfontName: 'Badge_blue',
    tagColor: 'blue',
  },
  [CooperativeStatusEnum['已合作']]: {
    iconfontName: 'Badge_green',
    tagColor: 'green',
  },
};
