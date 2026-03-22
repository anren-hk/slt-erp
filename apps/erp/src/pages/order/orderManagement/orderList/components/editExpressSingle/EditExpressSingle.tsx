import {
  useCallback,
  useMemo,
  useState,
  forwardRef,
  useImperativeHandle,
} from 'react';
import {
  Col,
  CopyOutlined,
  EditOutlined,
  Flex,
  Form,
  Modal,
  msgSuccess,
  Radio,
  Row,
  Typography,
  TypographyV2,
  useAuthProps,
} from '@slt/base-ui';
import { copyToClipboard } from '@slt/base-utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  omsOrderModifyLogistics,
  omsSaleOrderLogisticsCompanyListForFareCost,
  type SaleOrderLogisticsCompanyListForFareCostDTO,
} from '@slt/services';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

export interface EditExpressSingleRef {
  show: (payload: {
    orderId: string;
    logisticName?: string;
    logisticNo?: string;
    onReload?: () => void;
    onSaveCallback?: (
      obj?: SaleOrderLogisticsCompanyListForFareCostDTO,
    ) => void;
  }) => void;
}

type Props = {
  /**订单id */
  orderId: string;
  /**物流公司 */
  logisticName?: string;
  /**物流单号 */
  logisticNo?: string;
  authId?: string;
  /**编辑 */
  editable?: boolean;
  /**复制 */
  copyable?: boolean;
  /**刷新 */
  onReload?: () => void;
  onSaveCallback?: (obj?: SaleOrderLogisticsCompanyListForFareCostDTO) => void;
  /**隐藏触发器（图标等） */
  hideTrigger?: boolean;
};

/**列表单个修改物流公司 */
export const EditExpressSingle = forwardRef<EditExpressSingleRef, Props>(
  (props: Props, ref) => {
    const {
      orderId,
      logisticName = '',
      logisticNo = '',
      authId,
      editable = true,
      copyable = false,
      onReload,
      onSaveCallback,
      hideTrigger,
    } = props;
    const [visible, setVisible] = useState(false);
    const [override, setOverride] = useState<{
      orderId: string;
      logisticName?: string;
      logisticNo?: string;
      onReload?: () => void;
      onSaveCallback?: (
        obj?: SaleOrderLogisticsCompanyListForFareCostDTO,
      ) => void;
    }>();

    const [form] = Form.useForm<{ logisticsId: string }>();

    const { mutate: changeLogistics, isMutating } = useMutation(
      omsOrderModifyLogistics,
    );

    const { data: userLogisticsList = [] } = useQuery(
      omsSaleOrderLogisticsCompanyListForFareCost({
        saleOrderId: override?.orderId ?? orderId,
      }),
      {
        queryOptions: {
          enabled: visible && !!(override?.orderId ?? orderId),
        },
      },
    );

    const { openTab } = useOpenTab();
    const { hasAuth } = useAuthProps({
      authId: authId,
    });

    const currentLogisticName = override?.logisticName ?? logisticName;
    const currentLogisticNo = override?.logisticNo ?? logisticNo;
    const contentText = useMemo(
      () =>
        currentLogisticNo
          ? `${currentLogisticName} ${currentLogisticNo}`
          : currentLogisticName,
      [currentLogisticName, currentLogisticNo],
    );

    const showModal = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();
      setVisible(true);
    }, []);

    const handleCancel = useCallback(() => {
      form.resetFields();
      setVisible(false);
      setOverride(undefined);
    }, [form]);

    const handleOk = useCallback(() => {
      void form.validateFields().then(async (values) => {
        const { logisticsId } = values;
        const params = {
          modifyType: 2,
          orderRangeType: 2,
          pageQuery: { saleOrderIdList: [override?.orderId ?? orderId] },
          logisticsId,
        };
        const res = await changeLogistics(params);
        if (res.success && res.data?.allSuccess) {
          msgSuccess('操作成功');
          handleCancel();
          onReload?.();
          const cb = override?.onSaveCallback ?? onSaveCallback;
          if (cb) {
            const result = userLogisticsList.find(
              (item) => item.logisticsId === logisticsId,
            );
            cb(result);
          }
        }
      });
    }, [
      changeLogistics,
      form,
      handleCancel,
      onReload,
      onSaveCallback,
      orderId,
      userLogisticsList,
      override,
    ]);

    const linkToUserLogistics = useCallback(() => {
      openTab(routerMap.userLogistics.route);
    }, [openTab]);

    const handleCopy = useCallback(() => {
      void copyToClipboard(contentText);
      msgSuccess('复制成功');
    }, [contentText]);

    useImperativeHandle(ref, () => ({
      show: (payload) => {
        setOverride({
          orderId: payload.orderId,
          logisticName: payload.logisticName,
          logisticNo: payload.logisticNo,
          onReload: payload.onReload,
          onSaveCallback: payload.onSaveCallback,
        });
        setVisible(true);
      },
    }));

    return (
      <>
        <Flex className={`${hideTrigger ? 'hidden' : 'w-full'}`}>
          {contentText ? (
            <TypographyV2.Text
              ellipsis
              title={contentText}
              wrapClassName="!w-auto truncate"
            >
              {contentText}
            </TypographyV2.Text>
          ) : (
            '-'
          )}
          {editable && hasAuth && !hideTrigger ? (
            <EditOutlined
              title="修改物流"
              className="ml-xxs cursor-pointer text-primary"
              onClick={showModal}
            />
          ) : null}
          {copyable && !hideTrigger ? (
            <CopyOutlined
              title="复制"
              onClick={handleCopy}
              className="ml-[4px] cursor-copy text-info-active"
            />
          ) : null}
        </Flex>
        <Modal
          type="edit"
          size="s"
          title="修改物流"
          destroyOnClose
          open={visible}
          confirmLoading={isMutating}
          onCancel={handleCancel}
          onOk={handleOk}
        >
          <Form
            enableUnsavedWarning={false}
            name="1761125633"
            form={form}
            className="min-h-[260px]"
            layout="vertical"
          >
            <Flex className="my-sm">
              <Typography.Text>手动选择指定快递公司</Typography.Text>
              <Typography.Link className="ml-sm" onClick={linkToUserLogistics}>
                新增快递公司
              </Typography.Link>
            </Flex>
            <Form.Item
              label=""
              name="logisticsId"
              rules={[{ required: true, message: '请选择物流公司' }]}
            >
              <Radio.Group>
                <Row>
                  {userLogisticsList?.length > 0
                    ? userLogisticsList?.map((item) => {
                        return (
                          <Col
                            key={item.logisticsId}
                            span={12}
                            className="mb-xs"
                          >
                            <Radio value={item.logisticsId}>
                              {item.logisticsName}
                              {item?.fareTemplateId ? (
                                <TypographyV2.Text className="pl-sm text-text-secondary">
                                  预估运费
                                  <span className="text-orange-6">
                                    ￥{item?.freight || '-'}
                                  </span>
                                </TypographyV2.Text>
                              ) : null}
                            </Radio>
                          </Col>
                        );
                      })
                    : null}
                </Row>
              </Radio.Group>
            </Form.Item>
          </Form>
        </Modal>
      </>
    );
  },
);
