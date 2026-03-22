import {
  Flex,
  Modal,
  Table,
  Typography,
  type ModalRef,
  type NewFormInstance,
  type TableColumnType,
} from '@slt/base-ui';
import { isEmptyValue, type CommonRecord } from '@slt/base-utils';
import { useGoodsStoreInfoContext } from '../context';
import {
  formatInitialDistributionSku,
  formatSpecValue,
  getDistributionSkuChangeValues,
  getGoodsDetailRoute,
  type DistributionSkuType,
} from './utils';
import {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import type { GoodsStoreInfoFormValues } from './GoodsStoreInfoForm';
import { useOpenTab } from '@/hooks/useOpenTab';
import { twMerge } from 'tailwind-merge';

const columns: TableColumnType<CommonRecord>[] = [
  {
    key: 'rowIndex',
    width: 40,
    render: (_, _record, index) => {
      return index + 1;
    },
  },
  {
    title: '规格编码',
    key: 'distributionSkuCode',
  },
  {
    title: '规格名称',
    key: 'distributionSkuName',
  },
  {
    title: '重量',
    key: 'weight',
  },
  {
    title: '标准售价',
    key: 'standardPrice',
  },
  {
    title: '最低售价',
    key: 'lowestPrice',
  },
  {
    title: '基础分销价',
    key: 'basicDistributionPrice',
  },
  {
    title: '1级分销价',
    key: 'l1',
  },
  {
    title: '2级分销价',
    key: 'l2',
  },
  {
    title: '3级分销价',
    key: 'l3',
  },
  {
    title: '4级分销价',
    key: 'l4',
  },
  {
    title: '5级分销价',
    key: 'l5',
  },
];

export interface SpecChangeConfirmRef {
  startCheck: (
    id: string,
    values: GoodsStoreInfoFormValues,
    isOnline: boolean,
  ) => void;
}

interface Props {
  form: NewFormInstance<any>;
  importSkuListRef: MutableRefObject<Map<string, DistributionSkuType>>;
  onOk: (
    id: string,
    values: GoodsStoreInfoFormValues,
    isOnline: boolean,
  ) => void;
}

export const SpecChangeConfirm = forwardRef<SpecChangeConfirmRef, Props>(
  ({ form, importSkuListRef, onOk }, ref) => {
    const [newItems, setNewItems] = useState<DistributionSkuType[]>([]);
    const [deleteItems, setDeleteItems] = useState<DistributionSkuType[]>([]);
    const [updateItems, setUpdateItems] = useState<DistributionSkuType[]>([]);
    const [changeValues, setChangeValues] = useState<
      Record<
        string,
        Record<string, { oldValue: string | number; newValue: string | number }>
      >
    >({});

    const paramsRef = useRef<{
      id: string;
      values: GoodsStoreInfoFormValues;
      isOnline: boolean;
    }>();
    const modalRef = useRef<ModalRef>();

    const { openTab } = useOpenTab();

    const updateColumns: TableColumnType<CommonRecord>[] = useMemo(
      () =>
        columns.map((item) => {
          const { key } = item;

          if (key === 'rowIndex') {
            // 序号列不需要处理
            return item;
          }

          return {
            ...item,
            render(_: unknown, record) {
              const targetChangeValue = changeValues[record.key!]?.[key];

              if (!targetChangeValue) {
                const value = formatSpecValue(
                  record[key],
                  key as keyof DistributionSkuType,
                );

                return (
                  <Typography.Text
                    ellipsis={{ tooltip: true }}
                    className={twMerge(
                      'w-full',
                      isEmptyValue(record[key]) ? 'text-text-quaternary' : '',
                    )}
                  >
                    {value}
                  </Typography.Text>
                );
              }

              return (
                <Flex vertical className="w-full">
                  <Typography.Text
                    ellipsis={{ tooltip: true }}
                    delete
                    className="w-full text-text-quaternary"
                  >
                    {targetChangeValue.oldValue}
                  </Typography.Text>
                  <Typography.Text
                    ellipsis={{ tooltip: true }}
                    className="w-full text-red-6"
                  >
                    {targetChangeValue.newValue}
                  </Typography.Text>
                </Flex>
              );
            },
          };
        }),
      [changeValues],
    );

    const { platformInfo } = useGoodsStoreInfoContext();
    const {
      goodsNo,
      goodsName,
      goodsId,
      goodsUnionType,
      distributionSku = [],
    } = platformInfo ?? {};

    const originDistributionSku = formatInitialDistributionSku(
      distributionSku,
    ) as DistributionSkuType[];

    const handleGoodsRoute = () => {
      if (goodsUnionType && goodsId) {
        const { to, search } = getGoodsDetailRoute(goodsUnionType, goodsId);
        openTab(to, { search });
      }
    };

    useImperativeHandle(ref, () => ({
      startCheck(
        id: string,
        values: GoodsStoreInfoFormValues,
        isOnline: boolean,
      ) {
        paramsRef.current = {
          id,
          values,
          isOnline,
        };

        const targetDistributionSku = (form.getFieldValue(
          'specificationDetails',
        ) ?? []) as DistributionSkuType[];

        const { newItems, deletedItems, updatedItems, changeValues } =
          getDistributionSkuChangeValues(
            originDistributionSku,
            targetDistributionSku,
            importSkuListRef.current,
          );

        if (newItems?.length || deletedItems?.length || updatedItems?.length) {
          setNewItems(newItems);
          setDeleteItems(deletedItems);
          setUpdateItems(updatedItems);
          setChangeValues(changeValues);

          // 需要打开弹窗
          modalRef.current?.onOpen();
          return;
        }

        // 直接执行下一步
        onOk(id, values, isOnline);
      },
    }));

    const handleOk = (cb: () => void) => {
      if (paramsRef.current) {
        const { id, values, isOnline } = paramsRef.current;

        onOk(id, values, isOnline);

        cb();
      }
    };

    return (
      <Modal
        type="edit"
        title="提示"
        cancelText="返回修改"
        okText="确定"
        size="xl"
        ref={modalRef}
        onOk={handleOk}
      >
        <Flex vertical gap={16}>
          <Typography.Text>
            以下平台铺货资料规格存在变动，请确认当前平台铺货资料关联商品：
            <Typography.Link onClick={handleGoodsRoute}>
              {goodsNo}-{goodsName}
            </Typography.Link>
          </Typography.Text>
          <Flex vertical gap={12}>
            {newItems?.length ? (
              <Flex vertical gap={8}>
                <Typography.Text>
                  <Typography.Text className="text-red-6">
                    {newItems.length}
                  </Typography.Text>
                  个规格
                  <Typography.Text className="text-red-6">新增</Typography.Text>
                  ，关联的商品信息将同步新增
                </Typography.Text>
                <Table
                  id="goods-store-info-spec-change-confirm-table"
                  resizableHeader={false}
                  columnsSetting={false}
                  columns={updateColumns}
                  dataSource={newItems}
                  rowKey="key"
                  pagination={false}
                />
              </Flex>
            ) : null}
            {updateItems?.length ? (
              <Flex vertical gap={8}>
                <Typography.Text>
                  <Typography.Text className="text-red-6">
                    {updateItems.length}
                  </Typography.Text>
                  个规格
                  <Typography.Text className="text-red-6">修改</Typography.Text>
                  ，关联的商品信息对应规格将根据同步配置修改
                  <Typography.Text className="text-description">
                    （划线代表修改前内容，标红代表修改后内容，黑色代表未做修改）
                  </Typography.Text>
                </Typography.Text>
                <Table
                  id="goods-store-info-spec-change-confirm-table"
                  resizableHeader={false}
                  columnsSetting={false}
                  columns={updateColumns}
                  dataSource={updateItems}
                  rowKey="key"
                  pagination={false}
                />
              </Flex>
            ) : null}
            {deleteItems?.length ? (
              <Flex vertical gap={8}>
                <Typography.Text>
                  <Typography.Text className="text-red-6">
                    {deleteItems.length}
                  </Typography.Text>
                  个规格
                  <Typography.Text className="text-red-6">删除</Typography.Text>
                  ，仅平台铺货资料删除该规格，关联的商品信息对应规格不会删除
                </Typography.Text>
                <Table
                  id="goods-store-info-spec-change-confirm-table"
                  resizableHeader={false}
                  columnsSetting={false}
                  columns={updateColumns}
                  dataSource={deleteItems}
                  rowKey="key"
                  pagination={false}
                />
              </Flex>
            ) : null}
          </Flex>
        </Flex>
      </Modal>
    );
  },
);
