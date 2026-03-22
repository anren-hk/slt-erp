import { useUserInfo } from '@/store/system';
import { Form } from '@slt/base-ui';
import { QueryForm, type QueryFormListItem } from '@slt/biz-ui';

import {
  basicCommonPlatformList,
  bmsMarketCommonSupplierList,
  type BmsMarketUserFavoriteGoodsPageParams,
} from '@slt/services';
import { type FC } from 'react';
import { useCollectedGoodsContext } from '../../content/ContentCollectedGoodsProvider';
import { PlatformBizType } from '@/hooks/data/usePlatformList';
import { BIZ_TABLE_FORM_ID, handleSearchFormKeyDown } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';

interface CollectedGoodsSearchFormProps {
  getFormData: (formData: BmsMarketUserFavoriteGoodsPageParams) => void; // 回调函数接收表单数据
}

export const CollectedGoodsSearchForm: FC<CollectedGoodsSearchFormProps> = (
  props: CollectedGoodsSearchFormProps,
) => {
  const { setCollectedGoodsPage, setCollectedGoodsPageSize } =
    useCollectedGoodsContext();
  // 这里formValues暂时写any
  const [form] = Form.useForm<Record<string, any>>();
  const userInfo = useUserInfo();
  const list: QueryFormListItem[] = [
    {
      type: 'input',
      formItemProps: {
        label: '商品名称',
        name: 'searchKey',
      },
    },
    {
      type: 'supplierSelect',
      formItemProps: {
        label: '供应商',
        name: 'supplierTenantId',
      },
      fieldProps: {
        placeholder: '请选择',
        searchKey: 'supplierName',
        request: bmsMarketCommonSupplierList,
        params: {
          supplierListType: 1,
          tenantId: userInfo?.tenantId,
          userId: userInfo?.userId,
        },
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '选品状态',
        name: 'selected',
      },
      fieldProps: {
        placeholder: '请选择',
        options: [
          { label: '未选品', value: 0 },
          { label: '已选品', value: 1 },
        ],
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '合作状态',
        name: 'cooperateStatus',
      },
      fieldProps: {
        placeholder: '请选择',
        options: [
          { label: '未合作', value: 1 },
          { label: '待授权', value: 2 },
          { label: '待审核', value: 3 },
          { label: '已合作', value: 4 },
        ],
      },
    },
    {
      type: 'apiSelect',
      formItemProps: {
        label: '资料完善平台',
        name: 'platformDataCompleteList',
      },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        request: basicCommonPlatformList,
        fieldNames: { label: 'name', value: 'code' },
        params: {
          type: PlatformBizType.DataComplete,
        },
      },
    },
    {
      type: 'apiSelect',
      formItemProps: {
        label: '禁售平台',
        name: 'platformProhibitList',
      },
      fieldProps: {
        placeholder: '请选择',
        mode: 'multiple',
        request: basicCommonPlatformList,
        fieldNames: { label: 'name', value: 'code' },
        params: {
          type: PlatformBizType.SalePlatform,
        },
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '运费',
        name: 'coverFareStatus',
      },
      fieldProps: {
        placeholder: '请选择',
        options: [
          { label: '不包邮', value: 0 },
          { label: '包邮', value: 1 },
          { label: '部分包邮', value: 2 },
        ],
      },
    },
  ];

  /**
   * @description: 收藏商品====查询逻辑
   */
  const handleSearch = () => {
    // 1 获取表单信息
    const formData = form.getFieldsValue(true) as Record<string, any>;
    props.getFormData({ ...formData, page: 1, pageSize: 50 });
    setCollectedGoodsPageSize(50);
    setCollectedGoodsPage(1);
  };

  const handleSet = () => {
    form.resetFields();
    handleSearch();
  };

  return (
    <div style={{ padding: '0 16px 16px 16px' }}>
      <Form
        form={form}
        enableUnsavedWarning={false}
        id={BIZ_TABLE_FORM_ID}
        labelWidth={90}
        onKeyDown={(e) => {
          handleSearchFormKeyDown(e, form, handleSearch, BIZ_TABLE_FORM_ID);
        }}
      >
        <QueryForm
          isTableFullScreen
          list={list}
          showExpandAction={false}
          proportion={4}
          onQuery={handleSearch}
          onReset={handleSet}
        />
      </Form>
    </div>
  );
};
