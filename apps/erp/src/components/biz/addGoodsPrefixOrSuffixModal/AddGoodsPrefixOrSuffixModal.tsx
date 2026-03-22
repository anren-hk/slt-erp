import {
  Alert,
  ConfigForm,
  Flex,
  Form,
  Modal,
  msgInfo,
  msgSuccess,
  Typography,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { useMutation, type ReqFunc } from '@slt/net-query';
import { type BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { defaultEmptySelectMessage, GoodsCombineType } from '@slt/utils';
import type { BasicGoodsPageSkuDTO } from '@slt/services';
import { useMemo } from 'react';

type AddGoodsPrefixOrSuffixModalProps<D extends CommonRecord> = {
  initialValues?: Partial<D>;
  formItemList: FormItemConfigDTO[];
  tableRef: React.RefObject<BizTableRef<BasicGoodsPageSkuDTO>>;
  triggerText?: string;
  request: ReqFunc<boolean>;
  transformData: (data: D) => D | undefined;
  title?: string;
  goodsType?: GoodsCombineType;
};

const ADD_GOODS_FIX_ALERT =
  '商品名称限制在100字内，若批量添加前缀或后缀时商品名称超过100字，会自动截断超过100的部分';
const ADD_COMBINE_GOODS_FIX_ALERT =
  '组合商品名称限制在100字内，若批量添加前缀或后缀时组合商品名称超过100字，会自动截断超过100的部分';

/** 添加商品名称前后缀弹窗 */
export const AddGoodsPrefixOrSuffixModal = <D extends CommonRecord>(
  props: AddGoodsPrefixOrSuffixModalProps<D>,
) => {
  const {
    initialValues,
    formItemList,
    tableRef,
    triggerText = '添加商品名称前后缀',
    title,
    request,
    transformData,
    goodsType = GoodsCombineType.普通,
  } = props;
  const { mutate: mutateRequest } = useMutation(request);
  const [form] = Form.useForm<D>();
  const tips = useMemo(() => {
    return goodsType === GoodsCombineType.组合
      ? ADD_COMBINE_GOODS_FIX_ALERT
      : ADD_GOODS_FIX_ALERT;
  }, [goodsType]);

  const onBeforeTrigger = () => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
    if (!selectedRows?.length) {
      msgInfo(defaultEmptySelectMessage);
      return false;
    }

    form.resetFields();
    return true;
  };

  const onOk = async (close: () => void) => {
    try {
      const values = await form.validateFields();
      const params = transformData(values);
      if (!params) {
        return;
      }

      const { success } = await mutateRequest(params);
      if (success) {
        msgSuccess('修改成功');
        close();
        tableRef.current?.reload();
      }
    } catch (error) {
      // 不处理
    }
  };

  return (
    <Modal
      type="edit"
      size="m"
      title={title ?? '批量添加商品名称前后缀'}
      trigger={<Typography.Text>{triggerText}</Typography.Text>}
      onBeforeTrigger={onBeforeTrigger}
      onOk={onOk}
    >
      <Flex vertical className="h-full w-full">
        <Alert message={tips} type="info" />
        <Form
          className="mt-xl w-full"
          form={form}
          enableUnsavedWarning={false}
          initialValues={initialValues}
        >
          <ConfigForm
            className="w-full"
            gutter={8}
            proportion={2}
            list={formItemList}
          />
        </Form>
      </Flex>
    </Modal>
  );
};
