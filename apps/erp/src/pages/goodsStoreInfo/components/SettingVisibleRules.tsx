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
  basicDistributionBatchConfigVisibleRule,
  basicDistributionRulesVisibleFindOne,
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
  VisibleRangeEnum,
  visibleRangeMap,
  VisibleTypeEnum,
  visibleTypeMap,
} from '../utils/enum';

// 设置可见规则
type Props = {
  authId?: string;
  disabled?: boolean;
  id?: string;
  value?: CommonRecord;
  trigger?: ReactNode;
  tableRef?: RefObject<BizTableRef<any>>;
};

export const SettingVisibleRules = (props: Props) => {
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

  useEffect(() => {
    form.validateFields();
  }, [levelList, distributorInfoList, form]);

  const { mutate: saveVisibleRule, isMutating } = useMutation(
    basicDistributionBatchConfigVisibleRule,
  );

  const { mutate: mutateFindRule } = useMutation(
    basicDistributionRulesVisibleFindOne,
  );

  const onBeforeTrigger = useCallback(async () => {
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
      set(newData, 'subType', data?.subType ? String(data.subType) : undefined);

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

  const handleOk = (cb: () => void) => {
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
          subType: Number(distributionVisibleRuleInfo.subType),
          distributionVisibleRuleDetail: {
            ...distributionVisibleRuleInfo.distributionVisibleRuleDetail,
            distributorInfoList,
          },
        },
      };

      const { success, data } = await saveVisibleRule(params);

      if (success && data) {
        message.success('设置成功');
        tableRef.current?.reload();
        cb();
      }
    });
  };

  return (
    <Modal
      type="edit"
      title="设置可见规则"
      size="m"
      trigger={
        trigger ?? (
          <Typography.Text authId={authId}>设置可见规则</Typography.Text>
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
          className="px-sm py-xs"
          type="info"
          message="设置后，对选品市场和分销商城均生效"
          description={
            <Typography.Text>
              1、所有人可见：商品上架后，所有人均可看见
              <br />
              2、仅合作客户可见-全部合作客户可见：商品上架后，仅已合作客户可见
              <br />
              3、仅合作客户可见-指定合作客户可见：商品上架后，仅指定的已合作客户可见
              <br />
              4、仅合作客户可见-指定合作客户不可见：商品上架后，除开指定客户外，其他已合作客户可见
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
                    initialValue: VisibleTypeEnum.AllDistributor,
                  },
                  fieldProps: {
                    options: visibleTypeMap,
                  },
                },
                {
                  type: 'radio',
                  formItemProps: {
                    label: '可见范围',
                    name: 'subType',
                    initialValue: VisibleRangeEnum.CooperateDistributor,
                  },
                  fieldProps: {
                    options: visibleRangeMap,
                  },
                  itemUpdateConfig: {
                    showCondition: [
                      {
                        fieldKey: 'type',
                        fieldValue: [VisibleTypeEnum.MyDistributor],
                      },
                    ],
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
                        fieldValue: [VisibleTypeEnum.MyDistributor],
                      },
                      {
                        fieldKey: 'subType',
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
                        fieldValue: [VisibleTypeEnum.MyDistributor],
                      },
                      {
                        fieldKey: 'subType',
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
