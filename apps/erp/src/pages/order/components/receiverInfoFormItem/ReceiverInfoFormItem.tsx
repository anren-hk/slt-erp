import { useCallback } from 'react';
import { Form, LocalSearchSelect, type FormInstance } from '@slt/base-ui';
import { BatchInputQuery } from '@slt/biz-ui';
import { AddressInputSelectModal } from '@/components/biz';
import {
  addressLevel,
  receiverInfoOptions,
} from '../../orderManagement/constants';
import type { QueryFormValues } from '../../orderManagement/types';

type Props = {
  form: FormInstance<QueryFormValues>;
};

/**买家账号、手机号、收货人、省、市、区  */
export const ReceiverInfoFormItem = (props: Props) => {
  const { form } = props;

  const receiverInfoType = Form.useWatch('receiverInfoType', form);

  const onSelectChange = useCallback(() => {
    form.setFieldsValue({
      receiverInfoValue: undefined,
      receiverAddressValue: undefined,
    });
  }, [form]);

  return (
    <>
      <Form.Item
        label=""
        name="receiverInfoType"
        initialValue="buyerNickList"
        wrapperCol={{ span: 24 }}
      >
        <LocalSearchSelect
          options={receiverInfoOptions}
          placeholder="请选择"
          onChange={onSelectChange}
        />
      </Form.Item>
      {['provinceList', 'cityList', 'areaList'].includes(receiverInfoType) ? (
        /**省、市、区  */
        <Form.Item
          label=""
          name="receiverAddressValue"
          wrapperCol={{ span: 24 }}
        >
          <AddressInputSelectModal
            level={addressLevel[receiverInfoType as keyof typeof addressLevel]}
          />
        </Form.Item>
      ) : (
        /**买家账号、手机号、收货人*/
        <BatchInputQuery
          form={form}
          formItemProps={{
            label: '',
            name: 'receiverInfoValue',
          }}
        />
      )}
    </>
  );
};
