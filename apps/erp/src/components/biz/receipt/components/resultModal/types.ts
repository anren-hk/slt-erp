import type { CheckResultDTO } from '@slt/services';
import type { CheckRecordDTO } from '../../types';

export type ResultModalProps = {
  title: string;
  visible: boolean;
  /**单据删除结果 */
  resultList: CheckResultDTO[] | null;
  /**关闭弹窗 */
  handleClose: () => void;
  /**前往删除-带参新开单据列表页面 */
  handleLink: (record: CheckRecordDTO) => void;
};
