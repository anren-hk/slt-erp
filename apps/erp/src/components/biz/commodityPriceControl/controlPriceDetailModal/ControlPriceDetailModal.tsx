import {
  Condition,
  Flex,
  Modal,
  Typography,
  type ModalProps,
} from '@slt/base-ui';
import {
  getValidatedValue,
  toNumber,
  type CommonRecord,
} from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import { basicGoodsPriceControlDetailByIdV2 } from '@slt/services';
import { checkNoExpiration } from '@slt/utils';
import { createStyles } from 'antd-style';
import dayjs from 'dayjs';
import { useMemo, type PropsWithChildren } from 'react';
import { getControlPriceRangeText } from './utils';
import type { YTRequest } from '@slt/net';
import { ControlDistributorType } from '../setCommodityPriceModal/utils';

type Props = {
  label?: string;
  trigger?: React.ReactNode;
  id: string;
  modalProps?: Omit<ModalProps, 'type' | 'size'>;
  isProvider?: boolean;
  /** 在选品市场内展示 */
  inMall?: boolean;
  apiHandler?: (params: string) => YTRequest<CommonRecord>;
  isGoodsCombine?: boolean;
};

const titleClassName = 'text-[12px] font-strong';

type LabelType = '资料' | '商品';

const nameFiledNameMap: Record<LabelType, string> = {
  资料: 'distributionSpuName',
  商品: 'goodsName',
};

const codeFiledNameMap: Record<LabelType, string> = {
  资料: 'distributionSpuCode',
  商品: 'goodsNo',
};

