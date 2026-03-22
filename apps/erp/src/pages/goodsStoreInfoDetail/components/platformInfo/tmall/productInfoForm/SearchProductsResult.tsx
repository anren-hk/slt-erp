import {
  Empty,
  Flex,
  FullSpin,
  msgInfo,
  msgWarn,
  Table,
  Tabs,
  Typography,
  type TableColumnType,
  type TabsProps,
} from '@slt/base-ui';
import {
  checkTMProductChoose,
  type CheckTMProductChooseParams,
  type TMProductByNameDTO,
} from '@slt/services';
import { useEffect, useMemo, useState } from 'react';
import { tmallUrlConfig } from '../../constants';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';

interface Props {
  loading: boolean;
  isModal?: boolean;
  showCategory?: boolean;
  data: TMProductByNameDTO[];
  columns: TableColumnType<TMProductByNameDTO>[];
  selectedRows: TMProductByNameDTO[];
  onSelectedRowsChange: (data: TMProductByNameDTO[]) => void;
}

export const SearchProductsResult = (props: Props) => {
  const {
    data,
    loading,
    isModal = false,
    showCategory = true,
    columns,
    selectedRows = [],
    onSelectedRowsChange,
  } = props;

  const [selectedKey, setSelectedKey] = useState('');

  const setSelectedRows = (data: TMProductByNameDTO[]) => {
    onSelectedRowsChange(data);
  };

  const selectedRowKeys = useMemo(() => {
    return selectedRows.map((item) => item.dataSchemaValueMap.spuId);
  }, [selectedRows]);

  const formatData = useMemo(() => {
    const result = new Map<
      string,
      {
        label: string;
        value: string;
        data: TMProductByNameDTO[];
      }
    >();

    data.forEach((item) => {
      const { categoryId, categoryName } = item;

      if (!result.has(categoryId)) {
        result.set(categoryId, {
          label: categoryName,
          value: categoryId,
          data: [],
        });
      }

      const data = result.get(categoryId)?.data ?? [];

      data.push(item);

      result.set(categoryId, {
        label: categoryName,
        value: categoryId,
        data,
      });
    });

    return Array.from(result.values());
  }, [data]);

  useEffect(() => {
    if (formatData.length > 0) {
      setSelectedKey(formatData[0].value);
    }
  }, [formatData]);

  const items: TabsProps['items'] = useMemo(() => {
    return formatData.map((item) => ({
      key: item.value,
      label: item.label,
    }));
  }, [formatData]);

  const dataSource: TMProductByNameDTO[] = useMemo(() => {
    if (showCategory) {
      return formatData.find((item) => item.value === selectedKey)?.data || [];
    } else {
      return data;
    }
  }, [formatData, selectedKey]);

  const rowSelectionType = useMemo(() => {
    return dataSource?.[0]?.dataSchemaValueMap.spuPublishType === 'single'
      ? 'radio'
      : 'checkbox';
  }, [dataSource]);

  const { runAsync, loading: checkLoading } = useRequest(
    (data: CheckTMProductChooseParams) => net.fetch(checkTMProductChoose(data)),
    {
      manual: true,
    },
  );

  const handleRowSelectionChange = async (
    row: TMProductByNameDTO,
    selected: boolean,
  ) => {
    if (selected) {
      if (!selectedRows.length) {
        // 未选中，直接选中
        setSelectedRows([row]);

        return;
      }

      // 已选择数据的 spuPublishType
      const spuPublishType = selectedRows[0].dataSchemaValueMap.spuPublishType;

      // 当前选择数据的 spuPublishType
      const currentSpuPublishType = row.dataSchemaValueMap.spuPublishType;

      if (currentSpuPublishType === 'single') {
        // 当前未单选
        setSelectedRows([row]);

        if (spuPublishType === 'multiple') {
          // 已选择数据的 spuPublishType 是 multiple，当前选择数据的 spuPublishType 是 single，那么直接清空选择数据并设置当前选中
          msgInfo('已过滤不允许聚合销售的产品');
        }

        return;
      }

      // 处理多选情况
      if (spuPublishType === 'single') {
        // 如果已选择数据的 spuPublishType 是 single
        msgWarn(
          `选择的产品「${row.dataSchemaValueMap.title}」不允许和已选择的产品聚合发布`,
        );

        return;
      }

      const { success } = await runAsync({
        toastType: isModal ? 1 : 2,
        platformCategoryId: (selectedRows[0] ?? row).categoryId,
        spuName: row.dataSchemaValueMap.title,
        spuIds: [...selectedRows, row]
          .map((item) => item.dataSchemaValueMap.spuId)
          .toString(),
      });

      if (success) {
        const maxSpuNum = Number(selectedRows[0].dataSchemaValueMap.maxSpuNum);

        if (selectedRows.length >= maxSpuNum) {
          msgWarn(`当前类目下最多添加${maxSpuNum}个标品`);

          return;
        }

        setSelectedRows([...selectedRows, row]);
      }
    } else {
      // 取消选中
      setSelectedRows(
        selectedRows.filter(
          (item) =>
            item.dataSchemaValueMap.spuId !== row.dataSchemaValueMap.spuId,
        ),
      );
    }
  };

  return (
    <Flex vertical className="relative h-0 w-full flex-1">
      {showCategory ? (
        <Typography.Text className="text-lg font-strong">
          标准产品搜索结果
        </Typography.Text>
      ) : null}
      {data.length ? (
        <Flex vertical gap={8} className="h-0 flex-1">
          {showCategory ? (
            <>
              <Tabs
                items={items}
                activeKey={selectedKey}
                onChange={setSelectedKey}
              />
              <Typography.Text className="text-gold-6">
                {rowSelectionType === 'radio'
                  ? '说明：当前分类下的产品支持选择单个标品发布商品'
                  : '说明：当前分类下的产品支持选择多个标品发布商品'}
              </Typography.Text>
            </>
          ) : null}
          <Flex className="h-0 flex-1">
            <Table
              resizableHeader={false}
              columnsSetting={false}
              id="searchProductsResult"
              rowKey={(record) => record.dataSchemaValueMap.spuId}
              columns={columns}
              dataSource={dataSource}
              pagination={false}
              autoScrollY
              rowSelection={{
                hideSelectAll: true,
                type: rowSelectionType,
                selectedRowKeys,
                onSelect: (record, selected) => {
                  handleRowSelectionChange(record, selected);
                },
              }}
            />
          </Flex>
        </Flex>
      ) : (
        <Empty
          description={
            <Typography.Text type="secondary">
              暂未查询到天猫产品信息，请前往天猫后台
              <Typography.Link
                href={tmallUrlConfig.newProductPublish}
                target="_blank"
              >
                新建产品
              </Typography.Link>
              ，并等待官方审核，当审核通过后才可发布商品
            </Typography.Text>
          }
        />
      )}
      <FullSpin spinning={loading || checkLoading} />
    </Flex>
  );
};
