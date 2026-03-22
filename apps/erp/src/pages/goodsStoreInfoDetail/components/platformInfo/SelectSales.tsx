import {
  Checkbox,
  Flex,
  Modal,
  Typography,
  type CheckboxOptionType,
} from '@slt/base-ui';

interface Props {
  options: CheckboxOptionType<string>[];
  onResetSku: (newVal: string[]) => void;
  value?: string[];
  onChange?: (value: string[]) => void;
}
export const SelectSales = (props: Props) => {
  const { options, value, onResetSku, onChange } = props;

  const handleChange = (checkedValue: string[]) => {
    let isAdd: boolean;

    if ((value?.length ?? 0) < checkedValue.length) {
      isAdd = true;
    } else {
      isAdd = false;
    }

    Modal.confirm({
      title: '温馨提示',
      icon: null,
      content: (
        <Flex vertical>
          <Typography.Text>
            {isAdd ? '确认勾选该销售属性？' : '确认取消勾选该销售属性？'}
          </Typography.Text>
          <Typography.Text type="secondary">
            {isAdd
              ? '勾选后，系统将重新根据销售属性加载规格信息。'
              : '取消勾选后，系统将重新根据销售属性加载规格信息。'}
          </Typography.Text>
        </Flex>
      ),
      onOk: () => {
        onChange?.(checkedValue);
        onResetSku(checkedValue);
      },
    });
  };

  return (
    <Checkbox.Group options={options} value={value} onChange={handleChange} />
  );
};
