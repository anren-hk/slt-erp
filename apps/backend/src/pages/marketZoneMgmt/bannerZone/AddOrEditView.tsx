import {
  ConfigForm,
  findTreePathByValue,
  Form,
  type NewFormInstance,
} from '@slt/base-ui';
import { useQuery } from '@slt/net-query';
import {
  bossGoodsCategoryQueryTree,
  MarketBannerHookType,
  OfficialGoodsType,
} from '@slt/services';
import { useEffect, useMemo } from 'react';
import { useStyles } from '../styles';
import type { BannerZoneAddOrEditFormData } from '../types';
import { getAddOrEditFormList } from './columns';

type Props = {
  type: 'add' | 'edit';
  isPreset?: boolean;
  form: NewFormInstance<BannerZoneAddOrEditFormData>;
  formLoading?: boolean;
  onFormFinish: (values: BannerZoneAddOrEditFormData) => Promise<void>;
};

/**
 * @description banner专区 - 新增/编辑弹窗内容
 * @author anye
 * @date 2024-12-11
 */
export const AddOrEditView = (props: Props) => {
  const {
    type,
    isPreset = false,
    form,
    formLoading = false,
    onFormFinish,
  } = props;

  const { styles } = useStyles();
  const fDisplay = Form.useWatch('display', form);
  const fHookType = Form.useWatch('hookType', form);

  const { data: goodsCategoryData = [] } = useQuery(
    bossGoodsCategoryQueryTree({
      goodsTypeId: OfficialGoodsType['图书'],
      searchInputTree: true,
    }),
    {
      noCache: true,
      queryOptions: { enabled: fHookType === MarketBannerHookType['商品分类'] },
    },
  );

  useEffect(() => {
    // 分类的初始化回显
    const hookContent = form.getFieldValue('hookContent');
    if (goodsCategoryData.length > 0 && typeof hookContent === 'string') {
      const categoryArr = findTreePathByValue({
        targetValue: `${hookContent}`,
        options: goodsCategoryData,
        fieldNames: {
          value: 'key',
        },
      })?.map((item) => item.key);
      form.setFieldsValue({
        hookContent: categoryArr,
      });
    }
  }, [form, goodsCategoryData]);

  const configFormList = useMemo(() => {
    return getAddOrEditFormList({
      type,
      isPreset,
      display: fDisplay,
      hookType: fHookType,
      goodsCategoryData,
    });
  }, [fDisplay, fHookType, goodsCategoryData, isPreset, type]);

  return (
    <Form
      className={styles.addOrEditForm}
      form={form}
      loading={formLoading}
      enableUnsavedWarning={false}
      labelWidth={100}
      onFinish={onFormFinish}
      onValuesChange={(changed: BannerZoneAddOrEditFormData) => {
        const { hookType } = changed;
        hookType && form.resetFields(['hookContent']);
      }}
    >
      <ConfigForm className="w-full" list={configFormList} proportion={1} />
    </Form>
  );
};
