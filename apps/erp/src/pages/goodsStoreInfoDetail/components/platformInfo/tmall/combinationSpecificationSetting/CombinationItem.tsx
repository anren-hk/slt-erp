import { Flex, Form, InputNumber } from '@slt/base-ui';
import { CombinationSelect } from './CombinationSelect';

interface Props {
  disabled?: boolean;
  index: number;
  categoryId: string;
  disabledValues?: string[];
}

export const CombinationItem = (props: Props) => {
  const { index, disabled = false, categoryId, disabledValues } = props;

  return (
    <Flex gap={8}>
      <Form.Item className="!mb-0" name={[index, 'cspu']}>
        <CombinationSelect
          disabled={disabled}
          categoryId={categoryId}
          disabledValues={disabledValues}
        />
      </Form.Item>
      <Form.Item className="!mb-0" name={[index, 'size']}>
        <InputNumber className="!w-[100px]" min={1} max={999} precision={0} />
      </Form.Item>
    </Flex>
  );
};
