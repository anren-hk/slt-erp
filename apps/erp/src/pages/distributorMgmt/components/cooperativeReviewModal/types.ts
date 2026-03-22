import type { CommonRecord } from '@slt/base-utils';

export type CooperativeReviewModalProps = {
  id: string;
  record: CommonRecord;
  reload: () => void;
};