export const ControlPriceDetailModal = (props: Props) => {
  const {
    id,
    trigger,
    label = '资料',
    isProvider = true,
    modalProps,
    inMall = false,
    apiHandler = basicGoodsPriceControlDetailByIdV2,
    isGoodsCombine = false,
  } = props;

  const { styles } = useStyles();

  const {
    data: detailData,
    isMutating,
    mutate: fetchDetail,
  } = useMutation(apiHandler);

  const afterOpenChange = (open: boolean) => {
    if (open) {
      fetchDetail(id);
    }
  };

  const getLimitTime = (startTime?: string, endTime?: string) => {
    if (startTime && endTime && checkNoExpiration(startTime, endTime)) {
      return '长期有效';
    } else {
      return `${dayjs(startTime).format('YYYY-MM-DD')} ~ ${dayjs(
        endTime,
      ).format('YYYY-MM-DD')}`;
    }
  };

  const nameFiledName = useMemo(() => {
    if (isGoodsCombine) {
      return 'goodsName';
    } else if (inMall) {
      return 'distributionSpuName';
    }
    return nameFiledNameMap[label as LabelType];
  }, [inMall, isGoodsCombine, label]);

  const codeFiledName = useMemo(() => {
    if (isGoodsCombine) {
      return 'goodsNo';
    } else if (inMall) {
      return 'distributionSpuCode';
    }
    return codeFiledNameMap[label as LabelType];
  }, [inMall, isGoodsCombine, label]);

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <Modal
        type="view"
        trigger={trigger ?? <Typography.Link>控价详情</Typography.Link>}
        title="控价详情"
        size="xl"
        loading={isMutating}
        afterOpenChange={afterOpenChange}
        footer={false}
        {...modalProps}
      >
        <Flex vertical gap={16}>
          <Flex>
            <Typography.Text className="text-[16px] font-[500]">
              {label}信息
            </Typography.Text>
          </Flex>
          <Flex className="w-full">
            <Condition visible={!inMall}>
              <Flex flex={1}>
                <Flex className="w-[100px]" justify="end">
                  <Typography.Text>{label}编码：</Typography.Text>
                </Flex>
                <Flex flex={1}>
                  <Typography.Text ellipsis>
                    {getValidatedValue(detailData?.data?.[codeFiledName])}
                  </Typography.Text>
                </Flex>
              </Flex>
            </Condition>
            <Flex flex={1}>
              <Flex className="w-[100px]" justify="end">
                <Typography.Text>{label}名称：</Typography.Text>
              </Flex>
              <Flex flex={1}>
                <Typography.Text ellipsis>
                  {getValidatedValue(detailData?.data?.[nameFiledName])}
                </Typography.Text>
              </Flex>
            </Flex>
            <Flex flex={1}>
              <Flex className="w-[100px]" justify="end">
                <Typography.Text>定价：</Typography.Text>
              </Flex>
              <Flex flex={1}>
                <Typography.Text ellipsis>
                  {getValidatedValue(detailData?.data?.pricingPrice)}
                </Typography.Text>
              </Flex>
            </Flex>
          </Flex>
          <Flex>
            <Typography.Text className="text-[16px] font-[500]">
              规格控价信息
            </Typography.Text>
          </Flex>
          <Flex vertical className="w-full border-[0.5px]" gap={0}>
            <Flex className={styles.tableHeader}>
              <Cell width={isProvider ? 140 : 187}>
                <Typography.Text className={titleClassName}>
                  规格信息
                </Typography.Text>
              </Cell>
              <Cell width={isProvider ? 122 : 190}>
                <Typography.Text className={titleClassName}>
                  {isProvider ? '基础分销价(元)' : '分销价'}
                </Typography.Text>
              </Cell>
              <Condition visible={isProvider}>
                <Cell width={94}>
                  <Typography.Text className={titleClassName}>
                    成本价(元)
                  </Typography.Text>
                </Cell>
              </Condition>
              <Cell width={isProvider ? 120 : 190}>
                <Typography.Text className={titleClassName}>
                  控价范围(元)
                </Typography.Text>
              </Cell>
              <Cell width={isProvider ? 140 : 190}>
                <Typography.Text className={titleClassName}>
                  控价平台
                </Typography.Text>
              </Cell>
              <Condition visible={isProvider}>
                <Cell width={141}>
                  <Typography.Text className={titleClassName}>
                    控价分销商
                  </Typography.Text>
                </Cell>
              </Condition>
              <Cell width={194}>
                <Typography.Text className={titleClassName}>
                  控价有效期
                </Typography.Text>
              </Cell>
            </Flex>
            {detailData?.data?.skuDetailVOS?.map((item: CommonRecord) => {
              return (
                <Flex key={item?.goodsSkuNo}>
                  <Flex
                    className={`${isProvider ? 'w-[140px]' : 'w-[187px]'} flex-shrink-0 border-[0.5px] px-[8px] py-[4px]`}
                    vertical
                    justify="center"
                  >
                    <Condition visible={!inMall}>
                      <Typography.Text
                        ellipsis={false}
                        title={item?.goodsSkuNo}
                      >
                        规格编码: {item?.goodsSkuNo}
                      </Typography.Text>
                    </Condition>
                    <Typography.Text
                      ellipsis={false}
                      title={item?.goodsSkuName}
                    >
                      规格名称: {item?.goodsSkuName}
                    </Typography.Text>
                  </Flex>
                  <Flex
                    className={`${isProvider ? 'w-[122px]' : 'w-[190px]'} flex-shrink-0 border-[0.5px] px-[8px] py-[4px]`}
                    vertical
                    justify="center"
                    align="center"
                  >
                    <Typography.Text ellipsis>
                      {isProvider
                        ? item?.basicDistributionPrice
                        : item?.purchasePrice}
                    </Typography.Text>
                  </Flex>
                  <Condition visible={isProvider}>
                    <Flex
                      className="w-[94px] flex-shrink-0 border-[0.5px] px-[8px] py-[4px]"
                      vertical
                      justify="center"
                      align="center"
                    >
                      <Typography.Text ellipsis>
                        {item?.costPrice}
                      </Typography.Text>
                    </Flex>
                  </Condition>
                  <Flex vertical>
                    {(item?.controlPriceRangeList ?? [{ empty: true }])?.map(
                      (range: CommonRecord, index: number) => {
                        const controlDistributorString =
                          range?.controlDistributorList
                            ?.map((distributor: CommonRecord) => {
                              return distributor?.merchantCustomName;
                            })
                            ?.join(',');

                        const controlPlatformList = range?.controlPlatformList
                          ?.map((platform: CommonRecord) => {
                            return platform?.name;
                          })
                          ?.join(',');
                        return (
                          <Flex
                            key={index}
                            className={
                              item?.controlPriceRangeList?.length === 1
                                ? 'h-full'
                                : 'flex-1'
                            }
                          >
                            <Flex
                              className={`${isProvider ? 'w-[120px]' : 'w-[190px]'} flex-shrink-0 border-[0.5px] px-[8px] py-[4px]`}
                              vertical
                              justify="center"
                              align="center"
                            >
                              {range?.empty ? (
                                '-'
                              ) : (
                                <Typography.Text ellipsis>
                                  {getControlPriceRangeText({
                                    controlPriceStart: range?.controlPriceStart,
                                    controlPriceEnd: range?.controlPriceEnd,
                                  })}
                                </Typography.Text>
                              )}
                            </Flex>
                            <Flex
                              className={`${isProvider ? 'w-[140px]' : 'w-[190px]'} flex-shrink-0 border-[0.5px] px-[8px] py-[4px]`}
                              vertical
                              justify="center"
                              align="center"
                            >
                              {range?.empty ? (
                                '-'
                              ) : (
                                <Typography.Text
                                  ellipsis
                                  title={controlPlatformList}
                                >
                                  {controlPlatformList}
                                </Typography.Text>
                              )}
                            </Flex>
                            <Condition visible={isProvider}>
                              <Flex
                                className="w-[141px] flex-shrink-0 border-[0.5px] px-[8px] py-[4px]"
                                vertical
                                justify="center"
                                align="center"
                              >
                                {range?.empty ? (
                                  '-'
                                ) : (
                                  <Typography.Text
                                    ellipsis
                                    title={controlDistributorString}
                                  >
                                    {controlDistributorString?.length
                                      ? `${ControlDistributorType[range.controlDistributorType]}：${controlDistributorString}`
                                      : '全部分销商'}
                                  </Typography.Text>
                                )}
                              </Flex>
                            </Condition>
                            <Flex
                              className="w-[194px] flex-shrink-0 border-[0.5px] px-[8px] py-[4px]"
                              vertical
                              justify="center"
                              align="center"
                            >
                              {range?.empty ? (
                                '-'
                              ) : (
                                <Typography.Text ellipsis>
                                  {getLimitTime(
                                    range?.limitStartTime,
                                    range?.limitEndTime,
                                  )}
                                </Typography.Text>
                              )}
                            </Flex>
                          </Flex>
                        );
                      },
                    )}
                  </Flex>
                </Flex>
              );
            })}
          </Flex>
        </Flex>
      </Modal>
    </div>
  );
};

type CellProps = {
  width?: number | string;
  flex?: number;
};

const Cell = (props: PropsWithChildren<CellProps>) => {
  const { children, width, flex } = props;
  return (
    <Flex
      style={{
        width,
      }}
      className="flex-shrink-0 border-[0.5px] px-[8px] py-[4px]"
      align="center"
      vertical
      justify="center"
      flex={flex}
    >
      {children}
    </Flex>
  );
};

const useStyles = createStyles(({ token }) => ({
  tableHeader: {
    backgroundColor: 'rgb(250, 250, 250)',
    position: 'sticky',
    top: -24,
    zIndex: 10,
  },
}));
