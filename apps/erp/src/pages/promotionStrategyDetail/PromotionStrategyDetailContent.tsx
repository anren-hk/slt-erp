import { useActions } from '@/store/system';
import {
  Button,
  Flex,
  Form,
  FullSpin,
  message,
  Partition,
  Radio,
  type EditableTableRef,
} from '@slt/base-ui';
import {
  defaultDateFormat,
  enumTransformMap,
  parseJSON,
} from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  basicPromotionStrategyCreate,
  basicPromotionStrategyGet,
  basicPromotionStrategyUpdate,
  PromotionStrategyType,
} from '@slt/services';
import { useMount } from 'ahooks';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import {
  Fragment,
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { BaseInfoContent } from './BaseInfoContent';
import { ConfirmDuplicatedRules } from './ConfirmDuplicatedRules';
import { GoodsContent } from './GoodsContent';
import { PackageRulesContent } from './PackageRulesContent';
import { TargetUsersContent } from './TargetUsersContent';
import {
  type ConfirmDuplicatedRulesRef,
  type IFormData,
  type PackageRule,
  type PromotionStrategyDetailContentProps,
  type RuleContentType,
  type TargetUserDetailVO,
} from './types';
import { isNil } from 'lodash-es';

/**
 * @description 新增/编辑 促销规则
 * @author anye
 * @date 2024-11-01
 */
export const PromotionStrategyDetailContent = (
  props: PromotionStrategyDetailContentProps,
) => {
  const { ruleId, type } = props;
  const isEdit = type === 'edit';

  const [saveLoading, setSaveLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formData, setFormData] = useState<IFormData>();

  const packageRulesContentRef = useRef<EditableTableRef>(null);
  const confirmDuplicatedRulesRef = useRef<ConfirmDuplicatedRulesRef>(null);

  const [form] = Form.useForm<IFormData>();
  const { closeActiveTab, closeAndRefreshPrevTab } = useActions();
  const targetType = Form.useWatch('targetType', form);

  const { mutate: mutatePromotionStrategyCreate } = useMutation(
    basicPromotionStrategyCreate,
  );

  const { mutate: mutatePromotionStrategyUpdate } = useMutation(
    basicPromotionStrategyUpdate,
  );

  const { mutate: mutatePromotionStrategyGet } = useMutation(
    basicPromotionStrategyGet,
  );

  const echoData = useCallback(async () => {
    if (!ruleId) {
      message.error('参数错误');
      return;
    }

    setFormLoading(true);
    const { success, data } = await mutatePromotionStrategyGet({ id: ruleId });
    setFormLoading(false);

    if (success && data) {
      const { ruleContent, name, description, startTime, endTime, type } =
        data ?? {};
      const rule = parseJSON<RuleContentType>(ruleContent, 'object');
      const gmtRange: [Dayjs, Dayjs] = [
        dayjs(startTime, defaultDateFormat.time),
        dayjs(endTime, defaultDateFormat.time),
      ];
      const participatingGoods = rule.participatingGoodsList?.map((r) => ({
        ...r,
        price: r.pricingPrice,
      }));
      const packageRules = rule.packageRule?.details;
      const packageType = Number(rule.packageRule?.type || 1);
      const targetUsers = rule.targetUsers.details.map((r) => ({
        ...r,
        id: `${r.id}`,
      }));
      const targetType = Number(rule.targetUsers.type || 1);

      setFormData({
        name,
        description,
        gmtRange,
        participatingGoods,
        packageRules,
        packageType,
        targetUsers,
        targetType,
        type: enumTransformMap(PromotionStrategyType)[type],
      });

      setTimeout(() => {
        form.resetFields();
      }, 100);
    }
  }, [form, mutatePromotionStrategyGet, ruleId]);

  const items = useMemo((): Array<{
    key: string;
    title: string;
    children: ReactNode;
  }> => {
    return [
      { key: '基本信息', title: '基本信息', children: <BaseInfoContent /> },
      {
        key: '参与商品',
        title: '参与商品',
        children: (
          <Form.Item
            name="participatingGoods"
            rules={[
              {
                validator: (_, value) => {
                  if (!value?.length) {
                    return Promise.reject(new Error('请至少添加一个参与商品'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <GoodsContent form={form} />
          </Form.Item>
        ),
      },
      {
        key: '打包规则',
        title: '打包规则',
        children: (
          <Fragment>
            <Form.Item name="packageType" label="优惠内容" initialValue={1}>
              <Radio.Group
                className="!ml-sm"
                options={[
                  { label: '商品单价', value: 1 },
                  // { label: '商品总价', value: 2 },
                ]}
              />
            </Form.Item>
            <Form.Item
              name="packageRules"
              rules={[
                {
                  validator: (_, list: PackageRule[]) => {
                    if (!list?.length) {
                      return Promise.reject(
                        new Error('请至少添加一条打包规则'),
                      );
                    }

                    const hasEmptyField = list.some(
                      (item) => isNil(item.count) || isNil(item.price),
                    );

                    if (hasEmptyField) {
                      return Promise.reject(
                        new Error('任选数量和商品单价均为必填项'),
                      );
                    }

                    return Promise.resolve();
                  },
                },
              ]}
            >
              <PackageRulesContent
                form={form}
                editableTableRef={packageRulesContentRef}
              />
            </Form.Item>
          </Fragment>
        ),
      },
      {
        key: '适用对象',
        title: '适用对象',
        children: (
          <Fragment>
            <Form.Item name="targetType" label="适用客户" initialValue={1}>
              <Radio.Group
                className="!ml-sm"
                options={[
                  { label: '全部客户', value: 1 },
                  { label: '指定客户', value: 2 },
                  { label: '排除客户', value: 3 },
                ]}
              />
            </Form.Item>
            {targetType !== 1 ? (
              <Form.Item
                name="targetUsers"
                rules={[
                  {
                    validator: (_, list: TargetUserDetailVO[]) => {
                      if (!list?.length) {
                        return Promise.reject(new Error('请至少添加一个客户'));
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <TargetUsersContent form={form} />
              </Form.Item>
            ) : null}
          </Fragment>
        ),
      },
    ];
  }, [form, targetType]);

  const saveStrategy = useCallback(
    async (values: IFormData, entryType: 'default' | 'continue') => {
      const {
        name,
        description,
        gmtRange,
        participatingGoods,
        packageRules,
        packageType,
        targetUsers,
        targetType,
      } = values;

      const startTime = gmtRange[0].format(defaultDateFormat.time);
      const endTime = gmtRange[1].format(defaultDateFormat.time);
      const packageRule: RuleContentType['packageRule'] = {
        type: packageType,
        details: packageRules,
      };
      const targetUserDetails =
        targetUsers?.map(
          (r): TargetUserDetailVO => ({
            id: String(r.id),
            name: r.name,
            level: r.level,
          }),
        ) ?? [];
      const users: RuleContentType['targetUsers'] = {
        type: targetType,
        details: targetUserDetails,
      };
      const participatingGoodsList = participatingGoods?.map((r) => {
        const { goodsSkuId, goodsSpuId, ...rest } = r;
        return {
          ...rest,
          goodsSkuId: String(goodsSkuId),
          goodsSpuId: String(goodsSpuId),
        };
      });
      const ruleContent = JSON.stringify({
        participatingGoodsList,
        packageRule,
        targetUsers: users,
      });

      setSaveLoading(true);
      const api = isEdit
        ? mutatePromotionStrategyUpdate({
            id: `${ruleId}`,
            name,
            type: 1,
            startTime,
            endTime,
            description,
            ruleContent,
          })
        : mutatePromotionStrategyCreate({
            name,
            type: 1,
            startTime,
            endTime,
            description,
            ruleContent,
            enable: 1,
          });
      const { data, message: msg } = await api;
      setSaveLoading(false);

      if (data?.success) {
        message.success(`${isEdit ? '编辑' : '新增'}成功`);
        closeAndRefreshPrevTab();
      } else if (
        data?.clashPromotionStrategyList?.length &&
        entryType !== 'continue'
      ) {
        confirmDuplicatedRulesRef.current?.show(
          data.clashPromotionStrategyList,
        );
      } else {
        message.error(msg || '保存失败');
      }
    },
    [
      closeAndRefreshPrevTab,
      isEdit,
      mutatePromotionStrategyCreate,
      mutatePromotionStrategyUpdate,
      ruleId,
    ],
  );

  const onContinueSave = useCallback(
    (filteredIds: Array<string>) => {
      const { targetUsers, ...restValues } = form.getFieldsValue();
      const newValues: IFormData = {
        ...restValues,
        targetUsers: targetUsers?.filter((r) => !filteredIds.includes(r.id)),
      };
      if (!newValues.targetUsers?.length) {
        message.warning('自动过滤后无可保存的分销商，请修改');
        return;
      }

      saveStrategy(newValues, 'continue');
    },
    [form, saveStrategy],
  );

  const onFormFinish = useCallback(
    async (values: IFormData) => {
      if (!!isEdit && !ruleId) {
        message.error('参数错误');
        return;
      }

      const isPackageRulesValid =
        await packageRulesContentRef.current?.validateFields();
      if (!isPackageRulesValid) {
        return;
      }

      saveStrategy(values, 'default');
    },
    [isEdit, ruleId, saveStrategy],
  );

  useMount(() => {
    if (ruleId) {
      echoData();
    }
  });

  return (
    <Flex className="h-full" vertical>
      <Form
        className="flex-1 overflow-y-auto overflow-x-clip"
        id="1730455975"
        form={form}
        enableUnsavedWarning
        initialValues={formData}
        autoFocusField={false}
        onFinish={onFormFinish}
      >
        <Flex vertical gap={8}>
          {items?.map((r) => {
            const { children, key, title } = r;
            return (
              <Partition title={title} key={key}>
                {children}
              </Partition>
            );
          })}
        </Flex>
      </Form>

      <Flex
        className="border-t border-solid border-border-secondary bg-white p-sm"
        vertical={false}
        justify="end"
        gap={8}
      >
        <Button
          type="default"
          onClick={() => {
            closeActiveTab();
          }}
        >
          取消
        </Button>
        <Button
          type="primary"
          onClick={() => {
            form.submit();
          }}
          loading={saveLoading}
        >
          保存
        </Button>
      </Flex>

      <ConfirmDuplicatedRules
        ref={confirmDuplicatedRulesRef}
        saveLoading={saveLoading}
        targetType={targetType}
        onContinueSave={onContinueSave}
      />

      <FullSpin spinning={formLoading} />
    </Flex>
  );
};
