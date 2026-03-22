import { Flex, Form, Input, Select } from '@slt/base-ui';
import { ShopNameEnum, shopNameMap } from '../../utils';

interface Props {
  value?: number;
  onChange?: (value: number) => void;
}

export const ShopNameSelect = (props: Props) => {
  const { value, onChange } = props;

  return (
    <Flex>
      <Select
        className="flex-1"
        placeholder="请选择"
        value={value}
        onChange={onChange}
        options={shopNameMap}
      />
      {value === ShopNameEnum.CustomName ? (
        <Form.Item
          className="m-0 flex-1"
          name={['dockingConfig', 'isUseFixedShopName', 'userDefinedShopName']}
          initialValue="书链通分销"
          rules={[{ required: true, message: '请输入名称' }]}
        >
          <Input placeholder="请输入名称" maxLength={50} showCount />
        </Form.Item>
      ) : (
        <div className="flex-1" />
      )}
    </Flex>
  );
};
