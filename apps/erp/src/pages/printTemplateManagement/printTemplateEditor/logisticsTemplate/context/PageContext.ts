import type { FormInstance } from '@slt/base-ui';
import { createCtx } from '@slt/utils';
import type { Printers } from '@/hooks/bizHooks/print/useLocalPrinterList';
import type {
  ControlInfo,
  TemplateInfo,
  FormValues,
  GoodsGroupInfoDTO,
} from '../../types';
import type { TemplateFieldInfoDTO } from '@slt/services';

export interface LogisticsTemplateContext {
  form: FormInstance | undefined;
  /**模板信息 */
  templateInfo: TemplateInfo;
  /**模板字段配置项 */
  templateFieldInfo: TemplateFieldInfoDTO;
  /**控件list */
  controlList: ControlInfo[];
  /**当前激活控件id */
  currentId: string;
  /**本地打印机列表 */
  printerList?: Printers[];
  /**商品组合打印项配置 */
  goodsGroupInfo?: GoodsGroupInfoDTO;
  /**刷新打印机列表 */
  onRefreshPrinter: () => void;
  /**表单form变化*/
  onValuesChange: (values: FormValues) => void;
  /**选中当前控件 */
  setCurrentId: (id?: string) => void;
  /**控件属性值改变 */
  onAttributeChange: (id: string, values: ControlInfo) => void;
  /**添加控件 */
  onAddControl: (values: ControlInfo) => void;
  /**删除控件 */
  onDeleteControl: (id: string) => void;
  /**更新商品组合打印项配置 */
  updateGoodsDetailInfo: (obj: GoodsGroupInfoDTO) => void;
}

const [useLogisticsTemplateContext, LogisticsTemplateContextProvider] =
  createCtx<LogisticsTemplateContext>();

export { useLogisticsTemplateContext, LogisticsTemplateContextProvider };
