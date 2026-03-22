import { DeliveryTime } from '@/constants/common';
import { routerMap } from '@/router/routerMap';
import { useUserInfo } from '@/store/system';
import {
  Avatar,
  Button,
  Checkbox,
  Descriptions,
  Empty,
  Flex,
  GoodsImage,
  IconFont,
  IconList,
  LoadingOutlined,
  message,
  Space,
  StarFilled,
  StarOutlined,
  TagGroup,
  Typography,
  type IconListData,
} from '@slt/base-ui';
import { enumTransformMap, getValidatedValue } from '@slt/base-utils';
import { ApplyCooperationModal } from '@slt/biz-ui';
import {
  type BmsDistributionMallSearchVO,
  type MarketGoodsSpuCardVO,
} from '@slt/services';
import {
  CooperativeStatusEnum,
  cooperativeStatusIconMap,
  DEFAULT_AMOUNT,
  formatShowPrice,
  PLACEHOLDER,
  windowOpen,
} from '@slt/utils';
import { isNil } from 'lodash-es';
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { AnalysisItems } from './AnalysisItems';
import { useStyles } from './styles';
import type { MarketSupplierCardProps } from './types';
/**
 * @description 选品市场 - 供应商卡片
 * @author anye
 * @date 2024-11-25
 */
