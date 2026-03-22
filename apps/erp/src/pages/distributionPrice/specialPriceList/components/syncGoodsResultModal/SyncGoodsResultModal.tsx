import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';
import {
  Button,
  Flex,
  Modal,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { type DistributionPriceConfigSpecialAddDistributionFailDTO } from '@slt/services';
import { GoodsCodeWithTag } from '@slt/biz-ui';

export type SyncGoodsResultModalRefProps = {
  showModal: (
    list: DistributionPriceConfigSpecialAddDistributionFailDTO[],
  ) => void;
};

/**同步商品至下游分销商品管理失败列表弹窗 */
export const SyncGoodsResultModal = forwardRef<SyncGoodsResultModalRefProps>(
  (props, ref) => {
    const [visible, setVisible] = useState(false);
    const [dataSource, setDataSource] = useState<
      DistributionPriceConfigSpecialAddDistributionFailDTO[]
    >([]);

    const showModal = useCallback(
      (list: DistributionPriceConfigSpecialAddDistributionFailDTO[]) => {
        if (list?.length) {
          setVisible(true);
          setDataSource(list);
        }
      },
      [],
    );

    const handleCancel = useCallback(() => {
      setVisible(false);
      setDataSource([]);
    }, []);

    const footer = useCallback(() => {
      return (
        <Button type="primary" onClick={handleCancel}>
          确定
        </Button>
      );
    }, [handleCancel]);

    const columns =
      useMemo((): TableColumnType<DistributionPriceConfigSpecialAddDistributionFailDTO>[] => {
        return [
          {
            title: '序号',
            dataIndex: 'index',
            key: 'index',
            width: 'number',
            render: (_, record, idx) => {
              return idx + 1;
            },
          },
          {
            title: '商品编码',
            dataIndex: 'goodsNo',
            key: 'goodsNo',
            width: 'action',
            ellipsis: false,
            render: (_, record) => {
              const { goodsNo, distributionType, type } = record;
              return (
                <GoodsCodeWithTag
                  text={goodsNo}
                  distributionType={distributionType}
                  combineType={type}
                />
              );
            },
          },
          {
            title: '商品名称',
            dataIndex: 'goodsName',
            key: 'goodsName',
            width: 'action',
          },
          {
            title: '失败原因',
            key: 'failMsg',
            dataIndex: 'failMsg',
            width: 'action',
          },
        ];
      }, []);

    useImperativeHandle(ref, () => ({ showModal }));

    return (
      <Modal
        title="失败商品"
        type="edit"
        size="l"
        open={visible}
        onCancel={handleCancel}
        footer={footer}
        destroyOnClose
      >
        <Flex className="mb-xs">
          以下
          <Typography.Text className="px-[2px] text-error">
            {dataSource?.length || 0}
          </Typography.Text>
          个商品加入到下游分销商品管理中失败：
        </Flex>
        <Table
          id="1754364345"
          columns={columns}
          dataSource={dataSource}
          rowKey="id"
          pagination={false}
          scroll={{ y: 400 }}
        />
      </Modal>
    );
  },
);
