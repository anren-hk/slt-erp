import { useCallback, useState, forwardRef, useImperativeHandle } from 'react';
import { OrderStrategyType } from '@/components/biz/strategyForm/configs';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Button,
  Col,
  Flex,
  Form,
  Modal,
  msgWarn,
  Radio,
  Row,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { batchOperationConfirm } from '@slt/biz-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  omsOrderModifyLogistics,
  tmsUserLogisticsSelectList,
  type SaleOrderPageDTO,
} from '@slt/services';
import { createStyles } from 'antd-style';

type EditExpressFormValues = {
  orderRangeType: number;
  modifyType: number;
};

interface IProps {
  tableRef: React.RefObject<BizTableRef<any>>;
  hideTrigger?: boolean;
}

type Props = {
  authId?: string;
  btnText?: string;
  /**查询条件 */
  queryParams: CommonRecord;
  /**刷新 */
  onReload: () => void;
} & IProps;

export interface EditExpressRef {
  show: (rows?: any[]) => void;
}

/**批量修改物流公司 */
export const EditExpress = forwardRef<EditExpressRef, Props>((props, ref) => {
  const { authId, queryParams, btnText, tableRef, onReload, hideTrigger } =
    props;
  const [visible, setVisible] = useState(false);
  const [selectedNum, setSelectedNum] = useState(0);
  const [currentRowIds, setCurrentRowIds] = useState<string[] | undefined>(
    undefined,
  );

  const { styles } = useStyles();

  const { mutate: changeLogistics, isMutating } = useMutation(
    omsOrderModifyLogistics,
  );
  const { data: userLogisticsList = [] } = useQuery(
    tmsUserLogisticsSelectList(),
    {
      queryOptions: {
        enabled: visible,
      },
    },
  );

  const [form] = Form.useForm<EditExpressFormValues>();

  const { openTab } = useOpenTab();

  const show = useCallback(
    (rows?: SaleOrderPageDTO[]) => {
      let selectedIds: string[] = [];
      if (rows) {
        selectedIds = rows.map((r) => r.id);
        setCurrentRowIds(selectedIds);
      } else {
        const { selectedRowKeys = [] } =
          tableRef?.current?.getSelectedRows() || {};
        selectedIds = selectedRowKeys;
        setCurrentRowIds(undefined);
      }

      setVisible(true);
      setSelectedNum(selectedIds.length);
    },
    [tableRef],
  );

  useImperativeHandle(ref, () => ({
    show,
  }));

  const handleCancel = () => {
    form.resetFields();
    setVisible(false);
    setSelectedNum(0);
    setCurrentRowIds(undefined);
  };

  const handleOk = () => {
    void form.validateFields().then(async (values) => {
      const { orderRangeType, modifyType } = values;
      const { selectedRowKeys = [] } =
        tableRef?.current?.getSelectedRows() || {};

      const finalSelectedIds = currentRowIds || selectedRowKeys;

      if (orderRangeType === 1 && !finalSelectedIds?.length) {
        msgWarn('请先勾选订单');
        return;
      }

      const params = {
        orderRangeType,
        saleOrderIdList: orderRangeType === 1 ? finalSelectedIds : undefined,
        pageQuery:
          orderRangeType === 2
            ? { ...queryParams, page: undefined, pageSize: undefined }
            : undefined,
        modifyType: modifyType === 1 ? 1 : 2, //1:按照智能快递策略重算快递，其他则是指定快递公司
        logisticsId: modifyType !== 1 ? String(modifyType) : undefined,
      };

      const res = await changeLogistics(params);
      if (res.success) {
        handleCancel();
        batchOperationConfirm({
          response: res,
          tableId: 'batchOperateResultList',
          copyKey: 'key',
          reload: onReload,
          getTableColumns: () => [
            {
              title: '订单号',
              key: 'key',
              dataIndex: 'key',
              width: '40%',
            },
            {
              title: '失败原因',
              key: 'failReason',
              dataIndex: 'failReason',
              width: '50%',
            },
          ],
        });
      }
    });
  };

  const linkToOrderStrategy = useCallback(() => {
    openTab(routerMap.orderStrategy.route, {
      search: {
        activeKey: OrderStrategyType['智能快递策略'],
      },
    });
  }, [openTab]);

  const linkToUserLogistics = useCallback(() => {
    openTab(routerMap.userLogistics.route);
  }, [openTab]);

  return (
    <>
      {!hideTrigger ? (
        btnText ? (
          <Button onClick={() => show()} authId={authId}>
            {btnText}
          </Button>
        ) : (
          <Typography.Link onClick={() => show()} authId={authId}>
            修改物流
          </Typography.Link>
        )
      ) : null}
      <Modal
        type="edit"
        size="s"
        title="修改物流"
        open={visible}
        confirmLoading={isMutating}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Form
          enableUnsavedWarning={false}
          name="editExpress"
          form={form}
          className="min-h-[260px]"
          layout="vertical"
        >
          <Form.Item
            label="订单范围"
            name="orderRangeType"
            rules={[{ required: true, message: '请选择订单范围' }]}
            initialValue={1}
            className={styles.range_form_item}
          >
            <Radio.Group>
              <Radio value={1}>
                选中的订单（
                <span className="text-error">{selectedNum}</span>）
              </Radio>
              <Radio value={2}>符合当前查询条件的订单</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label="操作类型"
            name="modifyType"
            rules={[{ required: true, message: '请选择' }]}
            initialValue={1}
          >
            <Radio.Group>
              <Radio value={1}>
                按照
                <Typography.Link onClick={linkToOrderStrategy}>
                  智能快递策略
                </Typography.Link>
                重算快递
              </Radio>
              <Flex className="my-sm">
                <Typography.Text>手动选择指定快递公司</Typography.Text>
                <Typography.Link
                  className="ml-sm"
                  onClick={linkToUserLogistics}
                >
                  新增快递公司
                </Typography.Link>
              </Flex>
              <Row>
                {userLogisticsList?.length > 0
                  ? userLogisticsList?.map(
                      (item: { key: string; value: string }) => {
                        return (
                          <Col key={item.value} span={6} className="mb-xxs">
                            <Radio value={item.value}>{item.key}</Radio>
                          </Col>
                        );
                      },
                    )
                  : null}
              </Row>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
});

const useStyles = createStyles(({ token, css }) => {
  return {
    range_form_item: css`
      margin-bottom: ${token.marginSM}px;

      &.ant-form-item {
        .ant-row {
          .ant-form-item-label {
            padding-bottom: ${token.marginXXS}px;
          }
        }
      }
    `,
  };
});
