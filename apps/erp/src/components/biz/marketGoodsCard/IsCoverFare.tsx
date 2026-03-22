import { Condition, Flex, Modal, RightOutlined, Tag } from '@slt/base-ui';
import { useSltRequest } from '@slt/biz-ui';
import { useQuery } from '@slt/net-query';
import {
  CoverFareStatus,
  fareTemplateCalcGoodsMinFreight,
  queryFareTemplate,
} from '@slt/services';
import { useMemo } from 'react';
import { twMerge } from 'tailwind-merge';
import ShippingRulesDetail from '../shippingRulesModal/ShippingRulesDetail';
import { formatFareDetail } from '../shippingRulesModal/utils';

type Props = {
  className?: string;
  /** 是否显示一件预估价格 */
  showEstimate?: boolean;
  data: {
    coverFareStatus?: CoverFareStatus;
    firstFare?: string;
    /** 运费模板id */
    templateId?: string;
    /** 平台资料id */
    platformDataId?: string;
  };
};

export const IsCoverFare = (props: Props) => {
  const {
    className,
    showEstimate,
    data: { coverFareStatus, firstFare, templateId, platformDataId },
  } = props;

  const {
    data: fareTemplateData,
    runAsync,
    loading: queryLoading,
  } = useSltRequest(queryFareTemplate, {
    options: {
      manual: true,
    },
  });

  const { data: minFarePrice } = useQuery(
    fareTemplateCalcGoodsMinFreight({
      templateId,
      platformDataId,
    }),
    {
      queryOptions: {
        enabled: !!templateId && !!platformDataId,
      },
    },
  );

  const fareDetail = useMemo(
    () => formatFareDetail(fareTemplateData),
    [fareTemplateData],
  );

  const renderCoverFareTag = () => {
    switch (coverFareStatus) {
      case CoverFareStatus['包邮']:
        return <Tag color="green">包邮</Tag>;
      case CoverFareStatus['部分包邮']:
        return <Tag color="orange">部分包邮</Tag>;
      default:
        return null;
    }
  };

  return (
    <Flex
      className={twMerge('w-full', className)}
      justify="space-between"
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
      }}
    >
      <Flex wrap align="center">
        {renderCoverFareTag()}
        <Condition
          visible={!!(firstFare && coverFareStatus !== CoverFareStatus.包邮)}
        >
          <Modal
            maskArea="body"
            type="view"
            size="l"
            title="运费规则详情"
            trigger={
              <Flex
                vertical={false}
                align="center"
                justify="center"
                gap={4}
                style={{ fontSize: 12 }}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                }}
              >
                <div className="text-sm text-text-tertiary">
                  首重
                  <span className="text-primary">&nbsp;{firstFare}&nbsp;</span>
                  元
                </div>
                <RightOutlined className="text-text-tertiary" />
              </Flex>
            }
            footer={false}
            onBeforeTrigger={async () => {
              if (templateId) {
                await runAsync({ id: templateId });
              }
              return true;
            }}
          >
            <ShippingRulesDetail data={fareDetail} />
          </Modal>
        </Condition>
      </Flex>
      <Condition
        visible={
          !!minFarePrice &&
          showEstimate &&
          coverFareStatus !== CoverFareStatus['包邮']
            ? true
            : false
        }
      >
        <Flex align="center">
          1件预估：<span className="mx-xxs text-error">{minFarePrice}</span>元
        </Flex>
      </Condition>
    </Flex>
  );
};
