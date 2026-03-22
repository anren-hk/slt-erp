import {
  basicPriceRetrievalLevelConfig,
  basicPriceRetrievalLevelConfigConfirmSave,
  type BasicPriceRetrievalLevelConfigVO,
} from '@slt/services';
import {
  Button,
  Flex,
  IconFont,
  msgSuccess,
  msgWarn,
  Space,
  Switch,
  Table,
  TypographyV2,
  useAppContext,
  type TableColumnType,
} from '@slt/base-ui';
import { useCallback, useEffect, useState } from 'react';
import { useStyles } from './styles';
import { useMutation } from '@slt/net-query';
import { authIdsMap } from '@/constants/authIds';
import { useOpenTab } from '@/hooks/useOpenTab';

export const PurchasePrice = () => {
  const { styles } = useStyles();

  // 使用 useState 来管理数据(变化数据)
  const [dataSource, setDataSource] = useState<
    BasicPriceRetrievalLevelConfigVO[]
  >([]);

  const { openTab } = useOpenTab();
  const { authIds } = useAppContext();

  // 接口
  const { mutate: mutateBossTaskImportListByPage, isMutating } = useMutation(
    basicPriceRetrievalLevelConfigConfirmSave,
  );

  const { mutate: mutateBasicPriceRetrievalLevelConfig } = useMutation(
    basicPriceRetrievalLevelConfig,
  );

  const initData = useCallback(async () => {
    const res = await mutateBasicPriceRetrievalLevelConfig(1);
    if (res.success) {
      setDataSource(res.data || []);
    }
  }, [mutateBasicPriceRetrievalLevelConfig]);

  const modifyAuthority = useCallback(() => {
    if (!authIds?.includes(authIdsMap.priorityOfPriceValue.save)) {
      msgWarn('您没有操作改页面的权限，请联系管理员');
    }
    return authIds?.includes(authIdsMap.priorityOfPriceValue.save);
  }, [authIds]);

  useEffect(() => {
    void initData();
  }, [initData]);

  // 向上移动一行
  const moveRowUp = useCallback(
    (level: number) => {
      if (!modifyAuthority()) {
        return;
      }

      const index = dataSource.findIndex((item) => item.level === level);
      if (index > 0) {
        const newData = [...dataSource];
        // 交换当前行和上一行
        const temp = newData[index - 1];
        newData[index - 1] = newData[index];
        newData[index] = temp;

        // 重新设置每一行的 level 为 index+1
        newData.forEach((item, index) => {
          item.level = index + 1; // 更新 level
          newData[index].isHighlighted = false;
        });
        newData[index - 1].isHighlighted = true;
        setDataSource(newData);
      }
    },
    [dataSource, modifyAuthority],
  );

  // 向下移动一行
  const moveRowDown = useCallback(
    (level: number) => {
      if (!modifyAuthority()) {
        return;
      }

      const index = dataSource.findIndex((item) => item.level === level);
      if (index < dataSource.length - 1) {
        const newData = [...dataSource];
        // 交换当前行和下一行
        const temp = newData[index + 1];
        newData[index + 1] = newData[index];
        newData[index] = temp;

        // 重新设置每一行的 level 为 index+1
        newData.forEach((item, index) => {
          item.level = index + 1; // 更新 level
          newData[index].isHighlighted = false;
        });

        newData[index + 1].isHighlighted = true;

        setDataSource(newData);
      }
    },
    [dataSource, modifyAuthority],
  );

  const cancelAllHighlighted = useCallback(() => {
    const data = dataSource.map((v) => {
      return {
        ...v,
        isHighlighted: false,
      };
    });

    setDataSource(data);
  }, [dataSource]);

  const handleSave = useCallback(async () => {
    const res = await mutateBossTaskImportListByPage({
      type: 1,
      configList: dataSource,
    });

    if (res.success) {
      await initData();
      msgSuccess('设置成功');
    }
  }, [dataSource, initData, mutateBossTaskImportListByPage]);

  const getRouteFromDesc = useCallback((desc: string) => {
    // 根据desc返回对应的路由地址
    switch (desc) {
      case '折前单价和折扣取供应商价格本中的指定单价及折扣':
        return '/supplierCostPrice';
      case '采购折前单价取商品的固定成本价':
        return '/goodsInfo';
      case '采购折前单价取商品信息中的定价':
        return '/goodsInfo';
      case '采购折前单价取仓库实际成本单价':
        return '/inventoryWarehouseQuery';
      case '采购折扣取供应商信息中的采购折扣':
        return '/supplierMgmt';
      case '取供应商最近采购单价和折扣':
        return '/supplierMgmt';
      default:
        return '/index'; // 默认的路由
    }
  }, []);

  const columns: TableColumnType<BasicPriceRetrievalLevelConfigVO>[] = [
    {
      align: 'center',
      title: '序号',
      key: 'index',
      render: (_, record, index) => {
        return index + 1;
      },
    },
    {
      align: 'center',
      title: '优先级',
      key: 'priority',
      render: (_, record) => {
        const { level } = record;
        return (
          <Flex align="center" justify="center" gap={8}>
            <IconFont
              className={
                level !== 1 ? styles.iconWrapper : styles.disabled_IconWrapper
              }
              type={level !== 1 ? 'icon-upup' : 'icon-up'}
              onClick={() => moveRowUp(level)} // 点击上移
              onMouseLeave={cancelAllHighlighted}
            />

            <IconFont
              className={
                level !== 6 ? styles.iconWrapper : styles.disabled_IconWrapper
              }
              type={level !== 6 ? 'icon-downdown' : 'icon-down'}
              onClick={() => moveRowDown(level)} // 点击下移
              onMouseLeave={cancelAllHighlighted}
            />
          </Flex>
        );
      },
    },
    {
      width: 500,
      align: 'center',
      title: '对应价格',
      key: 'desc',
    },
    {
      align: 'center',
      title: '启用状态',
      key: 'enable',
      render: (_, record) => {
        const { enable } = record;
        return (
          <Switch
            checked={enable}
            onChange={(checked) => {
              if (!modifyAuthority()) {
                return;
              }

              // 更新启用状态
              const updatedData = dataSource.map((item) =>
                item.level === record.level
                  ? { ...item, enable: checked }
                  : item,
              );
              setDataSource(updatedData);
            }}
          />
        );
      },
    },
    {
      width: 'action',
      align: 'center',
      title: '操作',
      key: 'action',
      render: (_, record) => {
        const { desc } = record;

        if (desc !== '取供应商最近采购单价和折扣') {
          return (
            <TypographyV2.Link
              onClick={() => {
                openTab(getRouteFromDesc(desc));
              }}
            >
              {desc === '采购折前单价取仓库实际成本单价' ? '去查看' : '去设置'}
            </TypographyV2.Link>
          );
        }
      },
    },
  ];

  return (
    <Flex vertical className="h-full w-full overflow-hidden bg-white">
      <Flex className="mb-xxs h-full px-sm pt-xs">
        <Table
          columnsSetting
          columns={columns}
          dataSource={dataSource}
          id="purchasePrice"
          rowKey="level"
          pagination={false}
          loading={isMutating}
          rowClassName={(record) =>
            record.isHighlighted ? styles.highlightedRow : ''
          }
        />
      </Flex>

      <Flex
        justify="end"
        gap={8}
        className="flex w-full justify-end border-t border-t-split bg-white p-sm"
      >
        <Button
          size="large"
          authId={authIdsMap.priorityOfPriceValue.save}
          onClick={initData}
        >
          重置
        </Button>
        <Button
          size="large"
          type="primary"
          onClick={handleSave}
          loading={isMutating}
          authId={authIdsMap.priorityOfPriceValue.save}
        >
          保存
        </Button>
      </Flex>
    </Flex>
  );
};
