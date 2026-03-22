import {
  Alert,
  Button,
  Flex,
  Input,
  Modal,
  msgWarn,
  Spin,
  Table,
  Typography,
} from '@slt/base-ui';
import { net } from '@slt/net';
import {
  ddRolloutInvokeListSpu,
  type DdRolloutInvokeSpuItem,
} from '@slt/services';
import { useRequest } from 'ahooks';
import { useMemo, useState, type ReactNode } from 'react';
import { formatISBNGoods } from './utils';
import { douYinUrlConfig } from '@/pages/goodsStoreInfoDetail/components/platformInfo/constants';

interface Props {
  isbn: string;
  trigger: ReactNode;
  onConfirm: (
    spu: DdRolloutInvokeSpuItem,
    categoryList: Array<{ value: string; label: string }>,
  ) => void;
}

export const ISBNGoodsModal = (props: Props) => {
  const { isbn, trigger, onConfirm } = props;

  const [searchValue, setSearchValue] = useState('');
  const [selectedSpuId, setSelectedSpuId] = useState('');

  const {
    data: platformSpuList,
    loading,
    runAsync,
  } = useRequest(
    (isbn: string) =>
      net.fetch(
        ddRolloutInvokeListSpu({
          isbn,
        }),
      ),
    {
      manual: true,
    },
  );

  const dataSource = useMemo(
    () => formatISBNGoods(platformSpuList?.data),
    [platformSpuList?.data],
  );

  const handleBeforeTrigger = () => {
    runAsync(isbn);
    setSearchValue(isbn);

    return true;
  };

  const handleConfirm = (cb: () => void) => {
    if (!selectedSpuId) {
      msgWarn('请选择标品');
      return;
    }

    const { categoryMap, dataList } = platformSpuList?.data ?? {};

    const spu = dataList?.find((item) => item.spuId === selectedSpuId);

    if (spu) {
      const categoryList =
        categoryMap?.[spu?.categoryLeafId]?.map((item) => ({
          label: item.categoryName,
          value: item.categoryId,
        })) ?? [];

      onConfirm(spu, categoryList);
    }

    cb();
  };

  return (
    <Modal
      type="edit"
      size="l"
      title="搜索标品"
      trigger={trigger}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleConfirm}
    >
      <Flex vertical gap={8}>
        <Flex gap={8}>
          <Input
            placeholder="请输入ISBN"
            className="w-[300px]"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
          <Button type="primary" onClick={() => runAsync(searchValue)}>
            搜索
          </Button>
        </Flex>
        <Spin spinning={loading}>
          <Flex vertical gap={8}>
            {dataSource.length ? (
              <Alert
                className="px-sm py-xs"
                type="warning"
                showIcon
                message={
                  <Typography.Text className="text-warning">
                    当前ISBN编号已匹配到以下标品，请核对信息并选择正确的标品，点击确认后将为你修改商品信息，你也可以重新编辑ISBN编号
                  </Typography.Text>
                }
                description={
                  <Typography.Text className="text-red-5">
                    注意：如果标品的类目与当前类目不一致，则系统会自动切换为标品的类目
                  </Typography.Text>
                }
              />
            ) : null}
            {!loading && !dataSource.length ? (
              <Alert
                className="px-sm py-xs"
                message={
                  <Typography.Text>
                    根据您输入的ISBN编号系统未检测到标品信息，请前往
                    <Typography.Link
                      href={douYinUrlConfig.createSpu}
                      target="_blank"
                    >
                      新建标品
                    </Typography.Link>
                  </Typography.Text>
                }
                type="warning"
                showIcon
              />
            ) : null}
            <div className="flex h-[206px] w-full">
              {dataSource.length ? (
                <Table
                  id="1736494615547"
                  columnsSetting={false}
                  resizableHeader={false}
                  pagination={false}
                  columns={[
                    {
                      title: 'ISBN',
                      key: 'isbn',
                      width: 120,
                    },
                    {
                      title: '书名',
                      key: 'spuName',
                    },
                    {
                      title: '所属类目',
                      key: 'categoryList',
                      render: (value: any[]) => {
                        return value
                          ?.map((item) => item.categoryName)
                          .join('>');
                      },
                    },
                  ]}
                  dataSource={dataSource}
                  scroll={{
                    y: 168,
                  }}
                  rowKey="spuId"
                  rowSelection={{
                    type: 'radio',
                    onChange: (selectedRowKeys) => {
                      setSelectedSpuId((selectedRowKeys?.[0] as string) ?? '');
                    },
                  }}
                />
              ) : null}
            </div>
          </Flex>
        </Spin>
      </Flex>
    </Modal>
  );
};
