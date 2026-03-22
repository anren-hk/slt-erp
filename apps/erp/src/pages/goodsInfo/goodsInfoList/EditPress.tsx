import {
  Alert,
  ConfigForm,
  Flex,
  Form,
  Modal,
  msgInfo,
  msgSuccess,
  Typography,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsBatchUpdatePublisher,
  bossBookPublisherSelectInput,
  OfficialGoodsType,
  type BasicGoodsPageSkuDTO,
} from '@slt/services';
import { type BizTableRef } from '@slt/biz-ui';
import { defaultEmptySelectMessage } from '@slt/utils';

type Props = {
  tableRef: React.RefObject<BizTableRef<BasicGoodsPageSkuDTO>>;
  /** 是否是商品维度 */
  isGoodsDimension?: boolean;
};

type FormItems = {
  publisherId: string;
};

const EDIT_PRESS_ALERT =
  '注：仅准图书商品支持修改出版社，图书商品需申请变更标品信息';

/** 修改出版社弹窗 */
export const EditPressModal = (props: Props) => {
  const { tableRef, isGoodsDimension } = props;
  const [form] = Form.useForm<FormItems>();
  const { mutate: mutateBasicGoodsBatchUpdatePress } = useMutation(
    basicGoodsBatchUpdatePublisher,
  );

  const onOk = async (close: () => void) => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows || [];
    const key = isGoodsDimension ? 'id' : 'goodsId';
    const selectedRowKeys = selectedRows
      .filter((item) => item.goodsTypeId === OfficialGoodsType.准图书)
      .map((item) => item[key]);

    if (selectedRowKeys?.length) {
      const { publisherId } = await form.validateFields();
      mutateBasicGoodsBatchUpdatePress({
        spuIdList: selectedRowKeys,
        publisherId,
      })
        .then((res) => {
          if (res.success) {
            msgSuccess('修改成功');
            tableRef.current?.reload();
            close();
          }
        })
        .catch(() => {
          return;
        });
    }
  };

  const onBeforeTrigger = () => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows || [];
    if (!selectedRows?.length) {
      msgInfo(defaultEmptySelectMessage);
      return false;
    }

    const selectedRowTypes = selectedRows.filter(
      (item) => item.goodsTypeId === OfficialGoodsType.准图书,
    );
    if (!selectedRowTypes?.length) {
      msgInfo('仅准图书商品支持修改出版社');
      return false;
    }

    form.resetFields();
    return true;
  };

  return (
    <Modal
      type="edit"
      size="l"
      title="批量修改出版社"
      trigger={<Typography.Text>修改出版社</Typography.Text>}
      onBeforeTrigger={onBeforeTrigger}
      onOk={onOk}
    >
      <Flex vertical className="h-full w-full">
        <Alert showIcon message={EDIT_PRESS_ALERT} type="info" />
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
            list={[
              {
                formItemProps: {
                  label: '出版社',
                  name: 'publisherId',
                },
                key: 'publisherId',
                type: 'apiSelect',
                fieldProps: {
                  placeholder: '请选择出版社',
                  allowClear: false,
                  request: bossBookPublisherSelectInput,
                },
              },
            ]}
          />
        </Form>
      </Flex>
    </Modal>
  );
};
