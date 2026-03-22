import {
  FieldCustom,
  getFieldCustomTitle,
  SetGoodsTag,
} from '@/components/biz';
import type { EditableTableRef, FormInstance } from '@slt/base-ui';
import {
  Col,
  Condition,
  Flex,
  Form,
  Input,
  InputNumber,
  Row,
  SettingOutlined,
  SysTooltip,
  Typography,
  inputNumberProps,
  msgWarn,
  usePageContext,
} from '@slt/base-ui';
import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';
import { GoodsCategoryCascader } from '@slt/biz-ui';
import { net } from '@slt/net';
import { basicGoodsCheckOuterId } from '@slt/services';
import {
  FieldCustomBusinessType,
  FormItemKey,
  formValidatorWithDefaultPropertyCode,
  maxInputPrice,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import { cloneDeep, isNil } from 'lodash-es';
import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type RefObject,
} from 'react';
import { gutter } from '../../constants/gutter';
import { REFERENCE_COST_TIP } from '../../constants/tooltips';
import { SelectGoodsBrandModal } from '@/components/biz/selectGoodsBrandModal/SelectGoodsBrandModal';
import { MerchantCreateCategorySelect } from '@/components/biz/appConfigForm/formComponents/MerchantCreateCategorySelect';
import type { CommonRecord } from '@slt/base-utils';
import { handleBatchModifyDistributionPrice } from '@/utils/price';
import { useDistributionLevelPriceConfig } from '@/hooks/data/useDistributionLevelPriceConfig';
import type { GoodsSpuVOFormValues } from '../../goodsInfoDetail';
import { ReferenceCostInput } from './ReferenceCostInput';
import { CategoryTreeTypeEnum } from '@/constants/common';
import { useOpenTaxRate } from '@/store/system';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { noAuthMessage } from '@/constants/messageText';

type Props = {
  goodsId?: string;
  saleInfoEditableTableRef: RefObject<EditableTableRef>;
  form: FormInstance<GoodsSpuVOFormValues>;
  type: 'add' | 'edit' | 'view';
  isBookType: boolean;
  isQuasiBookType: boolean;
  isNotBookType: boolean;
  distributionType: string;
  selectedBook?: { id: string; isbn: string; name: string };
};

