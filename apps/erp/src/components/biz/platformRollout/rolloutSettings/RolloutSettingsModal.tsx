import {
  Button,
  Flex,
  Form,
  Modal,
  msgSuccess,
  type ModalProps,
} from '@slt/base-ui';
import { parseJSON, type CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  basicPlatformRolloutBaseConfGet,
  basicPlatformRolloutGoodsFixedDataUpdate,
} from '@slt/services';
import {
  PlatformRolloutWayEnum,
  type PlatformRolloutConfValue,
} from '@slt/services';

import { PlatformTypeEnum } from '@slt/utils';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { usePlatformRolloutModalContext } from '../contexts';
import { freightTemplateListName } from './constants';
import { DyContent } from './DyContent';
import { TbContent } from './TbContent';
import type { RolloutSettingsModalRef } from './types';
import { CommonRolloutContent } from './CommonContent';
import { isEmpty, isNil } from 'lodash-es';
import {
  formatYouZanAfterSaleServiceInitValue,
  formatYouZanAfterSaleServiceSubmit,
  formatYouZanAutoListingTimeSubmit,
  formatYouZanDeliverySettingInitValue,
  formatYouZanDeliverySettingSubmit,
} from '@/pages/storeSettingsDetail/components/Youzan/getFormConfig';
import PriceAndInventoryModal, {
  type InventoryAndPriceDataItem,
} from './PriceAndInventoryModal';
import { net } from '@slt/net';
import { convertToFixedSpuData } from '../executeRollout/util';

type Props = {
  maskArea: ModalProps['maskArea'];
  /** 铺货入口 */
  rolloutWay?: PlatformRolloutWayEnum;
  targetIds?: string[];
  onOk: (values: CommonRecord) => void;
};

/**
 * @description 直接铺货的铺货设置
 * @author anye
 * @date 2025-01-10
 */
