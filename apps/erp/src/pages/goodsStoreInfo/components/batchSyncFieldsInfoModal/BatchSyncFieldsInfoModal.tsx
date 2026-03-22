import type { IOption } from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  Alert,
  Checkbox,
  Condition,
  Flex,
  Form,
  Modal,
  Typography,
  msgWarn,
  useAuthProps,
  type ModalRef,
} from '@slt/base-ui';
import { enumTransformArray, type CommonRecord } from '@slt/base-utils';
import { batchOperationConfirm, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsChangeConfigSyncQueryConfigByType,
  basicGoodsBatchSyncGoodsInfoByConfig,
  type GoodsChangeConfigSyncSaveOrUpdateParams,
} from '@slt/services';
import { GoodsInfoSyncConfigField, GoodsInfoSyncConfigType } from '@slt/utils';
import { createStyles } from 'antd-style';
import { useCallback, useMemo, useRef, useState } from 'react';

const ownedComboGoodsSyncFields = [
  GoodsInfoSyncConfigField.选品市场分类,
  GoodsInfoSyncConfigField.宝贝链接抓图,
  GoodsInfoSyncConfigField.关联素材包,
  GoodsInfoSyncConfigField.主图,
  GoodsInfoSyncConfigField.详情图,
];

type FormValues = {
  checkAll: boolean;
  syncFields: Array<keyof GoodsChangeConfigSyncSaveOrUpdateParams>;
};

type Props = {
  tableRef?: React.RefObject<BizTableRef<CommonRecord>>;
  /** 同步类型
   * @default GoodsInfoSyncConfigType['商品']
   */
  syncType?: GoodsInfoSyncConfigType;
  /**
   * 当 syncType 为 GoodsInfoSyncConfigType['商品'] 时，需要区分是商品还是自有组合
   * @default 商品
   */
  goodsType?: '商品' | '自有组合';
  /** 传参时标识商品的取值字段
   * @default id
   */
  goodsIdKey?: string;
  /** 传参时标识商品的取值字段
   * @default goodsSkuNo
   */
  goodsSkuNoKey?: string;
};