export const BaseInfo = (props: Props) => {
  const {
    goodsId,
    type,
    form,
    isBookType,
    isQuasiBookType,
    isNotBookType,
    distributionType,
    selectedBook,
    saleInfoEditableTableRef,
  } = props;
  const { levelPriceConfig } = useDistributionLevelPriceConfig({ type: 1 });
  const { authCheckMap } = useAuthCheckMap();
  const { styles } = useStyles();
  const { id } = usePageContext();
  const openTaxRate = useOpenTaxRate();

  const isDistributionGoods = distributionType === '2';

  const [goodsNameWarnCheck, setGoodsNameWarnCheck] = useState<
    | {
        validateStatus?: 'warning';
        help?: string;
      }
    | undefined
  >(undefined);

  const isViewMode = type === 'view';
  const isEditMode = type === 'edit';
  const handleGoodsNoChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (type === 'add') {
        const skuInfoList = cloneDeep(
          form.getFieldValue('skuInfoList') as CommonRecord[],
        );

        if (skuInfoList && skuInfoList.length > 0) {
          skuInfoList[0].goodsSkuNo = e.target.value;
        }

        form.setFieldValue('skuInfoList', skuInfoList);
      }
    },
    [form, type],
  );

  const handleGoodsNameChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      if (type === 'add') {
        const skuInfoList = cloneDeep(
          form.getFieldValue('skuInfoList') as CommonRecord[],
        );

        if (skuInfoList && skuInfoList.length > 0) {
          skuInfoList[0].goodsSkuName = e.target.value;
        }

        form.setFieldValue('skuInfoList', skuInfoList);
      }
    },
    [form, type],
  );

  const handleCheckGoodsName = useCallback(() => {
    setTimeout(() => {
      const goodsName = form.getFieldValue('goodsName') as string;

      if (goodsName && selectedBook) {
        // 如果引用了标品
        if (!goodsName.includes(selectedBook.name)) {
          setGoodsNameWarnCheck({
            validateStatus: 'warning',
            help: '同引用的官方标品的图书名称不一致，可能会引起交易纠纷，书链通不承担责任',
          });
          return;
        }
      }

      setGoodsNameWarnCheck(undefined);
    }, 0);
  }, [form, selectedBook]);

  useEffect(() => {
    handleCheckGoodsName();
  }, [handleCheckGoodsName]);

  const { openTab } = useOpenTab();

  const handleNavigateFieldCustomSetting = () => {
    if (!authCheckMap.fieldCustomSetting.setting) {
      msgWarn(noAuthMessage);
      return;
    }

    openTab(routerMap.fieldCustomSetting.route);
  };

  return (
    <Flex id={'baseInfo' + id} vertical className={styles.rootContainer}>
      <Flex justify="space-between" align="center">
        <Typography.Title
          level={4}
          onClick={() => {
            const element = document.getElementById('baseInfo' + id);
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }}
        >
          基本信息
        </Typography.Title>
        {isViewMode ? null : (
          <Typography.Link
            className="flex gap-xxs"
            onClick={handleNavigateFieldCustomSetting}
          >
            <SettingOutlined />
            {getFieldCustomTitle(FieldCustomBusinessType.商品)}
          </Typography.Link>
        )}
      </Flex>
      <Row gutter={gutter}>
        <Condition visible={!isDistributionGoods}>
          <Col span={6}>
            <Form.Item label="商家自建分类" name="category">
              <MerchantCreateCategorySelect
                disabled={isDistributionGoods || isViewMode}
                type={CategoryTreeTypeEnum.Goods}
              />
            </Form.Item>
          </Col>
        </Condition>
        <Col span={6}>
          <Form.Item
            label="商品编码"
            name="goodsNo"
            rules={[
              {
                required:
                  isBookType || isQuasiBookType || isNotBookType ? true : false,
                message: '请输入商品编码',
              },
              {
                validator: async (_, value: string) => {
                  if (value) {
                    return net.fetch(
                      basicGoodsCheckOuterId({
                        outerId: value,
                        itemType: 'SPU',
                        distributionType,
                      }),
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input
              placeholder="请输入"
              maxLength={50}
              showCount
              onChange={handleGoodsNoChange}
              disabled={
                isDistributionGoods ||
                isViewMode ||
                (!authCheckMap.goodsInfo.editGoodsInfoCode && isEditMode)
              }
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="商品名称"
            name="goodsName"
            rules={[
              {
                required:
                  isBookType || isQuasiBookType || isNotBookType ? true : false,
                message: '请输入商品名称',
              },
            ]}
            {...goodsNameWarnCheck}
          >
            <Input
              placeholder="请输入"
              maxLength={100}
              showCount
              disabled={isViewMode}
              onBlur={handleCheckGoodsName}
              onChange={handleGoodsNameChange}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item label="商品简名" name="goodsShortName">
            <Input
              placeholder="请输入"
              maxLength={40}
              showCount
              disabled={isViewMode}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item label="商品条码" name="barcode">
            <Input
              placeholder="请输入"
              maxLength={50}
              showCount
              disabled={isViewMode}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item
            label={
              <Flex>
                固定成本价
                <SysTooltip
                  title={REFERENCE_COST_TIP}
                  className="cursor-help"
                />
              </Flex>
            }
            name="referenceCost"
          >
            <ReferenceCostInput
              authId="2359"
              isViewMode={isViewMode}
              goodId={goodsId ?? ''}
              placeholder="请输入"
              min={0}
              max={maxInputPrice}
              disabled={isViewMode}
            />
          </Form.Item>
        </Col>
        <Col span={openTaxRate && !isDistributionGoods ? 6 : 0}>
          <Form.Item label="商品税率(%)" name="taxRate">
            <InputNumber
              placeholder="请输入"
              disabled={isViewMode}
              {...inputNumberProps.taxRate}
            />
          </Form.Item>
        </Col>
        {isNotBookType ? (
          <Col span={6}>
            <Form.Item
              label="定价"
              name="price"
              rules={[
                {
                  validator: (_, value) =>
                    formValidatorWithDefaultPropertyCode(
                      FormItemKey.定价,
                      value,
                      'number',
                    ),
                },
              ]}
            >
              <InputNumber
                placeholder="请输入"
                min={0}
                precision={2}
                max={maxInputPrice}
                disabled={isViewMode || isDistributionGoods}
                onChange={(value) => {
                  const skuInfoList = form.getFieldValue(
                    'skuInfoList',
                  ) as CommonRecord[];
                  const newSkuInfoList = handleBatchModifyDistributionPrice(
                    skuInfoList,
                    'price',
                    !isNil(value) ? Number(value) : undefined,
                    levelPriceConfig,
                  );
                  form.setFieldsValue({
                    skuInfoList: newSkuInfoList,
                  });
                  saleInfoEditableTableRef?.current?.validateFields();
                }}
              />
            </Form.Item>
          </Col>
        ) : null}
        <Col span={6}>
          <Form.Item
            label="选品市场分类"
            name="bookCategory"
            rules={[
              {
                validator: (_, value) =>
                  formValidatorWithDefaultPropertyCode(
                    FormItemKey.图书类目,
                    value?.key,
                    'string',
                  ),
              },
            ]}
          >
            <GoodsCategoryCascader disabled={isViewMode} showSearch />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item label="商品备注" name="goodsRemarks">
            <Input
              placeholder="请输入"
              maxLength={100}
              showCount
              disabled={isViewMode}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item label="商品标签" name="tagInfoList">
            <SetGoodsTag disabled={isViewMode} />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item label="商品品牌" name="brandInfoList">
            <SelectGoodsBrandModal type="radio" disabled={isViewMode} />
          </Form.Item>
        </Col>
        <FieldCustom
          disabled={isViewMode}
          businessType={FieldCustomBusinessType.商品}
        />
      </Row>
    </Flex>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  rootContainer: {
    padding: `${token.paddingXS}px ${token.paddingMD}px`,
    backgroundColor: token.colorWhite,
  },
}));
