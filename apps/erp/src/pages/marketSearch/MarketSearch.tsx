import {
  MarketSearchForm,
  MarketWrapper,
  PlatformRollout,
  type PlatformRolloutRef,
} from '@/components/biz';
import { BackTop } from '@/components/biz/backTop/BackTop';
import { useAffixMarketHeaderShowInput } from '@/components/biz/marketWrapper/hooks/useAffixMarketHeader';
import { Condition, Flex, Pagination } from '@slt/base-ui';
import { PlatformRolloutWayEnum } from '@slt/services';
import { useTitle } from 'ahooks';
import { useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MarketInput } from '../marketHome/components/marketInput/MarketInput';
import { GoodsList } from './components/goodsList/GoodsList';
import { SorterArea } from './components/sorterArea/SorterArea';
import { useMarketGoodsSearch } from './useMarketSearch';
import { formatInitialValueFormUrl } from './utils';

const MarketSearch = () => {
  const platformRolloutRef = useRef<PlatformRolloutRef>(null);

  const [searchParams] = useSearchParams();

  const keyword = searchParams.get('keyword') || undefined;

  useTitle(`${keyword?.concat(' - ') || ''}商品搜索 - 书链通选品市场`);
  const marketHeaderProps = useAffixMarketHeaderShowInput({
    defaultKeyword: keyword,
  });

  const {
    form,
    goodsList,
    loading,
    pager,
    isFetched,
    marketQueryList,
    queryFormList,
    handleMarketQueryChange,
    handleQuery,
    handleReset,
    handleSortChange,
    handlePageChange,
  } = useMarketGoodsSearch({
    searchKey: keyword,
  });

  return (
    <MarketWrapper marketHeaderProps={marketHeaderProps}>
      <BackTop />
      <MarketInput
        defaultValue={keyword}
        autoCompleteStyle={{ margin: '0 0 20px 0' }}
      />
      <MarketSearchForm
        form={form}
        marketQueryProps={{
          initialValue: formatInitialValueFormUrl(),
          list: marketQueryList,
          presets: ['商品类目'],
          onSelect: handleMarketQueryChange,
        }}
        queryFormProps={{ list: queryFormList }}
        onQuery={handleQuery}
        onReset={handleReset}
      />
      <SorterArea onChange={handleSortChange} />
      <Flex>
        <GoodsList
          total={pager.total}
          loading={loading}
          isFetched={isFetched}
          goodsList={goodsList}
          platformRolloutRef={platformRolloutRef}
        />
      </Flex>
      <Flex justify="end" style={{ marginBottom: 16 }}>
        <Condition visible={pager.total > 0}>
          <Pagination
            total={pager.total}
            pageSizeOptions={[20, 50, 100, 500]}
            current={pager.page}
            pageSize={pager.pageSize}
            onChange={handlePageChange}
            showSizeChanger
            showQuickJumper
          />
        </Condition>
      </Flex>

      <PlatformRollout
        ref={platformRolloutRef}
        rolloutWay={PlatformRolloutWayEnum['选品市场商品卡片']}
        authCheck={false}
        maskArea="body"
      />
    </MarketWrapper>
  );
};

export default MarketSearch;