export const MarketSupplierCard = (props: MarketSupplierCardProps) => {
  const {
    style,
    record,
    selectedSuppliers,
    isSelf = false,
    onSelect,
    onStar,
    onConfirmCooperation,
  } = props;
  record.cooperateStatus;
  const checkable = !isNil(onSelect);
  const userInfo = useUserInfo();

  const [starLoading, setStarLoading] = useState(false);

  const { styles } = useStyles();

  const isChecked = useMemo((): boolean => {
    if (!selectedSuppliers?.length) {
      return false;
    }

    return selectedSuppliers.some(
      (r) => r.distributionMallId === record.distributionMallId,
    );
  }, [record.distributionMallId, selectedSuppliers]);

  const customerTags = useMemo((): ReactNode => {
    const tags = record.tagList?.length ? [...record.tagList] : [];
    if (record.afterSaleSupport) {
      const afterSaleTag = {
        tagName: '支持售后',
        tagId: -1,
        tagType: -1,
        id: '-1',
      };
      tags.push(afterSaleTag); // 添加售后支持标签
    }

    if (tags.length > 0) {
      return (
        <TagGroup
          className="select-none"
          value={tags.map((r) => ({
            label: r.tagName,
            key: r.tagId,
          }))}
        />
      );
    }
    return null;
  }, [record.afterSaleSupport, record.tagList]);

  /** 主营类目 */
  const mainBusinessCategoriesText = useMemo(() => {
    const catNames = record.mainBusinessCategoryList
      ?.map((r) => r.categoryName)
      .join('、');
    return getValidatedValue(catNames);
  }, [record.mainBusinessCategoryList]);

  const renderGoodsItems = useCallback(
    (list: Array<MarketGoodsSpuCardVO> | undefined): ReactNode => {
      if (!list?.length) {
        return (
          <div className={styles.goodsEmpty}>
            <Empty image={null} description="暂无商品" />
          </div>
        );
      }

      return (
        <div className="mt-sm grid grid-cols-3 gap-xs">
          {list.map((r) => {
            const {
              minDistributionPrice = DEFAULT_AMOUNT,
              maxDistributionPrice = DEFAULT_AMOUNT,
            } = r;

            const priceText = formatShowPrice({
              price: minDistributionPrice,
              maxPrice: maxDistributionPrice,
            });

            return (
              <div
                className="relative h-[110px] w-[110px] cursor-pointer select-none overflow-clip rounded-sm"
                key={r.marketGoodsSpuId}
              >
                <GoodsImage
                  src={r.mainFirstImg}
                  size="fit"
                  preview={false}
                  onClick={() => {
                    windowOpen({
                      route: routerMap.goodsDetail.route,
                      params: { id: r.marketGoodsSpuId },
                    });
                  }}
                />

                <Typography.Text
                  className="absolute bottom-0 left-0 w-full bg-black/45 text-center text-white"
                  ellipsis
                  title={priceText}
                >
                  {priceText}
                </Typography.Text>
              </div>
            );
          })}
        </div>
      );
    },
    [styles.goodsEmpty],
  );

  /**
   * @description: 供应商卡片的申请合作按钮是否展示逻辑
   * @param {BmsDistributionMallSearchVO} record
   * @return {*}
   */
  const returnButtonType = useCallback(
    (record: BmsDistributionMallSearchVO): ReactNode => {
      if (isSelf) {
        return null;
      }

      if (record.cooperateStatus === CooperativeStatusEnum['待授权']) {
        return (
          <Button type="primary" disabled>
            合作申请中
          </Button>
        );
      }

      if (record.cooperateStatus !== CooperativeStatusEnum['已合作']) {
        return <Button type="primary">申请合作</Button>;
      }

      return null;
    },
    [isSelf, userInfo?.tenantId],
  );

  const renderCollectIcon = useCallback(() => {
    if (starLoading) {
      return <LoadingOutlined />;
    } else {
      return record.favorite ? (
        <StarFilled className="text-yellow-6" />
      ) : (
        <StarOutlined />
      );
    }
  }, [starLoading, record.favorite]);

  return (
    <Flex
      className={twMerge(
        'relative h-full rounded-lg bg-white p-lg',
        checkable && 'border border-solid',
        isChecked ? 'border-primary' : 'border-transparent',
      )}
      style={style}
      vertical
      justify="space-between"
    >
      <Flex vertical>
        <Flex
          className={`mb-sm ${styles.avatar}`}
          vertical={false}
          gap={8}
          align="center"
        >
          <Avatar src={record.companyLogo} size={48} />

          <Flex className="flex-1" vertical justify="center" gap={4}>
            <Typography.Text
              className="w-[250px] max-w-full text-lg"
              ellipsis={{ tooltip: record.tenantName }}
            >
              {getValidatedValue(record.tenantName)}
            </Typography.Text>

            {customerTags}
          </Flex>
        </Flex>

        <Descriptions
          items={[
            {
              key: '主营类目',
              label: '主营类目',
              children: (
                <Typography.Text title={mainBusinessCategoriesText} ellipsis>
                  {mainBusinessCategoriesText}
                </Typography.Text>
              ),
            },
            {
              key: '密文平台',
              label: '密文平台',
              contentStyle: { alignItems: 'center' },
              children: record.platformSupportEncryptArr?.length ? (
                <IconList
                  borderRadius="100%"
                  gap={4}
                  iconSize={16}
                  list={record.platformSupportEncryptArr.map(
                    (r): IconListData => ({
                      label: r.name,
                      key: r.code,
                      src: r.logo,
                    }),
                  )}
                />
              ) : (
                PLACEHOLDER
              ),
            },
            {
              key: '商家简介',
              label: '商家简介',
              children: (
                <Typography.Paragraph
                  className="!m-0"
                  title={record.merchantDescription}
                  ellipsis={{ rows: 2 }}
                >
                  {getValidatedValue(record.merchantDescription)}
                </Typography.Paragraph>
              ),
            },
            {
              key: '发货地',
              label: '发货地',
              children: (
                <Typography.Text title={record.deliveryAddress} ellipsis>
                  {getValidatedValue(record.deliveryAddress)}
                </Typography.Text>
              ),
            },
          ]}
          column={1}
          className={styles.card_info}
        />
      </Flex>

      <Flex vertical>
        <Flex vertical={false} justify="space-around">
          <AnalysisItems
            list={[
              {
                label: '上架商品数',
                content: getValidatedValue(record.onlineGoodsSpuCount),
              },
              {
                label: '分销商数',
                content: getValidatedValue(record.cooperateDistributorCount),
              },
              {
                label: '承诺发货时间',
                content: !isNil(record.deliveryTime)
                  ? enumTransformMap(DeliveryTime)[record.deliveryTime]
                  : PLACEHOLDER,
              },
            ]}
          />
        </Flex>

        {renderGoodsItems(record.goodsList)}

        <Flex className="mt-lg" vertical={false} justify="space-between">
          <Flex
            gap={8}
            align="center"
            className="cursor-pointer text-[24px] text-description"
            onClick={async () => {
              setStarLoading(true);
              await onStar(record);
              setStarLoading(false);
            }}
          >
            {renderCollectIcon()}
            <span className="text-sm">收藏</span>
          </Flex>
          <Space>
            <Button
              type="default"
              onClick={() => {
                if (record.distributionMallId) {
                  windowOpen({
                    route: routerMap.supplierDistributionMall.route,
                    params: { id: record.distributionMallId },
                  });
                } else {
                  message.error('参数错误');
                }
              }}
            >
              浏览分销商城
            </Button>

            <ApplyCooperationModal
              trigger={returnButtonType(record)}
              customName={getValidatedValue(record.tenantName)}
              onConfirm={(params) => onConfirmCooperation(record, params)}
              maskArea="body"
            />
          </Space>
        </Flex>
      </Flex>

      {!isNil(record.cooperateStatus) ? (
        <div className="absolute -right-xs top-0 select-none">
          {record.cooperateStatus !== CooperativeStatusEnum['未合作'] ? (
            <>
              <IconFont
                className="text-[65px]"
                type={`icon-${cooperativeStatusIconMap[record.cooperateStatus].iconfontName}`}
              />
              <Typography.Text className="absolute bottom-1/2 left-0 mb-[3px] w-full translate-y-1/2 text-center text-base text-white">
                {
                  enumTransformMap(CooperativeStatusEnum)[
                    record.cooperateStatus
                  ]
                }
              </Typography.Text>
            </>
          ) : null}
        </div>
      ) : null}

      {checkable ? (
        <div className={styles.checkbox}>
          <Checkbox
            checked={isChecked}
            onChange={(e) => {
              onSelect([record], e.target.checked);
            }}
          />
        </div>
      ) : null}
    </Flex>
  );
};
