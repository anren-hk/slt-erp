import type { FormInstance, FormItemConfigDTO, InputRef } from '@slt/base-ui';
import {
  Button,
  Checkbox,
  Divider,
  Flex,
  Form,
  Input,
  LifespanRangePicker,
  PlusOutlined,
  QuestionCircleOutlined,
  Select,
  Space,
  Tooltip,
  Typography,
  msgSuccess,
  msgWarn,
} from '@slt/base-ui';
import { useRef, useState } from 'react';
import { ShopType } from '@/components/biz/addShopModal/constants';
import { useMutation, useQuery } from '@slt/net-query';
import {
  omsAfterSaleStrategyAddRefundReason,
  omsAfterSaleStrategyRefundReasonList,
  type BasicShopSearchInputDTO,
} from '@slt/services';
import { trim } from 'lodash-es';
import DisclaimerModal from '../../../components/DisclaimerModal';
import StrategyCard from '../../../components/StrategyCard';
import { AUTOMATION_STRATEGY_OPTIONS } from '../../../constant';
import UseRange from './useRange';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

export const useFormConfig = (props: {
  form: FormInstance;
  selectedCondition: string[];
  updateShopList: (list: BasicShopSearchInputDTO[]) => void;
}) => {
  const { form, selectedCondition, updateShopList } = props;
  const { data: reasonList, isLoading } = useQuery(
    omsAfterSaleStrategyRefundReasonList(),
  );
  const [refundReasonEnum, setRefundReasonEnum] = useState<any[]>([]);
  const [disclaimerVisible, setDisclaimerVisible] = useState(false);
  const inputRef = useRef<InputRef>(null);
  const { mutate: addRefundReason } = useMutation(
    omsAfterSaleStrategyAddRefundReason,
  );
  const { openTab } = useOpenTab();

  const getInventoryBaseInfoConfigs = ({
    shopTypeList,
  }: {
    shopTypeList: any[];
  }): FormItemConfigDTO[] => {
    return [
      {
        key: 'type',
        fieldProps: {
          allowClear: true,
          placeholder: '请输入策略名称',
          maxLength: 30,
          showCount: true,
        },
        formItemProps: {
          label: '策略类型',
          name: 'type',
          initialValue: 1,
          rules: [{ required: true, message: '请输入策略名称' }],
        },
        renderFormItem: () => (
          <StrategyCard
            options={AUTOMATION_STRATEGY_OPTIONS.map((el) => {
              return {
                ...el,
                tooltip:
                  el.value === 2 ? (
                    <Flex vertical className="p-xs">
                      {el?.tooltip.map((subItem, index) => {
                        return (
                          <Typography.Text key={index} className="text-white">
                            {subItem?.title}：
                            <Typography.Link
                              onClick={() => window.open(subItem?.link)}
                            >
                              {subItem?.desc}
                            </Typography.Link>
                          </Typography.Text>
                        );
                      })}
                    </Flex>
                  ) : null,
              };
            })}
          />
        ),
      },
      {
        key: 'range',
        formItemProps: {
          label: '适用范围',
          name: 'range',
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'type',
        },
        renderFormItem: () => <UseRange shopTypeList={shopTypeList} />,
      },
      {
        key: 'strategyName',
        type: 'input',
        fieldProps: {
          allowClear: true,
          placeholder: '请输入策略名称',
          maxLength: 30,
          showCount: true,
        },
        formItemProps: {
          label: '策略名称',
          name: 'strategyName',
          rules: [{ required: true, message: '请输入策略名称' }],
        },
      },
      {
        formItemProps: {
          label: '生效时间',
          name: 'activeTime',
          rules: [{ required: true, message: '请选择生效时间' }],
        },
        fieldProps: {
          showTime: true,
          fieldNames: {
            start: 'activeTimeStart',
            end: 'activeTimeEnd',
          },
        },
        renderFormItem: () => {
          return <LifespanRangePicker needMinDate />;
        },
      },
      {
        key: 'shopIds',
        type: 'shopSelect',
        fieldProps: {
          labelInValue: false,
          mode: 'multiple',
          placeholder: '请选择',
          params: {
            enable: true,
            status: 1,
            typeList: [ShopType.OnlineShop],
          },
          customizeOptions: (data: BasicShopSearchInputDTO[]) => {
            updateShopList(data);

            const currentStrategy = form.getFieldValue('type') || 1;
            //当前策略试用店铺
            const currentStrategyShop = AUTOMATION_STRATEGY_OPTIONS.find(
              (el) => el.value === currentStrategy,
            )?.platformCategoryList;
            const canUseShops = data.filter((item) => {
              const extra = item.extra ? JSON.parse(item.extra) : {};
              return extra?.platformType
                ? currentStrategyShop?.includes(extra.platformType)
                : [];
            });
            return canUseShops.map((item) => {
              return (
                <Select.Option
                  {...item}
                  value={item.value}
                  key={item.value}
                  // 这个地方还需要selectedCondition编辑模式下需要排除当前选中得店铺
                  disabled={selectedCondition.includes(item.value)}
                >
                  <Flex gap={4} align="center">
                    <Typography.Text
                      ellipsis
                      className={
                        selectedCondition.includes(item.value)
                          ? 'text-disabled'
                          : ''
                      }
                    >
                      {item.key}
                    </Typography.Text>
                    {selectedCondition.includes(item.value) ? (
                      <Tooltip
                        title={
                          <>
                            当前店铺已关联其他同类型策略，无法选择。若需关联本策略，请先和原策略解绑
                            <Typography.Link
                              onClick={(e) => {
                                e.stopPropagation();
                                openTab(routerMap.afterSaleAuto.route, {
                                  search: {
                                    shopId: item.value,
                                  },
                                });
                              }}
                            >
                              查看已关联策略
                            </Typography.Link>
                          </>
                        }
                      >
                        <QuestionCircleOutlined />
                      </Tooltip>
                    ) : null}
                  </Flex>
                </Select.Option>
              );
            });
          },
        },
        formItemProps: {
          label: '店铺',
          name: 'shopIds',
          rules: [{ required: true, message: '请选择店铺' }],
        },
      },
      {
        type: 'inputNumber',
        formItemProps: {
          label: '单笔退款上限',
          name: 'singleRefundLimit',
          rules: [{ required: true, message: '请输入单笔退款上限' }],
        },
        fieldProps: {
          max: 9999999999,
          min: 1,
          suffix: '元',
        },
      },
      /***系统独有的 */
      {
        key: 'refundReason',
        type: 'select',
        fieldProps: {
          mode: 'multiple',
          allowClear: false,
          labelInValue: false,
          options:
            reasonList
              ?.concat(refundReasonEnum ?? [])
              .map((el: Record<string, string>) => ({
                label: el.value,
                value: el.value,
              })) || [],
          loading: isLoading,
          dropdownRender: (
            menu: React.ReactElement<
              any,
              string | React.JSXElementConstructor<any>
            >,
          ) => (
            <>
              {menu}
              <Divider style={{ margin: '8px 0' }} />
              <Space style={{ padding: '0 8px 4px' }}>
                <Input
                  placeholder="请输入新增售后原因"
                  ref={inputRef}
                  onKeyDown={(e) => e.stopPropagation()}
                />
                <Button
                  type="text"
                  icon={<PlusOutlined />}
                  onClick={async () => {
                    if (trim(inputRef.current?.input?.value)) {
                      const res = await addRefundReason({
                        refundReasonName: inputRef.current?.input?.value ?? '',
                      });
                      if (res.success) {
                        msgSuccess('新增售后原因成功');
                        setRefundReasonEnum([
                          ...refundReasonEnum,
                          {
                            key: inputRef.current?.input?.value,
                            value: inputRef.current?.input?.value,
                          },
                        ]);
                      }
                    } else {
                      msgWarn('请输入售后原因');
                    }
                  }}
                >
                  新增
                </Button>
              </Space>
            </>
          ),
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'type',
          showCondition: [
            {
              fieldKey: 'type',
              fieldValue: [1],
            },
          ],
        },
        formItemProps: {
          label: '售后原因',
          name: 'refundReason',
        },
      },
      {
        type: 'checkboxGroup',
        fieldProps: {
          options: [
            { label: '全部收货', value: 4 },
            { label: '部分收货', value: 5 },
          ],
        },
        formItemProps: {
          initialValue: [4],
          label: '收货状态',
          name: 'receiveStatus',
        },
      },
      {
        key: 'disclaimer',
        formItemProps: {
          label: ' ',
          name: 'disclaimer',
          valuePropName: 'checked',
          rules: [
            {
              validator: (_, value) =>
                value
                  ? Promise.resolve()
                  : Promise.reject(new Error('请阅读并同意免责声明')),
            },
          ],
        },
        renderFormItem: () => (
          <Flex align="center" gap={8} style={{ marginTop: 50 }}>
            <Form.Item name="disclaimer" valuePropName="checked" noStyle>
              <Checkbox />
            </Form.Item>
            <Typography.Text>
              我已阅读并同意
              <Typography.Link onClick={() => setDisclaimerVisible(true)}>
                《售后自动化策略免责声明》
              </Typography.Link>
            </Typography.Text>
            <DisclaimerModal
              open={disclaimerVisible}
              onOk={() => {
                form.setFieldValue('disclaimer', true);
                setDisclaimerVisible(false);
              }}
              onCancel={() => {
                setDisclaimerVisible(false);
                form.setFieldValue('disclaimer', false);
              }}
            />
          </Flex>
        ),
      },
    ];
  };

  return {
    getInventoryBaseInfoConfigs,
  };
};
