import { Condition, Empty, Flex, Partition, Table } from '@slt/base-ui';

type Props = {
  titleConfig?: {
    shipAreaTitle?: string;
    freeShipTitle?: string;
    limitAreaTitle?: string;
  };
  data?: {
    province?: string;
    city?: string;
    calculateMethod?: string;
    regionPriceData?: {
      index: number;
      regionList: string;
      priceList: string;
    }[];
    freeShipRegionData?: {
      index: number;
      regionListString: string;
      freeShipCondition: string;
    }[];
    limitRegionData?: string;
  };
};

const ShippingRulesDetail = (props: Props) => {
  const {
    titleConfig: {
      shipAreaTitle = '区域运费规则',
      freeShipTitle = '满足条件包邮区域',
      limitAreaTitle = '限售地区',
    } = {},
    data: {
      province,
      city,
      calculateMethod,
      regionPriceData,
      freeShipRegionData,
      limitRegionData,
    } = {},
  } = props;

  return (
    <>
      <Flex vertical className="p-sm" gap={8}>
        <Condition visible={!!(province || city)}>
          <Flex>
            发货地区：{province}
            <Condition visible={!!(province && city)}>/</Condition>
            {city}
          </Flex>
        </Condition>
        <Condition visible={!!calculateMethod}>
          <Flex>计价方式：{calculateMethod}</Flex>
        </Condition>
      </Flex>
      <Partition title={shipAreaTitle} level={5}>
        <Table
          size="small"
          id="fare-rule"
          columns={[
            {
              title: '序号',
              dataIndex: 'index',
              key: 'index',
              width: 60,
            },
            {
              title: '区域',
              dataIndex: 'regionList',
              key: 'regionList',
            },
            {
              title: '运费规则',
              dataIndex: 'priceList',
              key: 'priceList',
            },
          ]}
          dataSource={regionPriceData}
          resizableHeader={false}
          columnsSetting={false}
          pagination={false}
        />
      </Partition>
      {/* 没有包邮数据，不展示UI */}
      <Condition visible={!!(freeShipRegionData?.length ?? 0)}>
        <Partition title={freeShipTitle} level={5}>
          <Table
            size="small"
            id="cover-fare"
            columns={[
              {
                title: '序号',
                dataIndex: 'index',
                key: 'index',
                width: 60,
              },
              {
                title: '区域',
                dataIndex: 'regionListString',
                key: 'regionListString',
              },
              {
                title: '包邮条件',
                dataIndex: 'freeShipCondition',
                key: 'freeShipCondition',
              },
            ]}
            dataSource={freeShipRegionData}
            resizableHeader={false}
            columnsSetting={false}
            pagination={false}
          />
        </Partition>
      </Condition>
      <Partition title={limitAreaTitle} level={5}>
        {limitRegionData ? (
          limitRegionData
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
      </Partition>
    </>
  );
};

export default ShippingRulesDetail;
