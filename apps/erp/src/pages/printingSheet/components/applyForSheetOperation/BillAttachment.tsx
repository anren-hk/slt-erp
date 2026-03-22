import { AttachmentUpload, Partition } from '@slt/base-ui';
import type { BillAttachmentProps } from './types';

/** 单据附件 */
export const BillAttachment = (props: BillAttachmentProps) => {
  const { value, type, onChange } = props;

  return (
    <AttachmentUpload
      maxCount={10}
      value={value}
      onChange={onChange}
      isView={type === 3}
    />
  );
};
