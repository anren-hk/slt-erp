import {
  Alert,
  Flex,
  Modal,
  msgSuccess,
  msgWarn,
  Tag,
  Typography,
} from '@slt/base-ui';

import { BizTable, GoodsCodeWithTag, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsPageSkuUrl,
  basicItemMatchingBatchBind,
  type BasicGoodsPageSkuDTO,
} from '@slt/services';
import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';

const CorrespondingStateTipsModal = (props: {
  children: (
    showModal: (
      platformSkuId: string,
      shopId: string,
      platformSkuNo: string,
    ) => void,
  ) => React.ReactNode;
  tableRef: RefObject<BizTableRef<any>>;
}) => {
  const { children, tableRef } = props;
  const { mutate: batchBind } = useMutation(basicItemMatchingBatchBind);
  const correspondingStateTableRef =
    useRef<BizTableRef<BasicGoodsPageSkuDTO>>(null);

  const [total, setTotal] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [platformSkuId, setPlatformSkuId] = useState('');
  const [platformSkuNo, setPlatformSkuNo] = useState('');
  const [shopId, setShopId] = useState('');

  const showModal = useCallback(
    (platformSkuId: string, shopId: string, platformSkuNo: string) => {
      setModalOpen(true);
      setPlatformSkuId(platformSkuId);
      setShopId(shopId);
      setPlatformSkuNo(platformSkuNo);
    },
    [],
  );

  const submit = useCallback(async () => {
    const selectRows = correspondingStateTableRef?.current?.getSelectedRows();

    if (!selectRows?.selectedRowKeys.length) {
      msgWarn('请选择');
      return;
    }

    const { success, data: resData } = await batchBind({
      platformItemSkuInfoList: [{ platformSkuId, shopId }],
      goodsSkuId: selectRows.selectedRowKeys[0],
      bindType: 2,
    });
    if (success && resData) {
      msgSuccess('绑定成功');
      tableRef.current?.reload();
    }
  }, [batchBind, platformSkuId, shopId, tableRef]);

  useEffect(() => {
    // channelId && correspondingStateTableRef?.current?.reload();
  }, [correspondingStateTableRef]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  return (
    <Fragment>
      {children(showModal)}
      <Modal
        type="view"
        title="温馨提示"
        open={modalOpen}
        size="xl"
        destroyOnClose
        onOk={submit}
        onCancel={closeModal}
      >
        <div className="px-[10px]">
          <Alert
            type="info"
            className="px-base py-xs"
            description={
              <>
                <Flex>
                  系统自动匹配到{' '}
                  <Typography.Text className="text-primary">
                    {total}
                  </Typography.Text>
                  个商品，请选择1个商品和店铺商品对应
                </Flex>
              </>
            }
          />
        </div>
        <BizTable<BasicGoodsPageSkuDTO, any>
          showRowIndex
          requestConfig={{
            beforeData: {
              beforeListData: (data, res) => {
                setTotal(res?.total || 0);
                return data;
              },
            },
            api: {
              url: basicGoodsPageSkuUrl,
            },
            extraParams: {
              enable: 1,
              goodsSkuNoList: [platformSkuNo],
            },
          }}
          // toolbar={toolbar}
          table={{
            // tableRef,
            id: '1731293625674',
            columns: [
              {
                title: '商品编码',
                key: 'goodsNo',
                render: (text: string, record) => {
                  return (
                    <GoodsCodeWithTag
                      text={text}
                      distributionType={record.distributionType}
                      combineType={record.type}
                    />
                  );
                },
              },
              {
                title: '商品名称',
                key: 'goodsName',
              },
              {
                title: '规格编码',
                key: 'goodsSkuNo',
              },
              {
                title: '规格名称',
                key: 'goodsSkuName',
              },
              {
                title: '供应商',
                key: 'supplierName',
              },
            ],
            tableRef: correspondingStateTableRef,
            wrapperClassName: 'px-sm',
            rowKey: 'id',
            rowSelection: {
              type: 'radio',
              showSelectedCount: false,
              // selectedRowKeys: selectedWarehouseId ? [selectedWarehouseId] : [],
            },
            pagination: {
              defaultPageSize: 10,
            },
            // scroll: {
            //   y: '400',
            // },
          }}
          search={false}
        />
      </Modal>
    </Fragment>
  );
};

export default CorrespondingStateTipsModal;
