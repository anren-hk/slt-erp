import { DeliveryTime, pageContainerMinWidth } from '@/constants/common';
import { ContactInfo } from '@/pages/contactSetting/components/ContactInfo';
import { routerMap } from '@/router/routerMap';
import {
  Avatar,
  Button,
  Condition,
  Flex,
  IconCollapse,
  IconFont,
  IconList,
  msgSuccess,
  PhoneOutlined,
  Popover,
  Space,
  TagGroup,
  Typography,
} from '@slt/base-ui';
import { ApplyCooperationModal } from '@slt/biz-ui';
import { net } from '@slt/net';
import { useMutation } from '@slt/net-query';
import {
  basicSupplierMerchantApplyCooperation,
  bmsMarketUserFavoriteAdd,
  bmsMarketUserFavoriteCancel,
  FavoriteStatus,
  type DistributionMallVO,
} from '@slt/services';
import { CooperativeStatusEnum, PLACEHOLDER } from '@slt/utils';
import { clsx } from 'clsx';
import { isEmpty } from 'lodash-es';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnalysisItems } from '../marketSupplierCard/AnalysisItems';
import { CooperationDescription } from './CooperationDescription';
import { CooperationTag } from './CooperationTag';
import { useStyles } from './MarketSupplierInfo.styles';
import { StarButton } from './StarButton';
import type { MarketSupplierInfoProps } from './types';

