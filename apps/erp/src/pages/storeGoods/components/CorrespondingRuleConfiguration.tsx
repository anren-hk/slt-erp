import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  Checkbox,
  EditableTable,
  Form,
  Modal,
  msgSuccess,
  Switch,
  SysTooltip,
  type EditableTableProps,
} from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicMatchingRuleBatchSaveOrUpdate,
  basicMatchingRuleListMatchingRule,
  basicMatchingRulePlatformMatchingAutoRefreshGet,
  type BasicMatchingRuleListMatchingRuleDTO,
} from '@slt/services';

type FormValues = {
  platformMatchingAutoRefresh?: boolean;
};

type RecordType = BasicMatchingRuleListMatchingRuleDTO & {
  auto?: boolean;
  manual?: boolean;
};

const columns: EditableTableProps<RecordType>['columns'] = [
  {
    title: '平台类型',
    key: 'platformDesc',
    width: 100,
    editable: false,
  },
  {
    title: '店铺名称',
    key: 'shopName',
    editable: false,
    ellipsis: true,
  },
  {
    title: '店铺规格编码自动对应',
    width: 140,
    key: 'auto',
    formItemProps: {
      valuePropName: 'checked',
    },
    renderFormItem: (record) => {
      return <Checkbox checked={record.auto} />;
    },
  },
  {
    title: '手工对应',
    key: 'manual',
    width: 100,
    formItemProps: {
      valuePropName: 'checked',
    },
    renderFormItem: (record) => {
      return <Checkbox checked={record.manual} />;
    },
  },
];

export const CorrespondingRuleConfiguration = ({
  tableRef,
  trigger,
}: {
  tableRef: RefObject<BizTableRef<any>>;
  trigger: ReactNode;
}) => {
  const [dataSource, setDataSource] = useState<RecordType[]>([]);

  const [form] = Form.useForm<FormValues>();

  const { mutate: batchSaveOrUpdate } = useMutation(
    basicMatchingRuleBatchSaveOrUpdate,
  );

  const { mutate: matchingRulePlatformMatchingAutoRefreshGet } = useMutation(
    basicMatchingRulePlatformMatchingAutoRefreshGet,
  );

  const { data, isLoading, reload } = useQuery(
    basicMatchingRuleListMatchingRule(),
    {
      queryOptions: {
        enabled: false,
      },
    },
  );

  useEffect(() => {
    if (data) {
      setDataSource(
        data.map((item) => {
          const { matchingConfig, ...restItem } = item;

          return {
            ...restItem,
            auto: matchingConfig !== 'manual',
            manual: matchingConfig === 'manual',
          };
        }),
      );
    }
  }, [data]);

  const getMatchingRuleConfig = useCallback(async () => {
    const res = await matchingRulePlatformMatchingAutoRefreshGet();
    if (res.success) {
      form.setFieldsValue({
        platformMatchingAutoRefresh: res.data || false,
      });
    }
  }, [form, matchingRulePlatformMatchingAutoRefreshGet]);

  const handleInit = () => {
    void reload();
    void getMatchingRuleConfig();
    return true;
  };

  const handleRecordSave = (record?: RecordType) => {
    if (!record) {
      return;
    }

    setDataSource((data) =>
      data.map((item) => {
        if (item.shopId === record.shopId) {
          // 原有值
          const { auto: itemAuto, manual: itemManual } = item;
          // 新值
          const { auto, manual } = record;

          if (itemAuto !== auto) {
            // 选择 auto
            return {
              ...item,
              auto: auto,
              manual: !auto,
            };
          }

          if (itemManual !== manual) {
            // 选择 manual
            return {
              ...item,
              auto: !manual,
              manual: manual,
            };
          }

          return record;
        }
        return item;
      }),
    );
  };

  const handleSave = (cb: () => void) => {
    void form.validateFields().then(async (values) => {
      const { platformMatchingAutoRefresh = false } = values;
      const configList = dataSource.map((item) => {
        const { id, shopId, manual } = item;

        let matchingConfig = 'auto';

        if (manual) {
          matchingConfig = 'manual';
        }

        return {
          id,
          shopId,
          matchingConfig,
        };
      });

      const params = {
        configList,
        platformMatchingAutoRefresh,
      };

      const { data, success } = await batchSaveOrUpdate(params);
      if (data && success) {
        msgSuccess('设置成功');
        tableRef.current?.reload();
        cb();
      }
    });
  };

  return (
    <Modal
      type="edit"
      title="对应规则配置"
      size="m"
      trigger={trigger}
      onBeforeTrigger={handleInit}
      onOk={handleSave}
    >
      <Form
        id="1758504952"
        name="correspondingRuleConfigurationForm"
        form={form}
        enableUnsavedWarning={false}
      >
        <Form.Item
          label={
            <>
              匹配系统商品成功后自动刷新未发货订单
              <SysTooltip title="店铺商品匹配系统商品成功后(包含手动对应)，将订单处理中包含此店铺商品的未发货订单全部替换为当前映射的系统商品。" />
            </>
          }
          name="platformMatchingAutoRefresh"
          style={{ marginBottom: 8 }}
          initialValue
        >
          <Switch />
        </Form.Item>
      </Form>
      <EditableTable
        id="correspondingRuleConfiguration"
        columnsSetting={false}
        resizableHeader={false}
        columns={columns}
        pagination={false}
        loading={isLoading}
        dataSource={dataSource}
        scroll={{
          y: 300,
        }}
        handleSave={handleRecordSave}
      />
    </Modal>
  );
};