export const BatchSyncFieldsInfoModal = (props: Props) => {
  const {
    tableRef,
    syncType = GoodsInfoSyncConfigType['商品'],
    goodsType = '商品',
    goodsIdKey = 'id',
    goodsSkuNoKey = 'goodsSkuNo',
  } = props;

  const modalRef = useRef<ModalRef>(null);
  const [configId, setConfigId] = useState<string>();

  const [form] = Form.useForm<FormValues>();
  const syncFields = Form.useWatch('syncFields', form) ?? [];

  const { openTab } = useOpenTab();
  const { styles } = useStyles();

  const { hasAuth: hasGoodsCodeAuth } = useAuthProps({
    authId: '2318',
  }); // 是否有商品信息-修改商品编码/规格编码的权限
  const { hasAuth: hasInfoCodeAuth } = useAuthProps({
    authId: '2320',
  }); // 是否有平台铺货资料-修改资料编码/规格编码的权限

  const { mutate: echoAsync, isMutating: echoLoading } = useMutation(
    basicGoodsChangeConfigSyncQueryConfigByType,
  );
  const { mutate: saveAsync, isMutating: saveLoading } = useMutation(
    basicGoodsBatchSyncGoodsInfoByConfig,
  );

  /** 同步商品信息 */
  const isSyncGoodsInfo = useMemo(
    () => syncType === GoodsInfoSyncConfigType['商品'],
    [syncType],
  );

  const { title, btnText, syncFieldsOptions, allSyncFields } = useMemo(() => {
    const options = enumTransformArray<{
      label: string;
      value: GoodsInfoSyncConfigField;
    }>(GoodsInfoSyncConfigField).reduce((total: IOption[], item) => {
      const { label, value } = item;

      if (isSyncGoodsInfo && goodsType === '自有组合') {
        if (ownedComboGoodsSyncFields.includes(value)) {
          total.push(item);
        }

        return total;
      }

      if (value === GoodsInfoSyncConfigField['商品编码']) {
        // 商品编码要判断是否有编辑权限才展示
        const showCode = isSyncGoodsInfo ? hasGoodsCodeAuth : hasInfoCodeAuth;
        if (showCode) {
          total.push(item);
        }
      } else {
        total.push({
          label: !isSyncGoodsInfo && label === '商品名称' ? '资料名称' : label,
          value,
        });
      }

      return total;
    }, []);

    return {
      title: `批量同步${isSyncGoodsInfo ? `${goodsType === '商品' ? '商品信息' : '组合商品'}至平台铺货资料` : '平台铺货资料至商品信息'}`,
      btnText: isSyncGoodsInfo
        ? `同步${goodsType === '商品' ? '商品信息' : '组合商品'}至平台资料`
        : '同步平台资料至商品信息',
      syncFieldsOptions: options,
      allSyncFields: options.map((r) => r.value) as Array<
        keyof GoodsChangeConfigSyncSaveOrUpdateParams
      >,
    };
  }, [isSyncGoodsInfo]);

  const handleToSystemConfig = useCallback(() => {
    openTab(routerMap.systemConfiguration.route);
  }, [openTab]);

  const alterMessage = useMemo(() => {
    if (isSyncGoodsInfo && goodsType === '自有组合') {
      return (
        <Flex vertical>
          <Typography.Text className="text-primary">
            1、图片同步时，采用的覆盖更新的方式
          </Typography.Text>
          <Typography.Text>2、同步时按组合编码匹配</Typography.Text>
          <Typography.Text>
            3、组合编码、组合名称、定价、重量、标准售价、最低售价、基础分销价、1~5级分销价是默认同步的，不需要操作
          </Typography.Text>
          <Condition visible={isSyncGoodsInfo}>
            <Typography.Text>
              4、可以到系统配置-商品配置去设置组合商品修改后默认同步到平台铺货资料&nbsp;&nbsp;
              <Typography.Link authId="2116" onClick={handleToSystemConfig}>
                去设置
              </Typography.Link>
            </Typography.Text>
          </Condition>
        </Flex>
      );
    }

    return (
      <Flex vertical>
        <Typography.Text className="text-primary">
          1、图片同步时，采用的覆盖更新的方式
        </Typography.Text>
        <Typography.Text>2、同步时按商品编码+规格编码匹配</Typography.Text>
        <Typography.Text>
          3、标准售价/最低售价/基础分销价/1~5级分销价是默认同步的，不需要操作
        </Typography.Text>
        <Condition visible={isSyncGoodsInfo}>
          <Typography.Text>
            4、可以到系统配置-商品配置去设置商品信息修改后默认同步到平台铺货资料&nbsp;&nbsp;
            <Typography.Link authId="2116" onClick={handleToSystemConfig}>
              去设置
            </Typography.Link>
          </Typography.Text>
        </Condition>
      </Flex>
    );
  }, [isSyncGoodsInfo, goodsType]);

  const { indeterminate, checkedAll } = useMemo(
    () => ({
      checkedAll: syncFields.length === syncFieldsOptions.length,
      indeterminate:
        !!syncFields.length && syncFields.length < syncFieldsOptions.length,
    }),
    [syncFields.length, syncFieldsOptions.length],
  );

  const handleCheckAll = useCallback(
    (checked: boolean) => {
      form.setFieldsValue({
        syncFields: checked ? allSyncFields : [],
      });
    },
    [allSyncFields, form],
  );

  const handleBeforeTrigger = useCallback(() => {
    const selectedRows =
      tableRef?.current?.getSelectedRows().selectedRows ?? [];
    if (!selectedRows.length) {
      msgWarn('请先勾选数据');
      return false;
    }

    return true;
  }, [tableRef]);

  const handleInit = useCallback(async () => {
    const res = await echoAsync(syncType);
    const { success, data } = res;
    if (success) {
      setConfigId(data?.id);
    }
  }, [echoAsync, syncType]);

  const handleOk = useCallback(() => {
    form.submit();
  }, [form]);

  const handleFinish = useCallback(
    async (values: FormValues) => {
      const selectedRows =
        tableRef?.current?.getSelectedRows().selectedRows ?? [];
      const goodsIdList = selectedRows.map((r) => r?.[goodsIdKey] ?? '');
      const goodsSkuNoList = selectedRows
        .map((r) => r?.[goodsSkuNoKey])
        .filter(Boolean);
      const params: GoodsChangeConfigSyncSaveOrUpdateParams = {
        id: configId,
        type: syncType,
        enable: 1,
        goodsIdList,
      };
      if (goodsSkuNoList.length > 0) {
        params.goodsSkuNoList = goodsSkuNoList;
      }

      allSyncFields.forEach((key) => {
        params[key as `${GoodsInfoSyncConfigField}`] =
          !!values?.syncFields?.includes(key);
      });

      const reload = () => {
        tableRef?.current?.reload();
        modalRef?.current?.onClose();
      };

      const res = await saveAsync(params);
      if (res.success && res.data) {
        batchOperationConfirm({
          response: res,
          tableId: 'batchSyncFields',
          copyKey: 'code',
          successMsg: '同步成功',
          reload,
          getTableColumns: () => [
            {
              title: '商品编码',
              dataIndex: 'code',
              key: 'code',
            },
            {
              title: '商品名称',
              dataIndex: 'name',
              key: 'name',
            },
            {
              title: '失败原因',
              dataIndex: 'failureReason',
              key: 'failureReason',
            },
          ],
        });
      }
    },
    [
      allSyncFields,
      configId,
      goodsIdKey,
      saveAsync,
      syncType,
      tableRef,
      goodsSkuNoKey,
    ],
  );

  return (
    <Modal
      type="edit"
      size="l"
      ref={modalRef}
      title={title}
      confirmLoading={saveLoading}
      onBeforeTrigger={handleBeforeTrigger}
      trigger={
        <Typography.Text onClick={handleInit}>{btnText}</Typography.Text>
      }
      onOk={handleOk}
    >
      <Alert type="info" message={alterMessage} />
      <Form
        enableUnsavedWarning={false}
        form={form}
        layout="vertical"
        loading={echoLoading}
        className={styles.sync_fields_info_form}
        initialValues={{ syncFields: allSyncFields }}
        onFinish={handleFinish}
      >
        <Form.Item className="mb-0">
          <Typography.Text>请勾选需要同步的字段</Typography.Text>
        </Form.Item>
        <Form.Item className="mb-0">
          <Checkbox
            indeterminate={indeterminate}
            checked={checkedAll}
            onChange={(e) => handleCheckAll(e.target.checked)}
          >
            全选
          </Checkbox>
        </Form.Item>
        <Form.Item name="syncFields">
          <Checkbox.Group className="w-full" options={syncFieldsOptions} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

const useStyles = createStyles(({ token, prefixCls, css }) => {
  return {
    sync_fields_info_form: css`
      margin-top: ${token.marginSM}px;

      .${prefixCls}-form-item {
        .${prefixCls}-checkbox-wrapper {
          width: 19%;
          line-height: 32px;
        }
      }
    `,
  };
});
