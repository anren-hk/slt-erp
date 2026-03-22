import { authIdsMap } from '@/constants/authIds';
import {
  Button,
  Checkbox,
  Flex,
  Form,
  Input,
  Modal,
  msgError,
  msgSuccess,
  Partition,
  PopoverFormItem,
  Table,
  Typography,
  type FormListFieldData,
  type TableColumnType,
} from '@slt/base-ui';
import { getGoodsInfoFieldValue } from '../utils';
import { useEffect, useMemo } from 'react';
import {
  getFieldCustomTitle,
  useFetchFieldCustomSettingData,
} from '@/components/biz';
import {
  FieldCustomBusinessType,
  FieldCustomFieldType,
  SystemLogType,
} from '@slt/utils';
import {
  customFieldReset,
  customFieldSetting,
  type CustomFieldRequests,
  type GoodsInfoFieldCustomSetting,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { OperationLogModal } from '@slt/biz-ui';
import { routerMap } from '@/router/routerMap';
import { useUserInfo } from '@/store/system';
import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';
import {
  goodsInfoColumnSettings,
  SelectedDimension,
} from '@/pages/goodsInfo/constants';
import { combinationGoodsColumnSettings } from '@/pages/combinationGoods/components/combinationGoodsList/constants';

export const GoodsInfoSetting = () => {
  const { authCheckMap } = useAuthCheckMap();
  const hasAuth = authCheckMap.fieldCustomSetting.setting;

  const titleList = useMemo(() => {
    const titleList = [
      ...Object.values(
        goodsInfoColumnSettings[SelectedDimension['按商品']].common,
      ),
      ...Object.values(
        goodsInfoColumnSettings[SelectedDimension['按商品']].base,
      ),
      ...Object.values(
        goodsInfoColumnSettings[SelectedDimension['按规格']].common,
      ),
      ...Object.values(
        goodsInfoColumnSettings[SelectedDimension['按规格']].base,
      ),
      ...Object.values(goodsInfoColumnSettings.common),
      ...Object.values(combinationGoodsColumnSettings),
    ].map((item) => item.title);

    const titleSet = new Set(titleList);

    return Array.from(titleSet);
  }, []);

  const [form] = Form.useForm<{ list: GoodsInfoFieldCustomSetting[] }>();

  const list = Form.useWatch('list', form);

  const { tenantId } = useUserInfo() ?? {};

  const { data, isLoading, reload } = useFetchFieldCustomSettingData(
    FieldCustomBusinessType.商品,
  );

  const { isMutating, mutate } = useMutation(customFieldSetting);
  const { isMutating: isResetting, mutate: reset } =
    useMutation(customFieldReset);

  useEffect(() => {
    form.setFieldValue('list', data);

    setTimeout(() => {
      void form.validateFields();
    }, 0);
  }, [data, form]);

  const handleDisplayNameBlur = (index: number) => {
    const value = form.getFieldValue(['list', index, 'displayName']) as string;

    if (!value.trim()) {
      const fieldName = form.getFieldValue([
        'list',
        index,
        'fieldName',
      ]) as string;

      form.setFieldValue(['list', index, 'displayName'], fieldName);
    }
  };

  const columns: TableColumnType<FormListFieldData>[] = [
    {
      title: '行号',
      key: 'index',
      width: 'rowIndex',
      align: 'center',
      render: (_, _record, index) => {
        return index + 1;
      },
    },
    {
      title: '字段名称',
      key: 'fieldName',
      align: 'center',
      render: (_, _record, index) => {
        const value = getGoodsInfoFieldValue({
          list,
          index,
          field: 'fieldName',
        });

        return value;
      },
    },
    {
      title: '显示名称',
      key: 'displayName',
      align: 'center',
      render: (_, _record, index) => {
        return (
          <PopoverFormItem
            name={[index, 'displayName']}
            className="mb-0"
            rules={[
              ({ getFieldValue }) => ({
                validator(_, value?: string) {
                  const list = getFieldValue(
                    'list',
                  ) as GoodsInfoFieldCustomSetting[];

                  if (
                    value?.trim() &&
                    (list?.some(
                      (item, i) => item.displayName === value && i !== index,
                    ) ||
                      titleList.includes(value.trim()))
                  ) {
                    return Promise.reject(
                      new Error(
                        '不允许跟其他自定义显示名称或商品信息字段名称重复',
                      ),
                    );
                  }

                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input maxLength={15} onBlur={() => handleDisplayNameBlur(index)} />
          </PopoverFormItem>
        );
      },
    },
    {
      title: '字段类型',
      key: 'fieldType',
      align: 'center',
      width: 'common',
      render: (_, _record, index) => {
        const value = getGoodsInfoFieldValue({
          list,
          index,
          field: 'fieldType',
        });

        if (value) {
          return FieldCustomFieldType[value];
        }

        return value;
      },
    },
    {
      title: '是否显示',
      key: 'show',
      align: 'center',
      width: 'common',
      render: (_, _record, index) => {
        return (
          <PopoverFormItem
            name={[index, 'show']}
            className="mb-0"
            valuePropName="checked"
          >
            <Checkbox />
          </PopoverFormItem>
        );
      },
    },
    {
      title: '是否必填',
      key: 'required',
      align: 'center',
      width: 'common',
      render: (_, _record, index) => {
        return (
          <PopoverFormItem
            name={[index, 'required']}
            className="mb-0"
            valuePropName="checked"
          >
            <Checkbox />
          </PopoverFormItem>
        );
      },
    },
  ];

  const handleReset = () => {
    Modal.confirm({
      title: '温馨提示',
      icon: null,
      content: '还原默认配置会清空所有已设置的信息，确认是否还原？',
      onOk: async () => {
        const { success } = await reset({
          businessType: FieldCustomBusinessType.商品,
        });

        if (success) {
          msgSuccess('还原成功');
          void reload();
        }
      },
    });
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const { list } = values;

      const customFieldRequests: CustomFieldRequests[] = list.map((item) => ({
        id: item.id,
        fieldCode: item.fieldCode,
        displayName: item.displayName,
        show: item.show,
        required: item.required,
      }));

      const { success } = await mutate({
        businessType: FieldCustomBusinessType.商品,
        customFieldRequests,
      });

      if (success) {
        msgSuccess('保存成功，请刷新商品页面');
        void reload();
      }
    } catch {
      msgError('不允许跟其他自定义显示名称或商品信息字段名称重复');
    }
  };

  return (
    <Partition
      title={getFieldCustomTitle(FieldCustomBusinessType.商品)}
      loading={isLoading || isMutating || isResetting}
      wrapperClassName="h-0 flex-1"
      className="h-full w-full"
    >
      <Flex vertical gap={8} className="h-full">
        <Flex align="center" justify="space-between">
          <Typography.Text type="secondary" className="text-base">
            设置商品自定义字段后，新增、编辑商品或导入商品时，可直接维护该自定义字段（支持商品信息与组合商品）。
          </Typography.Text>
          <Flex gap={8}>
            <Typography.Link
              authId={authIdsMap.fieldCustomSetting.setting}
              className="text-base"
              onClick={handleReset}
            >
              还原默认设置
            </Typography.Link>
            <OperationLogModal
              trigger={(onClick) => (
                <Typography.Link
                  className="text-base"
                  authId={authIdsMap.fieldCustomSetting.log}
                  onClick={onClick}
                >
                  日志
                </Typography.Link>
              )}
              tableId="1760509892610"
              isSpecialType={false}
              searchSource={SystemLogType.ERP}
              operateModule={routerMap.fieldCustomSetting.name}
              id={`${FieldCustomBusinessType.商品}-${tenantId}`}
            />
          </Flex>
        </Flex>
        <Form
          className="h-0 flex-1"
          enableUnsavedWarning={false}
          form={form}
          disabled={!hasAuth}
          onValuesChange={(changedValues: {
            list?: GoodsInfoFieldCustomSetting[];
          }) => {
            if (
              changedValues?.list?.some(
                (item: GoodsInfoFieldCustomSetting) => item.displayName,
              )
            ) {
              void form.validateFields();
            }
          }}
        >
          <Form.List name="list">
            {(fields) => (
              <Table
                id="1760150448243"
                rowKey="key"
                resizableHeader={false}
                columnsSetting={false}
                pagination={false}
                autoScrollY
                dataSource={fields}
                columns={columns}
              />
            )}
          </Form.List>
        </Form>
        <Flex justify="end">
          <Button type="primary" disabled={!hasAuth} onClick={handleSave}>
            保存
          </Button>
        </Flex>
      </Flex>
    </Partition>
  );
};