export const RolloutSettingsModal = forwardRef<RolloutSettingsModalRef, Props>(
  (props, ref) => {
    const { maskArea, onOk, rolloutWay, targetIds } = props;
    const priceAndInventoryModalRef = useRef(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [formLoading, setFormLoading] = useState(false);

    const { selectedPlatform, selectedShops, validTargetIds, editPriceSource } =
      usePlatformRolloutModalContext();
    const [form] = Form.useForm<CommonRecord>();

    const { mutate: mutateGetBaseConf, data: originalConf } = useMutation(
      basicPlatformRolloutBaseConfGet,
    );

    const labelWidth = useMemo((): number | undefined => {
      switch (Number(selectedPlatform?.key)) {
        case PlatformTypeEnum['小红书']: {
          return 147;
        }
        case PlatformTypeEnum['淘宝']: {
          return 96;
        }
        case PlatformTypeEnum['天猫']: {
          return 110;
        }
        case PlatformTypeEnum['抖音']: {
          return 90;
        }
        case PlatformTypeEnum['拼多多']: {
          return 96;
        }
      }
    }, [selectedPlatform?.key]);

    const formContent = useMemo((): ReactNode => {
      switch (Number(selectedPlatform?.key)) {
        case PlatformTypeEnum['抖音']: {
          return <DyContent />;
        }
        case PlatformTypeEnum['淘宝']: {
          return <TbContent />;
        }
        case PlatformTypeEnum['拼多多']: {
          return <CommonRolloutContent />;
        }
        default: {
          return <CommonRolloutContent />;
        }
      }
    }, [selectedPlatform?.key]);

    const echoData = useCallback(async () => {
      if (!selectedPlatform) {
        return;
      }

      const { data } = await mutateGetBaseConf(Number(selectedPlatform.key));
      if (data) {
        const {
          fareTemplates,
          aftersaleAddresses,
          logisticPlans,
          ...restValues
        } = parseJSON<PlatformRolloutConfValue>(data.confValue, 'object');

        const templateList = selectedShops.map((shop) => {
          const exist = fareTemplates?.find((r) => r.shopId === shop.id);
          if (exist) {
            return exist;
          } else {
            return {
              shopId: shop.id,
              shopName: shop.shopName,
            };
          }
        });

        switch (Number(selectedPlatform.key)) {
          case PlatformTypeEnum['抖音']: {
            form.setFieldsValue({
              ...restValues,
              [freightTemplateListName]: templateList,
            });
            break;
          }
          case PlatformTypeEnum['淘宝']: {
            form.setFieldsValue({
              ...restValues,
              [freightTemplateListName]: templateList,
            });
            break;
          }
          case PlatformTypeEnum['天猫']: {
            form.setFieldsValue({
              ...restValues,
              [freightTemplateListName]: templateList,
            });
            break;
          }
          case PlatformTypeEnum['拼多多']: {
            form.setFieldsValue({
              ...restValues,
              shipmentLimitSecond: restValues.shipmentLimitSecond
                ? restValues.shipmentLimitSecond
                : 0,
              deliveryOneDay: restValues.shipmentLimitSecond ? 1 : 0,
              [freightTemplateListName]: templateList,
            });
            break;
          }
          case PlatformTypeEnum['小红书']: {
            const logisticPlansList = selectedShops.map((shop) => {
              const exist = logisticPlans?.find(
                (r: any) => r.shopId === shop.id,
              );
              if (exist) {
                return exist;
              } else {
                return {
                  shopId: shop.id,
                  shopName: shop.shopName,
                };
              }
            });

            let deliveryTime: number | undefined = undefined;

            if (!isNil(restValues.deliveryTime)) {
              deliveryTime = restValues.deliveryTime?.time
                ? Number(restValues.deliveryTime.time)
                : 0;
            }

            form.setFieldsValue({
              ...restValues,
              deliveryTime,
              [freightTemplateListName]: templateList,
              logisticPlans: logisticPlansList,
            });
            break;
          }
          case PlatformTypeEnum['京东']: {
            form.setFieldsValue({
              ...restValues,
              [freightTemplateListName]: templateList,
            });
            break;
          }
          case PlatformTypeEnum['视频号小店']: {
            const aftersaleAddressList = selectedShops.map((shop) => {
              const exist = aftersaleAddresses?.find(
                (r: any) => r.shopId === shop.id,
              );
              if (exist) {
                return exist;
              } else {
                return {
                  shopId: shop.id,
                  shopName: shop.shopName,
                };
              }
            });

            form.setFieldsValue({
              ...restValues,
              [freightTemplateListName]: templateList,
              aftersaleAddresses: aftersaleAddressList,
            });
            break;
          }
          case PlatformTypeEnum['快手']: {
            form.setFieldsValue({
              ...restValues,
              [freightTemplateListName]: templateList,
            });
            break;
          }
          case PlatformTypeEnum['有赞']: {
            const {
              deliverySetting,
              isSupportBarter,
              supportUnconditionalReturn,
              ...otherValues
            } = restValues;

            form.setFieldsValue({
              ...otherValues,
              [freightTemplateListName]: templateList,
              ...formatYouZanDeliverySettingInitValue(deliverySetting),
              ...formatYouZanAfterSaleServiceInitValue(
                isSupportBarter,
                supportUnconditionalReturn,
              ),
            });
            break;
          }
        }
      }
    }, [form, mutateGetBaseConf, selectedPlatform, selectedShops]);

    const showModal = useCallback(async () => {
      setModalOpen(true);

      setFormLoading(true);
      await echoData();
      setFormLoading(false);
    }, [echoData]);

    const closeModal = useCallback(() => {
      setModalOpen(false);
      form.resetFields();
    }, [form]);
    const formatValues = useCallback(
      (values: CommonRecord) => {
        switch (Number(selectedPlatform?.key)) {
          case PlatformTypeEnum['拼多多']: {
            return {
              ...values,
              shipmentLimitSecond: values.shipmentLimitSecond
                ? values.shipmentLimitSecond
                : undefined,
              deliveryOneDay: values.shipmentLimitSecond ? 0 : 1,
            };
          }
          case PlatformTypeEnum['小红书']: {
            return {
              ...values,
              deliveryTime: {
                time: values.deliveryTime
                  ? `${values.deliveryTime}`
                  : undefined,
                type: values.deliveryTime ? 'RELATIVE_TIME_NEW' : 'TODAY',
              },
            };
          }
          case PlatformTypeEnum['有赞']: {
            const {
              deliverySetting,
              afterSaleService,
              isDisplay,
              autoListingTime,
              ...restValues
            } = values;

            return {
              ...restValues,
              ...formatYouZanDeliverySettingSubmit(deliverySetting),
              ...formatYouZanAfterSaleServiceSubmit(afterSaleService),
              ...formatYouZanAutoListingTimeSubmit(
                'rollout',
                isDisplay,
                autoListingTime,
              ),
            };
          }
          default: {
            return values;
          }
        }
      },
      [selectedPlatform?.key],
    );
    const onFormFinish = useCallback(
      (values: CommonRecord) => {
        const original = parseJSON<PlatformRolloutConfValue>(
          originalConf?.data?.confValue,
          'object',
        );

        const dataSource =
          priceAndInventoryModalRef?.current?.getDataSource() ?? [];

        let result = [];
        if (!isEmpty(dataSource)) {
          result = dataSource;
        } else if (!isEmpty(editPriceSource)) {
          //直接铺货只会有一个平台
          editPriceSource[selectedPlatform?.key].forEach((item) => {
            Object.keys(item).forEach((key) => {
              const items = item[key];
              items.forEach((priceItem) => {
                result.push(priceItem);
              });
            });
          });
        }

        onOk({
          ...original,
          ...formatValues(values),
          fixedSpuDatas: result?.length
            ? { [selectedPlatform?.key]: result }
            : {},
        });
      },
      [
        originalConf?.data?.confValue,
        editPriceSource,
        onOk,
        formatValues,
        selectedPlatform?.key,
      ],
    );

    useImperativeHandle(ref, () => ({ showModal, closeModal }));

    return (
      <Modal
        open={modalOpen}
        title="铺货设置"
        type="edit"
        size="m"
        maskArea={maskArea}
        destroyOnClose
        // okText="立即铺货"
        // cancelText="上一步"
        // onOk={() => {
        //   form.submit();
        // }}
        onCancel={closeModal}
        footer={() => {
          return (
            <Flex justify="end" gap={4}>
              <Button onClick={closeModal}>上一步</Button>

              <PriceAndInventoryModal
                rolloutWay={rolloutWay}
                targetIds={validTargetIds}
                platformType={Number(selectedPlatform?.key)}
                okText={
                  rolloutWay === PlatformRolloutWayEnum['通用铺货资料']
                    ? '修改并更新铺货资料'
                    : '确定'
                }
                ref={priceAndInventoryModalRef}
                onSubmit={(dataList: InventoryAndPriceDataItem[]) => {
                  const fixedSpuDatas = convertToFixedSpuData(
                    dataList,
                    selectedPlatform?.key,
                  );
                  return new Promise<void>((resolve, reject) => {
                    if (rolloutWay !== PlatformRolloutWayEnum.通用铺货资料) {
                      resolve();
                      return;
                    }

                    net
                      .fetch(
                        basicPlatformRolloutGoodsFixedDataUpdate({
                          platformDistributionSpuIds: validTargetIds,
                          platformType: Number(selectedPlatform?.key),
                          fixedSpuDatas,
                        }),
                      )
                      .then((res) => {
                        const { data, success, message } = res;
                        if (!data && !success) {
                          reject(new Error(`${message}`));
                          return;
                        }

                        msgSuccess('修改成功');
                        resolve();
                      })
                      .catch((error) => {
                        reject(new Error(`${error}`));
                      });
                  });
                }}
              >
                {(onClick) => {
                  return <Button onClick={onClick}>查看价格与库存</Button>;
                }}
              </PriceAndInventoryModal>

              <Button
                type="primary"
                onClick={() => {
                  form.submit();
                }}
              >
                立即铺货
              </Button>
            </Flex>
          );
        }}
      >
        <div className="max-h-[450px] px-sm">
          <Form
            form={form}
            enableUnsavedWarning={false}
            labelWidth={labelWidth}
            loading={formLoading}
            onFinish={onFormFinish}
          >
            {formContent}
          </Form>
        </div>
      </Modal>
    );
  },
);
