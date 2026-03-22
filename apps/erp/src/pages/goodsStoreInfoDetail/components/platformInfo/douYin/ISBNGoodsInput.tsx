import {
  Empty,
  Flex,
  Form,
  Input,
  msgInfo,
  Spin,
  Table,
  Typography,
} from '@slt/base-ui';
import { net } from '@slt/net';
import { ddRolloutInvokeListSpu } from '@slt/services';
import { useRequest } from 'ahooks';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { douYinUrlConfig } from '../constants';
import { formatISBNGoods } from './utils';

interface Props {
  defaultValue?: string;
  value?: any;
  onChange?: (value: any) => void;
}

export const ISBNGoodsInput = (props: Props) => {
  const { value, onChange, defaultValue } = props;

  const [isbn, setIsbn] = useState(defaultValue);

  const form = Form.useFormInstance();

  const { data, loading, runAsync } = useRequest(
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

  const handleChange = useCallback(
    (value: any) => {
      if (!value) {
        onChange?.(undefined);
        return;
      }

      const categoryLeafId = value.categoryLeafId;
      const categoryList = form.getFieldValue('categoryList');
      const categoryId = categoryList?.at(-1)?.value;

      if (categoryLeafId !== categoryId) {
        msgInfo('当前商品类目与标品类目不一致，已自动为你更换为所选标品类目');

        form.setFieldValue(
          'categoryList',
          value?.categoryList?.map((item: any) => ({
            label: item.categoryName,
            value: item.categoryId,
          })),
        );
      }

      onChange?.(value);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [form],
  );

  const dataSource = useMemo(() => formatISBNGoods(data?.data), [data?.data]);

  useEffect(() => {
    if (defaultValue) {
      runAsync(defaultValue).then(({ data }) => {
        const dataSource = formatISBNGoods(data);

        handleChange(dataSource?.[0]);
      });
    }
  }, [defaultValue, handleChange, runAsync]);

  const handleBlur = async () => {
    if (!isbn) {
      return;
    }

    const { data } = await runAsync(isbn);

    const dataSource = formatISBNGoods(data);

    handleChange(dataSource?.[0]);
  };

  const renderContent = useMemo(() => {
    return (
      <Table
        id="1736494615547"
        loading={loading}
        columnsSetting={false}
        resizableHeader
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
              return value?.map((item) => item.categoryName).join('>');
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
          selectedRowKeys: value ? [value.spuId] : [],
          onChange: (_, selectedRows) => {
            handleChange(selectedRows[0]);
          },
        }}
        locale={{
          emptyText: (
            <Empty
              description={
                isbn ? (
                  <>
                    暂未查询到抖音标品信息，前往抖音
                    <Typography.Link
                      href={douYinUrlConfig.createSpu}
                      target="_blank"
                    >
                      新建标品
                    </Typography.Link>
                  </>
                ) : (
                  '请输入ISBN编号，选择抖音标品'
                )
              }
            />
          ),
        }}
      />
    );
  }, [loading, dataSource, value, isbn, handleChange]);

  return (
    <Flex vertical gap={8}>
      <Form.Item className="mb-0">
        <Input
          value={isbn}
          placeholder="输入图书ISBN编号，查询抖音图书标品"
          onChange={(e) => setIsbn(e.target.value)}
          onBlur={handleBlur}
        />
      </Form.Item>
      <Flex className="h-[200px] w-full">{renderContent}</Flex>
    </Flex>
  );
};
