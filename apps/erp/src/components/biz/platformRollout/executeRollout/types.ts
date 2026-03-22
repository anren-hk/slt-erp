import type { CommonRecord } from '@slt/base-utils';

export type ExecuteRolloutModalRef = {
  begin?: (values: CommonRecord) => void;
  showModal: () => void;
};
