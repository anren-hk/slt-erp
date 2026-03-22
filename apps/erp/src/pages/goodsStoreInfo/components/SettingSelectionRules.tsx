import {
  Alert,
  ConfigForm,
  Flex,
  Form,
  message,
  Modal,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicDistributionBatchConfigProductSelect,
  basicDistributionRulesProductSelectFindOne,
  basicDistributorMerchantSelectInput,
} from '@slt/services';
import { set } from 'lodash-es';
import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { useGoodsStoreInfoContext } from '../context/PageContext';
import {
  distributorLevelMap,
  selectionTypeMap,
  VisibleRangeEnum,
} from '../utils/enum';

// 设置选品规则
type Props = {
  authId?: string;
  disabled?: boolean;
  id?: string;
  value?: CommonRecord;
  trigger?: ReactNode;
  tableRef?: RefObject<BizTableRef<any>>;
};

export const SettingSelectionRules = (props: Props) => {
  const { authId, disabled, id, value, trigger, tableRef: pTableRef } = props;

  const [ruleInfo, setRuleInfo] = useState<CommonRecord>();

  const initialValues = value ?? ruleInfo;

  const [form] = Form.useForm<CommonRecord>();
  const { tableRef: goodsStoreTableRef } = useGoodsStoreInfoContext();

  const tableRef = pTableRef ?? goodsStoreTableRef;

  const levelList = Form.useWatch(
    ['distributionVisibleRuleDetail', 'distributionLevelList'],
    form,
  );
  const distributorInfoList = Form.useWatch(
    ['distributionVisibleRuleDetail', 'distributorInfoList'],
    form,
  );

  const { mutate: mutateFindRule } = useMutation(
    basicDistributionRulesProductSelectFindOne,
  );

  const { mutate: saveProductSelect, isMutating } = useMutation(
    basicDistributionBatchConfigProductSelect,
  );

  const onBeforeTrigger = useCallback(async (): Promise<boolean> => {
    if (!id) {
      const selectedRowKeys =
        tableRef.current?.getSelectedRows().selectedRowKeys;
      if (!selectedRowKeys?.length) {
        message.info('请先勾选数据');
        return false;
      }
    } else if (!value) {
      const { data } = await mutateFindRule(id);
      const newData: CommonRecord = { ...data }; // 保留原始数据

      // 只转换需要处理的字段
      set(newData, 'type', data?.type ? String(data.type) : undefined);

      if (data?.distributionVisibleRuleDetail?.distributorInfoList?.length) {
        set(
          newData,
          'distributionVisibleRuleDetail.distributorInfoList',
          data.distributionVisibleRuleDetail.distributorInfoList.map(
            (r: CommonRecord) => ({
              label: r.distributorName,
              value: r.id,
            }),
          ),
        );
      }

      setRuleInfo(newData);

      setTimeout(() => {
        form.resetFields();
      }, 0);
    }

    return true;
  }, [form, id, mutateFindRule, tableRef, value]);

  const handleOk = async (cb: () => void) => {
    form.validateFields().then(async (distributionVisibleRuleInfo) => {
      const selectedRowKeys =
        tableRef.current?.getSelectedRows().selectedRowKeys || [];

      const distributorInfoList =
        distributionVisibleRuleInfo?.distributionVisibleRuleDetail?.distributorInfoList?.map(
          (item: any) => ({
            id: item.value,
            distributorName: item.label,
          }),
        );

      const params = {
        distributionSpuIdList: id ? [id] : selectedRowKeys,
        distributionVisibleRuleInfo: {
          type: Number(distributionVisibleRuleInfo.type),
          distributionVisibleRuleDetail: {
            ...distributionVisibleRuleInfo.distributionVisibleRuleDetail,
            distributorInfoList,
          },
        },
      };

      const { success, data } = await saveProductSelect(params);

      if (success && data) {
        message.success('设置成功');
        tableRef.current?.reload();
        cb();
      }
    });
  };

  useEffect(() => {
    form.validateFields();
  }, [levelList, distributorInfoList, form]);

  return (
    <Modal
      type="edit"
      title="设置选品规则"
      trigger={
        trigger ?? (
          <Typography.Text authId={authId}>设置选品规则</Typography.Text>
        )
      }
      footer={disabled ? false : undefined}
      okButtonProps={{
        loading: isMutating,
      }}
      onBeforeTrigger={onBeforeTrigger}
      onOk={handleOk}
      onCancel={() => {
        setRuleInfo(undefined);
      }}
    >
      <Flex vertical gap={16}>
        <Alert
          type="info"
          message="设置后，对选品市场和分销商城均生效"
          description={
            <Typography.Text>
              1、已合作客户可选品：商品上架后，仅已合作客户可选品
              <br />
              2、指定客户可选品：商品上架后，仅指定的已合作客户可选品
              <br />
              3、指定客户不可选品：商品上架后，除开指定客户外，其他已合作客户可选品
            </Typography.Text>
          }
        />
        <Flex className="px-sm">
          <Form
            clearOnDestroy
            enableUnsavedWarning={false}
            form={form}
            labelCol={{ flex: '70px' }}
            disabled={disabled}
            initialValues={initialValues}
          >
            <ConfigForm
              proportion={1}
              list={[
                {
                  type: 'radio',
                  formItemProps: {
                    name: 'type',
                    initialValue: VisibleRangeEnum.CooperateDistributor,
                  },
                  fieldProps: {
                    options: selectionTypeMap,
                  },
                },
                {
                  type: 'select',
                  formItemProps: {
                    label: '按等级选择',
                    name: [
                      'distributionVisibleRuleDetail',
                      'distributionLevelList',
                    ],
                    rules: [
                      ({ getFieldValue }) => ({
                        validator() {
                          const levelList = getFieldValue([
                            'distributionVisibleRuleDetail',
                            'distributionLevelList',
                          ]);

                          const distributorInfoList = getFieldValue([
                            'distributionVisibleRuleDetail',
                            'distributorInfoList',
                          ]);

                          if (
                            !levelList?.length &&
                            !distributorInfoList?.length
                          ) {
                            return Promise.reject('');
                          }

                          return Promise.resolve();
                        },
                      }),
                    ],
                  },
                  fieldProps: {
                    options: distributorLevelMap,
                    maxTagCount: 'responsive',
                    mode: 'multiple',
                  },
                  itemUpdateConfig: {
                    showCondition: [
                      {
                        fieldKey: 'type',
                        fieldValue: [
                          VisibleRangeEnum.SpecifiedDistributor,
                          VisibleRangeEnum.ExcludeDistributor,
                        ],
                      },
                    ],
                  },
                },
                {
                  type: 'clientSelect',
                  formItemProps: {
                    label: '手工指定',
                    name: [
                      'distributionVisibleRuleDetail',
                      'distributorInfoList',
                    ],
                    rules: [
                      ({ getFieldValue }) => ({
                        validator() {
                          const levelList = getFieldValue([
                            'distributionVisibleRuleDetail',
                            'distributionLevelList',
                          ]);

                          const distributorInfoList = getFieldValue([
                            'distributionVisibleRuleDetail',
                            'distributorInfoList',
                          ]);

                          if (
                            !levelList?.length &&
                            !distributorInfoList?.length
                          ) {
                            return Promise.reject('至少添加一条指定规则');
                          }

                          return Promise.resolve();
                        },
                      }),
                    ],
                  },
                  fieldProps: {
                    request: basicDistributorMerchantSelectInput,
                    params: {
                      cooperationStatus: 4, // 已合作的分销商
                      enable: true,
                      permission: false,
                    },
                    labelInValue: true,
                    mode: 'multiple',
                  },
                  itemUpdateConfig: {
                    showCondition: [
                      {
                        fieldKey: 'type',
                        fieldValue: [
                          VisibleRangeEnum.SpecifiedDistributor,
                          VisibleRangeEnum.ExcludeDistributor,
                        ],
                      },
                    ],
                  },
                },
              ]}
            />
          </Form>
        </Flex>
      </Flex>
    </Modal>
  );
};
