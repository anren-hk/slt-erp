import { Space } from '@slt/base-ui';
import DownloadBtn from './Download';
import BulkEditBtn from './BulkEdit';
import type { TTableType } from '../types';

function LeftToolbar({ tableRef }: { tableRef: TTableType }) {
  return (
    <Space>
      <DownloadBtn tableRef={tableRef} />
      <BulkEditBtn tableRef={tableRef} />
    </Space>
  );
}

export default LeftToolbar;
