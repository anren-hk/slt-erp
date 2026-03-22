import {
  ColumnWidth,
  Flex,
  GoodsImage,
  TableOperationGroup,
  Tag,
  Typography,
  TypographyV2,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMemo } from 'react';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { ControlPriceDetailModal } from '@/components/biz';
import { GoodsCombineType } from '@slt/utils';

export const useColumns = (params: {
  handleModifyPrice: (distributionSpuId: string[]) => void;
  handleCleanPrice: (ids: string[]) => void;
}) => {
  const { handleModifyPrice, handleCleanPrice } = params;

  const { openTab } = useOpenTab();

  const columns = useMemo((): TableColumnType<CommonRecord>[] => {
    return [
      {
        title: '主图',
        key: 'mainPicUrlList',
        render: (_, record) => {
          const url = record?.mainImageUrl;
          return url ? <GoodsImage size="small" src={url} /> : null;
        },
      },
      {
        title: '商品编码',
        key: 'goodsNo',
        width: 120,
        sort: true,
        render: (
          text: string,
          record: { type?: GoodsCombineType; goodsSpuId?: string },
        ) => {
          if (!text) {
            return null;
          }

          return (
            <Flex flex={1} title={text} align="center">
              {record.type === GoodsCombineType.组合 ? (
                <Tag color="blue">组合</Tag>
              ) : null}

              <TypographyV2.Link
                onClick={() => {
                  if (record.type === GoodsCombineType.组合) {
                    openTab(routerMap.combinationGoodsView.route, {
                      search: {
                        id: record.goodsSpuId,
                      },
                    });
                  } else {
                    openTab(routerMap.goodsInfoView.route, {
                      search: {
                        goodsId: record.goodsSpuId,
                      },
                    });
                  }
                }}
                className="w-0 flex-1"
                ellipsis
                title={text}
              >
                {text}
              </TypographyV2.Link>
            </Flex>
          );
        },
      },
      {
        title: '商品名称',
        key: 'goodsName',
        width: 160,
        sort: true,
      },
      {
        title: '官方类目',
        key: 'bookCategoryName',
        width: 160,
      },
      {
        title: '控价规则',
        key: 'priceControlRule',
        render: (_, record) => {
          return (
            <ControlPriceDetailModal label="商品" id={record.goodsSpuId} />
          );
        },
      },
      {
        title: '添加人',
        key: 'createUserName',
        sort: true,
      },
      {
        width: 'time',
        title: '添加时间',
        key: 'gmtCreate',
        sort: true,
      },
      {
        title: '最近修改人',
        key: 'modifiedUserName',
        sort: true,
      },
      {
        width: 'time',
        title: '最近修改时间',
        key: 'gmtModified',
        sort: true,
      },
      {
        title: '操作',
        fixed: 'right',
        key: 'action',
        width: ColumnWidth.Action,
        render: (_, record) => {
          const onClickModifyPrice = () => {
            handleModifyPrice([record.goodsSpuId]);
          };

          const onClickCleanPrice = () => {
            handleCleanPrice([record.goodsSpuId]);
          };
          return (
            <TableOperationGroup
              operationList={[
                {
                  label: (
                    <Typography.Link onClick={onClickModifyPrice}>
                      修改控价
                    </Typography.Link>
                  ),
                  authId: '713',
                  key: '修改控价',
                  show: true,
                },
                {
                  label: (
                    <Typography.Link onClick={onClickCleanPrice}>
                      清除控价
                    </Typography.Link>
                  ),
                  authId: '713',
                  key: '清除控价',
                  show: true,
                },
              ]}
            />
          );
        },
      },
    ];
  }, [openTab, handleModifyPrice, handleCleanPrice]);

  return { columns };
};
