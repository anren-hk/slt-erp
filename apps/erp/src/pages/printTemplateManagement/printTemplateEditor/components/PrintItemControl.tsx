import { clsx } from 'clsx';
import { Button, CheckCircleOutlined, PlusCircleOutlined } from '@slt/base-ui';
import type { BasicFieldDTO } from '../types';

type Props = {
  list: BasicFieldDTO[];
  className?: string;
  /**添加打印项 */
  onClickPrintItem: (obj: BasicFieldDTO) => void;
  /**当前打印项是否被添加过 */
  checkPrintItemIsAdded?: (obj: BasicFieldDTO) => boolean;
};

/**基本信息控件 */
export const PrintItemControl = (props: Props) => {
  const { className, list, onClickPrintItem, checkPrintItemIsAdded } = props;

  if (list?.length > 0) {
    return list.map((item) => {
      return (
        <Button
          key={item.value}
          className={clsx('mb-sm flex w-full justify-between px-xs', className)}
          onClick={() => onClickPrintItem(item)}
        >
          <div className="flex w-full items-center justify-between">
            <div className="whitespace-pre-wrap text-left">{item.label}</div>
            <div>
              {checkPrintItemIsAdded?.(item) ? (
                <CheckCircleOutlined
                  className="mr-xxs text-success"
                  title="已添加"
                />
              ) : null}
              <PlusCircleOutlined
                title="添加组件"
                className="cursor-pointer text-[#1890ff]"
              />
            </div>
          </div>
        </Button>
      );
    });
  }
};
