import { AnalysisItems } from '@/components/biz';
import { Flex, IconFont, TagGroup, Typography } from '@slt/base-ui';
import type { MallListItem } from '@slt/services';
import { useMemo } from 'react';

type Props = {
  data: MallListItem;
};

export const SupplierCard = (props: Props) => {
  const { data } = props;

  const tagList = useMemo(() => {
    const tags = data?.tagList ?? [];
    if (data?.afterSaleSupport) {
      tags.push({
        tagName: '支持售后',
        tagType: -1,
        id: -1,
      });
    }
    return tags;
  }, [data?.tagList, data?.afterSaleSupport]);

  return (
    <Flex
      gap={4}
      vertical
      style={{
        width: 217,
        height: 126,
        borderRadius: 4,
        padding: 8,
        backgroundColor: '#FAFAFA',
        cursor: 'pointer',
      }}
      onClick={() => {
        window.open(
          `/supplierDistributionMall?id=${data?.distributionMallId}`,
          '_blank',
        );
      }}
    >
      <Flex gap={4}>
        <IconFont type="icon-shangdian" />
        <Typography.Text
          className="w-[178px] text-[16px]"
          ellipsis={{
            tooltip: data.tenantName,
          }}
        >
          {data.tenantName}
        </Typography.Text>
      </Flex>
      <TagGroup
        className="h-[22px]"
        value={tagList.map((tag) => ({
          label: tag.tagName ?? '',
          key: tag.id ?? '',
        }))}
      />
      <Flex justify="space-between">
        <AnalysisItems
          titleProps={{
            level: 5,
          }}
          list={[
            {
              label: '上架商品数',
              content: `${data?.onlineGoodsSpuCount ?? ''}`,
            },
            {
              label: '分销商数',
              content: `${data?.cooperateDistributorCount ?? ''}`,
            },
          ]}
        />
      </Flex>
    </Flex>
  );
};
