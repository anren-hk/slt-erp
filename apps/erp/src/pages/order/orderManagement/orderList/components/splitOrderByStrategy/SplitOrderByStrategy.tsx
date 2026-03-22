import { useCallback, useMemo, useState } from 'react';
import {
  Empty,
  Flex,
  Form,
  Modal,
  msgSuccess,
  msgWarn,
  Radio,
  ReloadOutlined,
  Spin,
  Typography,
} from '@slt/base-ui';
import {
  omsOrderStrategySelectOptions,
  omsSaleOrderSplit,
  type OmsOrderStrategySelectOptionsDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { useOrderContext } from '../../../context/PageContext';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { OrderStrategyType } from '@/components/biz/strategyForm/configs';
import type { CommonRecord } from '@slt/base-utils';
import { SplitRangeEnum } from '../../../constants';
import { createStyles } from 'antd-style';

/**批量拆分-按拆分策略 */
export const SplitOrderByStrategy = () => {
  const [visible, setVisible] = useState(false);
  const [splitStrategyList, setSplitStrategyList] = useState<
    OmsOrderStrategySelectOptionsDTO[]
  >([]);

  const [form] = Form.useForm<{ orderStrategySplitId: string }>();

  const { styles } = useStyles();
  const { queryParams, tableRef, onReload } = useOrderContext();
  const { openTab } = useOpenTab();

  const { mutate: batchSplitOrder, isMutating: confirmLoading } =
    useMutation(omsSaleOrderSplit);

  const { mutate: querySplitStrategyList, isMutating: isLoading } = useMutation(
    omsOrderStrategySelectOptions,
  );

  const getSplitStrategyList = useCallback(async () => {
    const res = await querySplitStrategyList({
      currentPage: 1,
      pageSize: 200,
      strategyType: 7,
      enable: true,
    });
    if (res?.data) {
      const newList = res?.data?.map((item) => {
        const { strategyName, splitRange } = item;
        return {
          ...item,
          strategyName: `${strategyName}${splitRange ? `（${SplitRangeEnum[splitRange]}）` : ''}`,
        };
      });
      setSplitStrategyList(newList);
    }
  }, [querySplitStrategyList]);

  const showModal = useCallback(() => {
    setVisible(true);
    void getSplitStrategyList();
  }, [getSplitStrategyList]);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
  }, [form]);

  const handleOk = useCallback(() => {
    void form.validateFields().then(async (values) => {
      const { orderStrategySplitId } = values;
      const { selectedRowKeys = [] } =
        tableRef?.current?.getSelectedRows() || {};

      const result = splitStrategyList?.find(
        (item) => item.id === orderStrategySplitId,
      );

      if (
        result?.splitRange === SplitRangeEnum['选中的订单'] &&
        !selectedRowKeys?.length
      ) {
        msgWarn('请先勾选订单');
        return;
      }

      const params: {
        orderStrategySplitId: string;
        saleOrderIds?: string[];
        saleOrderPageQuery?: CommonRecord;
      } = {
        orderStrategySplitId,
        saleOrderIds:
          result?.splitRange === SplitRangeEnum['选中的订单']
            ? selectedRowKeys
            : undefined,
        saleOrderPageQuery:
          result?.splitRange === SplitRangeEnum['符合当前查询条件的']
            ? { ...queryParams, page: undefined, pageSize: undefined }
            : undefined,
      };

      const res = await batchSplitOrder(params);
      if (res.success) {
        msgSuccess('操作成功');
        handleCancel();
        onReload();
      }
    });
  }, [
    batchSplitOrder,
    form,
    handleCancel,
    onReload,
    queryParams,
    splitStrategyList,
    tableRef,
  ]);

  const linkToSplitStrategy = useCallback(() => {
    openTab(routerMap.orderStrategy.route, {
      search: {
        activeKey: OrderStrategyType['拆单策略'],
      },
    });
  }, [openTab]);

  const label = useMemo(() => {
    return (
      <Flex justify="space-between" className="w-full">
        <Flex>
          选择拆分策略
          <Typography.Link className="ml-md" onClick={getSplitStrategyList}>
            <ReloadOutlined className="mr-[2px]" />
            刷新
          </Typography.Link>
        </Flex>
        <Typography.Link onClick={linkToSplitStrategy}>
          新增拆分策略
        </Typography.Link>
      </Flex>
    );
  }, [getSplitStrategyList, linkToSplitStrategy]);

  return (
    <>
      <Typography.Link onClick={showModal} authId="774">
        批量拆分
      </Typography.Link>
      <Modal
        type="edit"
        size="s"
        title="批量拆分"
        open={visible}
        confirmLoading={confirmLoading}
        onCancel={handleCancel}
        onOk={handleOk}
        okText="确定拆分"
      >
        <Form
          enableUnsavedWarning={false}
          name="splitOrderByStrategy"
          form={form}
          className="min-h-[150px]"
        >
          <Form.Item
            layout="vertical"
            label={label}
            name="orderStrategySplitId"
            className={styles.custom_form_item}
            rules={[{ required: true, message: '请选择拆分策略' }]}
          >
            <Spin spinning={isLoading}>
              {splitStrategyList?.length > 0 ? (
                <Radio.Group>
                  {splitStrategyList?.map((item) => {
                    return (
                      <Radio key={item.id} value={item.id} className="mb-xs">
                        {item.strategyName}
                      </Radio>
                    );
                  })}
                </Radio.Group>
              ) : (
                <Empty description="暂无策略" />
              )}
            </Spin>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

const useStyles = createStyles(({ css, prefixCls }) => {
  return {
    custom_form_item: css`
      color: red;
      .${prefixCls}-form-item-required {
        width: 100%;
      }
    `,
  };
});
