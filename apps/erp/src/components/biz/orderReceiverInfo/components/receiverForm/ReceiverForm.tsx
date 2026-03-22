import { Button, ConfigForm, Flex, Form } from '@slt/base-ui';
import { getReceiverConfigs } from './formConfig';
import type { ReceiverFormProps } from '../../types';

export const ReceiverForm = (props: ReceiverFormProps) => {
  const {
    type,
    form,
    isLoading,
    addressCascaderRef,
    handleSave,
    handleCancel,
    handleAddressRecognitionEcho,
  } = props;

  return (
    <Flex className="pt-sm" vertical>
      <Form
        name="receiverForm"
        labelWidth={70}
        form={form}
        enableUnsavedWarning={false}
      >
        <Flex vertical>
          <ConfigForm
            proportion={3}
            isShowAll
            list={getReceiverConfigs({
              type,
              addressCascaderRef,
              handleAddressRecognitionEcho,
            })}
          />
        </Flex>
      </Form>
      <Flex gap={12} className="py-sm">
        <Button onClick={handleCancel}>取消</Button>
        <Button type="primary" onClick={handleSave} loading={isLoading}>
          保存
        </Button>
      </Flex>
    </Flex>
  );
};
