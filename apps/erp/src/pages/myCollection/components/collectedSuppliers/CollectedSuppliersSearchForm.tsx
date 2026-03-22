import { type BmsMarketUserFavoriteSuppliersParams } from '@slt/services';
import { QueryForm, type QueryFormListItem } from '@slt/biz-ui';
import { Form } from '@slt/base-ui';
import { type FC } from 'react';
import { useCollectedSuppliersContext } from '../../content/ContentSuppliersProvider';
import { BIZ_TABLE_FORM_ID, handleSearchFormKeyDown } from '@slt/utils';

interface CollectedSuppliersSearchFormProps {
  getFormData: (formData: BmsMarketUserFavoriteSuppliersParams) => void;
}

export const CollectedSuppliersSearchForm: FC<
  CollectedSuppliersSearchFormProps
> = (props: CollectedSuppliersSearchFormProps) => {
  const [form] = Form.useForm();
  const { setCollectedSuppliersPage, setCollectedSuppliersPageSize } =
    useCollectedSuppliersContext();
  const list: QueryFormListItem[] = [
    {
      type: 'input',
      formItemProps: {
        label: '供应商名称',
        name: 'searchKey',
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
          { label: '已合作', value: 4 },
        ],
      },
    },
  ];

  /**
   * @description: 我的收藏供应商---查询逻辑
   * @return {*}
   */
  const handleCollectedSuppliersSearch = async () => {
    // 1 获取表单所有数据
    const formData = form.getFieldsValue(true);
    // props.getFormData(formData)
    // 2 获取用户的userId和tenantId，以及页码和每页展示数量
    const params = { ...formData };
    if (!params?.searchKey) {
      delete params.searchKey;
    }

    // 本地发送供应商请求
    props.getFormData({ ...params, page: 1, pageSize: 18 });
    setCollectedSuppliersPageSize(18);
    setCollectedSuppliersPage(1);
  };

  const handleSet = () => {
    form.resetFields();
    handleCollectedSuppliersSearch();
  };

  return (
    <div style={{ padding: '0 16px 16px 16px' }}>
      <Form
        form={form}
        id="BIZ_TABLE_FORM_ID"
        onKeyDown={(e) => {
          handleSearchFormKeyDown(
            e,
            form,
            handleCollectedSuppliersSearch,
            BIZ_TABLE_FORM_ID,
          );
        }}
        enableUnsavedWarning={false}
      >
        <QueryForm
          isTableFullScreen
          list={list}
          showExpandAction={false}
          onQuery={handleCollectedSuppliersSearch}
          onReset={handleSet}
        />
      </Form>
    </div>
  );
};
