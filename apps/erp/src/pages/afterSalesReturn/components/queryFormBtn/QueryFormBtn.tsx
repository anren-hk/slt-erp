import { Button, Flex, Space } from '@slt/base-ui';

type QueryFormBtnProps = {
  /**查询 */
  onQuery?: () => void;
  /**重置 */
  onReset?: () => void;
  /**生成方案 */
  onSaveQuery?: () => void;
};

export const QueryFormBtn = (props: QueryFormBtnProps) => {
  const { onQuery, onReset, onSaveQuery } = props;
  return (
    <Flex className="w-auto justify-end border-t border-border p-xs">
      <Space>
        {/* <Button size="small" onClick={onSaveQuery}>
          生成方案
        </Button> */}
        <Button onClick={onReset}>重置</Button>
        <Button type="primary" onClick={onQuery}>
          查询
        </Button>
      </Space>
    </Flex>
  );
};
