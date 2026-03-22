import {
  Alert,
  Checkbox,
  Flex,
  GoodsImage,
  msgWarn,
  Switch,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { type SaleOrderDetailVO } from '@slt/services';
import { cloneDeep } from 'lodash-es';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';
import { MerchantSelect } from './MerchantSelect';

export type SpecifyByGoodsRef = {
  getSpecifyByGoodsData: () => {
    dataSource: DataSourceItemType[];
    enableAutoAddDistributionStrategy: boolean;
  };
  reset: () => void;
};

export type DataSourceItemType = SaleOrderDetailVO & {
  selfDelivery?: boolean;
  pointedMerchantId?: string;
  skuNo: string;
};

type Props = {
  saleOrderDetailVoList: DataSourceItemType[];
  onChange?: (dataSource: DataSourceItemType[]) => void;
};

export const SpecifyByGoods = forwardRef(
  (props: Props, ref: React.ForwardedRef<SpecifyByGoodsRef | undefined>) => {
    const { saleOrderDetailVoList } = props;

    const [dataSource, setDataSource] = useState<DataSourceItemType[]>([]);
    const [
      enableAutoAddDistributionStrategy,
      setEnableAutoAddDistributionStrategy,
    ] = useState(false);

    useEffect(() => {
      setDataSource(saleOrderDetailVoList);
    }, [saleOrderDetailVoList]);

    useImperativeHandle(ref, () => ({
      getSpecifyByGoodsData: () => ({
        dataSource,
        enableAutoAddDistributionStrategy,
      }),
      reset: () => {
        setDataSource([]);
        setEnableAutoAddDistributionStrategy(false);
      },
    }));

    const handleSelfDeliveryChange = useCallback(
      (checked: boolean, index: number) => {
        const newData = cloneDeep(dataSource);
        newData[index].selfDelivery = checked;
        newData[index].pointedMerchantId = undefined;

        // 判断一下是否全部选了自己发货
        if (newData.some((item) => !item.selfDelivery)) {
          setDataSource(newData);
        } else {
          // 全部选了自己发货，则提示且不修改数据
          msgWarn('至少要有一个是指定供应商发货');
        }
      },
      [dataSource],
    );

    const handlePointerMerchantChange = useCallback(
      (value: string, index: number) => {
        const newData = cloneDeep(dataSource);
        newData[index].pointedMerchantId = value;
        setDataSource(newData);
      },
      [dataSource],
    );

    const columns: TableColumnType<DataSourceItemType>[] = useMemo(
      () => [
        {
          width: '30%',
          title: '商品信息',
          dataIndex: 'name',
          key: 'name',
          render: (_, r) => (
            <Flex align="center" gap={8}>
              <GoodsImage size="middle" src={r.goodsPic} />
              <Flex vertical>
                <Typography.Text>{r?.goodsName || '-'}</Typography.Text>
                <Typography.Text type="secondary">
                  {r?.skuName || '-'}
                </Typography.Text>
              </Flex>
            </Flex>
          ),
        },
        {
          width: '20%',
          title: '规格编码',
          dataIndex: 'skuName',
          key: 'skuName',
        },
        {
          width: '10%',
          title: '下单数量',
          dataIndex: 'goodsNum',
          key: 'goodsNum',
        },
        {
          width: '10%',
          title: '自己发货',
          dataIndex: 'selfDelivery',
          key: 'selfDelivery',
          render: (_, r, index) => (
            <Switch
              value={r.selfDelivery ?? false}
              onChange={(checked) => handleSelfDeliveryChange(checked, index)}
            />
          ),
        },
        {
          width: '30%',
          title: '指定供货商',
          dataIndex: 'pointedMerchantId',
          key: 'pointedMerchantId',
          render: (_, r, index) => {
            return (
              <MerchantSelect
                disabled={r.selfDelivery ?? false}
                value={r.pointedMerchantId}
                skuNo={r.skuNo}
                onChange={(value) => handlePointerMerchantChange(value, index)}
              />
            );
          },
        },
      ],
      [handlePointerMerchantChange, handleSelfDeliveryChange],
    );

    return (
      <Flex vertical gap={8}>
        <Alert
          showIcon
          type="warning"
          message="如果商品指定不同供应商发货，系统将根据商品供应商自动拆分成多个代发订单"
        />
        <Table
          id="specifyByGoods"
          columns={columns}
          dataSource={dataSource}
          pagination={false}
        />
        <Checkbox
          value={enableAutoAddDistributionStrategy}
          onChange={(e) =>
            setEnableAutoAddDistributionStrategy(e.target.checked)
          }
        >
          记住商品指定的供应商，下次系统将自动指定供应商并转为代发订单
        </Checkbox>
      </Flex>
    );
  },
);
