import { Flex, Form, Input } from '@slt/base-ui';
import { getTMProductByName } from '@slt/services';
import { SearchProductsResult } from './SearchProductsResult';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import type { TMProductByNameDTO } from '@slt/services';
import { productResultColumns } from './utils';
import { useEffect, useState } from 'react';

export const InputSearchProducts = ({
  defaultIsbn,
}: {
  defaultIsbn?: string;
}) => {
  const [keyword, setKeyword] = useState('');

  const form = Form.useFormInstance();

  const selectedRows = Form.useWatch('selectedProducts', {
    form,
    preserve: true,
  });

  const setSelectedRows = (data: TMProductByNameDTO[]) => {
    form.setFieldValue('selectedProducts', data);
  };

  const { runAsync, data, loading } = useRequest(
    (keyword: string) => net.fetch(getTMProductByName({ keyword })),
    {
      manual: true,
    },
  );

  useEffect(() => {
    if (defaultIsbn) {
      setKeyword(defaultIsbn);
      void runAsync(defaultIsbn);
    }
  }, [defaultIsbn, runAsync]);

  const handleSearch = (value?: string) => {
    if (value?.trim()) {
      void runAsync(value.trim());
    }
  };

  return (
    <Flex vertical gap={16} className="h-full w-full pt-sm">
      <Input.Search
        className="min-w-[600px] max-w-[40%]"
        placeholder="可输入书名关键词、ISBN搜索发品，如需搜索多个ISBN可以逗号隔开"
        enterButton="搜索"
        allowClear
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        onSearch={() => handleSearch(keyword)}
      />
      <SearchProductsResult
        data={data?.data ?? []}
        loading={loading}
        columns={productResultColumns}
        selectedRows={selectedRows}
        onSelectedRowsChange={setSelectedRows}
      />
    </Flex>
  );
};
