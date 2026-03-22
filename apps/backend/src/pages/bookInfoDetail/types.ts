import { IsVolume } from '@slt/utils';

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
