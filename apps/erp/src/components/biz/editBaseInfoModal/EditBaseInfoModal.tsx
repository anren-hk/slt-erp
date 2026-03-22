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
import { defaultEmptySelectMessage } from '@slt/utils';
import type {
  BasicModifyBaseInfoParams,
  BatchOperationResultVO,
} from '@slt/services';

export const EDIT_BASIC_INFO_ALERT = '批量修改时，字段为空值视为不修改';

type EditBaseInfoModalProps<D extends CommonRecord> = {
  formItemList: FormItemConfigDTO[];
  tableRef: React.RefObject<BizTableRef<D>>;
  request: ReqFunc<BatchOperationResultVO>;
  transformData: (
    data: EditBaseInfoModalFormFields,
  ) => BasicModifyBaseInfoParams | undefined;
};

export type EditBaseInfoModalFormFields = {
  /**
   * 选品市场分类
   */
  bookCategoryId?: {
    key: string;
    title: string;
  };
  /**
   * 商家自建分类
   */
  categoryCode?: {
    label: string;
    value: string;
  };
  /** 商品税率 */
  taxRate?: number;
  /**商品备注 */
  goodsRemarks?: string;
};

/** 修改基本信息弹窗 */
export const EditBaseInfoModal = <D extends CommonRecord>(
  props: EditBaseInfoModalProps<D>,
) => {
  const { formItemList, tableRef, request, transformData } = props;
  const { mutate: mutateRequest } = useMutation(request);

  const [form] = Form.useForm<D>();

  const onBeforeTrigger = () => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;
    if (!selectedRowKeys?.length) {
      msgInfo(defaultEmptySelectMessage);
      return false;
    }

    form.resetFields();
    return true;
  };

  const onOk = (close: () => void) => {
    const values = form.getFieldsValue();
    const params = transformData(values);
    if (!params) {
      return;
    }

    mutateRequest(params)
      .then((res) => {
        if (res.success) {
          msgSuccess('修改成功');
          close();
          tableRef.current?.reload();
        }
      })
      .catch(() => {
        return;
      });
  };

  return (
    <Modal
      type="edit"
      size="l"
      title="批量修改基本信息"
      trigger={<Typography.Text>修改基本信息</Typography.Text>}
      onBeforeTrigger={onBeforeTrigger}
      onOk={onOk}
    >
      <Flex vertical className="h-full w-full">
        <Alert showIcon message={EDIT_BASIC_INFO_ALERT} type="info" />
        <Form
          className="mt-base w-full"
          form={form}
          enableUnsavedWarning={false}
          mbSize="small"
        >
          <ConfigForm
            className="w-full"
            gutter={36}
            proportion={2}
            list={formItemList}
          />
        </Form>
      </Flex>
    </Modal>
  );
};
