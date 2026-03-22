import { AttachmentUpload, Partition } from '@slt/base-ui';
import type { BillAttachmentProps } from './types';

/** 单据附件 */
export const BillAttachment = (props: BillAttachmentProps) => {
  const { id, value, onChange } = props;

  return (
    <Partition title="单据附件" id={id}>
      <AttachmentUpload
        maxCount={10}
        value={value}
        onChange={onChange}
        isView
      />
    </Partition>
  );
};