export const MarketSupplierInfo = (props: MarketSupplierInfoProps) => {
  const {
    className,
    style,
    data,
    canViewMall = true,
    onConfirmCooperation,
  } = props;

  const [collapsed, setCollapsed] = useState(true);
  const [supplierInfo, setSupplierInfo] = useState<DistributionMallVO>({});

  useEffect(() => {
    if (data) {
      setSupplierInfo(data);
    }
  }, [data]);

  const { styles } = useStyles();

  const { mutate: starDistributionMall } = useMutation(
    bmsMarketUserFavoriteAdd,
  );

  const { mutate: unStarDistributionMall } = useMutation(
    bmsMarketUserFavoriteCancel,
  );

  // 收藏/取消收藏供应商
  const handleStar = useCallback(async () => {
    // 未收藏，就是要加入收藏
    const star = supplierInfo.favorite === FavoriteStatus.UnFavorite;
    if (star) {
      // 收藏
      const response = await starDistributionMall({
        targetType: 1, // 分销商城,
        targetId: supplierInfo.id ?? '',
      });
      if (response.success) {
        msgSuccess(
          <span>
            操作成功，可以在
            <Typography.Link
              href={routerMap.myCollection.route}
              target="_blank"
            >
              【我的收藏-我收藏的供应商】
            </Typography.Link>
            中查看
          </span>,
        );

        setSupplierInfo({
          ...supplierInfo,
          favorite: FavoriteStatus.Favorite,
        });
      }
    } else {
      // 取消收藏
      const response = await unStarDistributionMall({
        targetType: 1, // 商品,
        targetIdList: [supplierInfo.id ?? ''],
      });
      if (response.success) {
        msgSuccess('已成功从我的收藏中移除');

        setSupplierInfo({
          ...supplierInfo,
          favorite: FavoriteStatus.UnFavorite,
        });
      }
    }
  }, [starDistributionMall, supplierInfo, unStarDistributionMall]);

  const tagList = useMemo(() => {
    const tags = supplierInfo.tagList ?? [];
    if (supplierInfo.afterSaleSupport) {
      tags.push({
        tagName: '支持售后',
        tagType: -1,
        id: -1,
      });
    }
    return tags;
  }, [supplierInfo.tagList, supplierInfo.afterSaleSupport]);

  return (
    <Flex
      className={clsx(className)}
      gap={12}
      style={{ width: pageContainerMinWidth, ...style }}
    >
      <Avatar size={64} src={supplierInfo.companyLogo} className="mb-sm" />
      <Flex gap={8} flex={1} vertical justify="space-between">
        {/* 供应商名称 */}
        <Flex justify="space-between">
          <Flex gap={4} flex={1} vertical>
            <Flex align="center">
              <Condition visible={!!supplierInfo.cooperateStatus}>
                <CooperationTag
                  cooperationStatus={supplierInfo.cooperateStatus}
                />
              </Condition>
              <Typography.Title
                style={{ width: 524 }}
                className="!mb-0"
                level={4}
                ellipsis={{
                  tooltip: {
                    title: supplierInfo.companyName ?? '',
                  },
                  rows: 2,
                }}
              >
                {supplierInfo.companyName}
              </Typography.Title>
            </Flex>
            {/* 商家标签 */}
            <TagGroup
              value={tagList?.map((item) => ({
                label: item.tagName ?? '',
                key: item.id ?? '',
              }))}
            />
            {/* 发货地 */}
            <Condition visible={!!supplierInfo.deliveryAddress}>
              <Flex gap={8} style={{ fontSize: 12, color: '#8C8C8C' }}>
                <IconFont className="text-[16px]" type="icon-dizhi" />
                <Flex>发货地：{supplierInfo.deliveryAddress}</Flex>
              </Flex>
            </Condition>
          </Flex>

          <Space size={16}>
            <Popover
              content={
                <ContactInfo
                  companyInfo={{
                    name: supplierInfo.companyName ?? '',
                    address: '暂无', // TODO: situ 20241213 - 现在没有公司地址
                  }}
                  contactList={supplierInfo.contactPersonInfoList?.map(
                    (info) => ({
                      label: info.name,
                      value: info.contact,
                    }),
                  )}
                  qrCodeUrl={supplierInfo.contactQrCode}
                />
              }
            >
              <Flex gap={6} align="center" className={styles.labelText}>
                <PhoneOutlined className="rotate-90" />
                联系方式
              </Flex>
            </Popover>

            <span className={styles.labelText}>
              <CooperationDescription data={supplierInfo} />
            </span>

            <StarButton
              label="收藏商家"
              favorite={supplierInfo.favorite}
              onStarClick={handleStar}
            />

            {canViewMall ? (
              <Button
                href={`${routerMap.supplierDistributionMall.route}?id=${supplierInfo.id}`}
                target="_blank"
              >
                浏览分销商城
              </Button>
            ) : null}

            <Condition
              visible={
                supplierInfo.cooperateStatus === CooperativeStatusEnum.未合作
              }
            >
              <ApplyCooperationModal
                trigger={<Button type="primary">申请合作</Button>}
                customName={supplierInfo.companyName ?? ''}
                onConfirm={async (params) => {
                  const { success } = await net.fetch(
                    basicSupplierMerchantApplyCooperation({
                      supplierTenantId: supplierInfo.tenantId ?? '',
                      distributorTenantContact: params.contact ?? '',
                      distributorTenantMobile: params.mobile ?? '',
                      distributorTenantApplyInfo: params.applyInfo ?? '',
                    }),
                  );
                  if (success) {
                    setSupplierInfo({
                      ...supplierInfo,
                      cooperateStatus: CooperativeStatusEnum.待授权,
                    });
                  }

                  onConfirmCooperation?.(success);

                  return success;
                }}
                maskArea="body"
              />
            </Condition>
            <Condition
              visible={
                supplierInfo.cooperateStatus === CooperativeStatusEnum.待授权
              }
            >
              <Button disabled>合作申请中</Button>
            </Condition>
          </Space>
        </Flex>
        {/* 展开收起查看的次要信息部分 */}
        {collapsed ? null : (
          <Flex gap={4} vertical>
            <Flex gap={24}>
              <Typography.Text type="secondary">主营类目</Typography.Text>
              <Typography.Text
                className="w-[644px]"
                ellipsis={{
                  tooltip: supplierInfo.mainBusinessCategoryList
                    ?.map((cate) => cate.categoryName)
                    .join('、'),
                }}
              >
                {supplierInfo.mainBusinessCategoryList
                  ?.map((cate) => cate.categoryName)
                  .join('、')}
              </Typography.Text>
            </Flex>
            <Flex gap={24} align="center">
              <Typography.Text type="secondary">支持密文</Typography.Text>
              <IconList
                iconSize={16}
                list={supplierInfo.platformSupportEncryptList?.map((p) => ({
                  label: p.name,
                  src: p.logo,
                  key: p.code ?? '',
                }))}
              />
            </Flex>
            <Flex gap={24}>
              <Typography.Text type="secondary">商家简介</Typography.Text>
              <Typography.Text
                className="w-[644px]"
                ellipsis={{
                  tooltip: {
                    title: supplierInfo.merchantDescription ?? '',
                  },
                }}
              >
                {supplierInfo.merchantDescription}
              </Typography.Text>
            </Flex>
            <Flex justify="space-between" className={styles.analysisItems}>
              <AnalysisItems
                list={[
                  {
                    label: '上架商品数',
                    content: supplierInfo.onlineGoodsSpuCount,
                  },
                  {
                    label: '分销商数',
                    content: supplierInfo.cooperateDistributorCount,
                  },
                  {
                    label: '承诺发货时间',
                    content: supplierInfo.deliveryTime
                      ? DeliveryTime[supplierInfo.deliveryTime]
                      : PLACEHOLDER,
                  },
                ]}
              />
            </Flex>
          </Flex>
        )}
        <Condition visible={!isEmpty(supplierInfo)}>
          <Flex justify="center" className="h-0">
            <IconCollapse
              collapsed={collapsed}
              vertical={false}
              onClick={() => setCollapsed(!collapsed)}
            />
          </Flex>
        </Condition>
      </Flex>
    </Flex>
  );
};
