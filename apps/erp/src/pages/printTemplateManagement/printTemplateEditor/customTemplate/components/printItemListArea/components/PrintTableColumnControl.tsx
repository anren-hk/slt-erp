import { Button, CheckCircleOutlined, PlusCircleOutlined } from '@slt/base-ui';
import type { BasicFieldDTO } from '../../../../types';

type Props = {
  list: BasicFieldDTO[];
  /**添加/删除表格列 */
  onClickTableColumnsItem: (obj: BasicFieldDTO) => void;
  /**当前列是否被添加过 */
  checkTableColumnsIsAdded: (id: string) => boolean;
};

/**商品表格信息控件 */
export const PrintTableColumnControl = (props: Props) => {
  const { list, onClickTableColumnsItem, checkTableColumnsIsAdded } = props;

  if (list?.length > 0) {
    return (
      <div>
        {list.map((item) => {
          return (
            <Button
              key={item.value}
              className="mb-sm flex w-full justify-between px-xs"
              onClick={() => onClickTableColumnsItem(item)}
            >
              <div className="flex w-full items-center justify-between">
                <div className="whitespace-pre-wrap text-left">
                  {item.label}
                </div>
                <div>
                  {checkTableColumnsIsAdded(item.value) ? (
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
        })}
      </div>
    );
  }
};
