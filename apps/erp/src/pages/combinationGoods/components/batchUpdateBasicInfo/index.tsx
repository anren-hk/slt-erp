/*
 * @description: 批量修改基本信息
 */
import React from 'react';
import { net } from '@slt/net';
import {
  Form,
  Typography,
  Flex,
  Modal,
  msgSuccess,
  ConfigForm,
  msgInfo,
  Alert,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { enumTransformArray } from '@slt/base-utils';
import { GoodsCategoryCascader, type BizTableRef } from '@slt/biz-ui';
import { GoodsCombineType } from '@slt/utils';
import { MerchantCreateCategorySelect } from '@/components/biz/appConfigForm/formComponents/MerchantCreateCategorySelect';
import {
  CombinationPrintType,
  OrderDisplayMethod,
} from '@/pages/combinationGoodsDetail/constants/data';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsBatchModifyBaseData,
  type BatchUpdateGroupGoods,
} from '@slt/services';
import { CategoryTreeTypeEnum } from '@/constants/common';

type Props = {
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
  /** 分销类型：'ownCombination' 自有，'distributionCombination' 分销 */
  activeKey: string;
};

const BatchUpdateBasicInfo: React.FC<Props> = (props: Props) => {
  const { tableRef, activeKey } = props;
  const [form] = Form.useForm<BatchUpdateGroupGoods>();
  const isOwnCombination = activeKey === 'ownCombination';
  const { mutate: batchUpdate, isMutating } = useMutation(
    basicGoodsBatchModifyBaseData,
  );

  const handleInit = () => {
    // 获取选中的行
    const selectedRowKeys =
      tableRef?.current?.getSelectedRows()?.selectedRowKeys || [];
    if (selectedRowKeys.length === 0) {
      msgInfo('请先勾选数据');
      return false;
    }

    form.resetFields();
    return true;
  };

  const configFormList = React.useMemo(() => {
    const list: FormItemConfigDTO[] = [
      {
        key: 'bookCategoryId',
        formItemProps: {
          label: '选品市场分类',
          name: 'bookCategoryId',
        },
        renderFormItem: () => <GoodsCategoryCascader showSearch />,
      },
      {
        key: 'categoryCode',
        formItemProps: {
          label: '商家自建分类',
          name: 'categoryCode',
        },
        renderFormItem: () => (
          <MerchantCreateCategorySelect
            showSearch
            type={CategoryTreeTypeEnum.CombineGoods}
          />
        ),
      },
      {
        key: 'printType',
        type: 'select',
        formItemProps: {
          label: '组合打印方式',
          name: 'printType',
        },
        fieldProps: {
          placeholder: '请选择',
          allowClear: true,
          options: enumTransformArray(CombinationPrintType),
        },
      },
    ];

    // 自有组合商品特有的字段
    if (isOwnCombination) {
      list.push(
        {
          key: 'orderDisplayType',
          type: 'select',
          formItemProps: {
            label: '订单展示方式',
            name: 'orderDisplayType',
          },
          fieldProps: {
            placeholder: '请选择',
            allowClear: true,
            options: enumTransformArray(OrderDisplayMethod),
          },
        },
        {
          key: 'stockSync',
          type: 'select',
          formItemProps: {
            label: '库存同步',
            name: 'stockSync',
          },
          fieldProps: {
            placeholder: '请选择',
            allowClear: true,
            options: [
              { label: '开启', value: true },
              { label: '不开启', value: false },
            ],
          },
        },
      );
    }

    return list;
  }, [isOwnCombination]);

  const handleSubmit = async (onCancel: () => void) => {
    try {
      const values = await form.validateFields();
      const params: Record<string, any> = {
        type: GoodsCombineType.组合,
      };

      // 处理表单数据
      if (values.bookCategoryId) {
        params.bookCategoryId = values.bookCategoryId?.key;
      }

      if (values.categoryCode) {
        params.categoryCode = values.categoryCode?.value;
      }

      if (values.printType !== undefined) {
        params.printType = values.printType;
      }

      if (isOwnCombination) {
        if (values.orderDisplayType !== undefined) {
          params.orderDisplayType = values.orderDisplayType;
        }

        if (values.stockSync !== undefined) {
          params.stockSync = values.stockSync;
        }
      }

      // 获取选中的行
      const selectedRowKeys =
        tableRef?.current?.getSelectedRows()?.selectedRowKeys || [];
      if (selectedRowKeys.length === 0) {
        msgInfo('请先勾选数据');
        return false;
      }

      params.spuIdList = selectedRowKeys;
      params.distributionType = isOwnCombination ? 1 : 2;
      // 调用批量更新接口
      const response = await batchUpdate(params);

      if (response.success) {
        msgSuccess('批量修改基本信息成功');
        if (tableRef.current?.reload) {
          tableRef.current.reload();
        }

        onCancel?.();
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  return (
    <Modal
      title="批量修改基本信息"
      type="edit"
      size="l"
      trigger={<Typography.Text authId="792">修改基本信息</Typography.Text>}
      onBeforeTrigger={handleInit}
      confirmLoading={isMutating}
      onOk={handleSubmit}
    >
      <Flex vertical className="p-base">
        <Alert message="提示：批量修改时，字段为空视为不修改" type="info" />
        <Form form={form} className="mt-[12px]" enableUnsavedWarning={false}>
          <ConfigForm list={configFormList} proportion={2} />
        </Form>
      </Flex>
    </Modal>
  );
};

export default BatchUpdateBasicInfo;
