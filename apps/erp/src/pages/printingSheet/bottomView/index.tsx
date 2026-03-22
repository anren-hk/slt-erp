import { CustomTabs, Flex } from '@slt/base-ui';
import type { BottomViewProps } from '../types';
import { useMemo } from 'react';
import { GoodDetail } from './GoodDetail';
import { OfferList } from './OfferList';
import { SampleDeliveryRecord } from './SampleDeliveryRecord';
import { DeliveryRecord } from './DeliveryRecord';
import { ReceiveRecord } from './ReceiveRecord';
import { routerMap } from '@/router/routerMap';
import { SystemLogType } from '@slt/utils';
import { createStyles } from 'antd-style';
import { ERPOperateLogTabItemContent } from '@/components/biz/erpOperateLogTabItemContent/ERPOperateLogTabItemContent';

function BottomView(props: BottomViewProps) {
  const { sheetType, selectedRow, tabsData } = props;
  const { styles } = useStyles();

  const tabItems = useMemo(() => {
    const {
      goodsDetail,
      offerList = [],
      sampleDeliveryRecordList = [],
      deliveryRecordList = [],
      receiveRecordList = [],
    } = tabsData || {};
    const commonItems = [
      {
        label: '商品明细',
        key: 'productDetails',
        children: <GoodDetail data={goodsDetail ? [goodsDetail] : []} />,
      },
      {
        label: '报价信息',
        key: 'quotationInfo',
        children: <OfferList data={offerList} sheetType={sheetType} />,
      },
      ...(selectedRow?.offerSample
        ? [
            {
              label: '样书发货记录',
              key: 'sampleDeliveryRecord',
              children: (
                <SampleDeliveryRecord data={sampleDeliveryRecordList} />
              ),
            },
          ]
        : []),
      {
        label: '发货记录',
        key: 'deliveryRecord',
        children: (
          <DeliveryRecord data={deliveryRecordList} sheetType={sheetType} />
        ),
      },
      {
        label: '操作日志',
        key: 'operationLog',
        children: (
          <ERPOperateLogTabItemContent
            operateModule={
              sheetType === 1
                ? routerMap.printingApplyForSheet.name
                : routerMap.printingNotifySheet.name
            }
            searchSource={SystemLogType.ERP}
            recordId={selectedRow?.id}
          />
        ),
      },
    ];
    if (sheetType === 1) {
      commonItems.splice(-1, 0, {
        label: '收货记录',
        key: 'receiptRecord',
        children: (
          <ReceiveRecord data={receiveRecordList} sheetType={sheetType} />
        ),
      });
    }
    return commonItems;
  }, [sheetType, selectedRow, tabsData]);

  return (
    <Flex className="flex h-full w-full overflow-hidden bg-white" vertical>
      <CustomTabs className={styles.bottomViewTabs} items={tabItems} />
    </Flex>
  );
}

export default BottomView;

const useStyles = createStyles(({ token, css }) => ({
  bottomViewTabs: css`
    height: 100%;
    .ant-tabs-content-holder {
      .ant-tabs-content {
        height: 100%;
        .ant-tabs-tabpane {
          height: 100%;
        }
      }
    }
  `,
}));
