import {
  MarketQuery,
  type MarketQueryCheckableItem,
  type MarketQueryListData,
  type MarketQuerySelectedValue,
} from '@/components/biz';
import { useTagList } from '@/hooks/data/useTagList';
import {
  Divider,
  Form,
  SortQuery,
  type SortQueryRef,
  type SortQueryValue,
} from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import { QueryForm } from '@slt/biz-ui';
import { useQuery } from '@slt/net-query';
import {
  BasicTagType,
  bmsDistributionMallCooperateStatusCount,
  bossGoodsCategoryQueryTree,
  OfficialGoodsType,
  type CategorySpuQueryTreeDTO,
} from '@slt/services';
import { CooperativeStatusEnum } from '@slt/utils';
import { isNil } from 'lodash-es';
import { useCallback, useMemo, useRef } from 'react';
import { queryFormList } from './columns';
import { serviceOptions } from './constants';

type Props = {
  contentZoneId: string;
  onQuery: (values: CommonRecord) => void;
  onReset: () => void;
  onMarketQueryChange: (values: MarketQuerySelectedValue) => void;
  onSortChange: (value: SortQueryValue) => void;
};

/**
 * @description 供应商专区 - 条件查询
 * @author anye
 * @date 2024-11-26
 */
export const ConditionalQuery = (props: Props) => {
  const { contentZoneId, onQuery, onReset, onMarketQueryChange, onSortChange } =
    props;

  const sortQueryRef = useRef<SortQueryRef>(null);

  const [form] = Form.useForm<CommonRecord>();

  const { data: bookCategoryData, isLoading: bookCategoryDataLoading } =
    useQuery<Array<CategorySpuQueryTreeDTO>>(
      bossGoodsCategoryQueryTree({
        goodsTypeId: OfficialGoodsType['图书'],
        searchInputTree: true,
        tenantType: 1,
      }),
    );

  const { data: cooperateStatusCount, reload: reloadCooperateStatusCount } =
    useQuery(bmsDistributionMallCooperateStatusCount({ contentZoneId }));

  const basicTagList = useTagList(BasicTagType['平台标签']);

  const formLoading = useMemo(() => {
    return bookCategoryDataLoading;
  }, [bookCategoryDataLoading]);

  const categoryOptions = useMemo((): Array<MarketQueryCheckableItem> => {
    const categories =
      bookCategoryData?.map(
        (r): MarketQueryCheckableItem => ({ label: r.title, value: r.key }),
      ) ?? [];
    return categories;
  }, [bookCategoryData]);

  const onFormReset = useCallback(() => {
    const nameArr = queryFormList
      .map((item) => item?.formItemProps?.name)
      .filter((name) => !isNil(name));
    form.resetFields(nameArr);
    onReset();
    reloadCooperateStatusCount();
  }, [form, onReset, reloadCooperateStatusCount]);

  const marketQueryList = useMemo((): Array<MarketQueryListData> => {
    const tagIdList =
      basicTagList?.map(
        (r): MarketQueryCheckableItem => ({ label: r.key, value: r.value }),
      ) ?? [];

    const getCooperateCount = (type: CooperativeStatusEnum): string => {
      const count = cooperateStatusCount?.[type];
      return !isNil(count) ? ` (${count})` : '';
    };

    return [
      {
        type: 'default',
        name: 'mainBusinessCategoryIdList',
        label: '主营类目',
        defaultLabel: '全部',
        items: categoryOptions,
      },
      {
        type: 'default',
        name: 'tagIdList',
        label: '平台推荐',
        defaultLabel: '全部',
        items: tagIdList,
      },
      {
        type: 'default',
        name: 'services',
        label: '优质服务',
        defaultLabel: '不限',
        items: serviceOptions,
      },
      {
        type: 'default',
        name: 'cooperateStatus',
        label: '合作状态',
        defaultLabel: '全部',
        items: [
          { label: '未合作', value: CooperativeStatusEnum['未合作'] },
          {
            label: `待授权${getCooperateCount(CooperativeStatusEnum['待授权'])}`,
            value: CooperativeStatusEnum['待授权'],
          },
          {
            label: `已合作${getCooperateCount(CooperativeStatusEnum['已合作'])}`,
            value: CooperativeStatusEnum['已合作'],
          },
        ],
        mode: 'single',
      },
    ];
  }, [basicTagList, categoryOptions, cooperateStatusCount]);

  return (
    <div>
      <div className="mb-sm rounded-b-lg bg-white p-base">
        <Form
          form={form}
          autoFocusField={false}
          enableUnsavedWarning={false}
          loading={formLoading}
          onFinish={onQuery}
        >
          <MarketQuery list={marketQueryList} onChange={onMarketQueryChange} />

          <Divider type="horizontal" />

          <QueryForm
            isTableFullScreen={false}
            list={queryFormList}
            proportion={4}
            onQuery={() => {
              form.submit();
              reloadCooperateStatusCount();
            }}
            onReset={onFormReset}
          />
        </Form>
      </div>

      <div className="mb-sm rounded-lg bg-white p-base">
        <SortQuery
          ref={sortQueryRef}
          options={[
            { type: 'switch', text: '上架商品数', field: 'goodsCount' },
            {
              type: 'switch',
              text: '合作分销商数',
              field: 'distributorsCount',
            },
          ]}
          onChange={onSortChange}
        />
      </div>
    </div>
  );
};
