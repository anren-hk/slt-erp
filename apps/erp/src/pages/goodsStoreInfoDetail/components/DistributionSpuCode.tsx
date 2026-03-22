import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MutableRefObject,
} from 'react';
import { Flex, Form, Input, Modal, SysTooltip, Typography } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import type { DistributionDetailDTO } from '@slt/services';
import { basicDistributionCheckGoodsSpuNoIsRepeat } from '@slt/services';
import { GoodsMatchModal } from './GoodsMatchModal';
import type { GoodsStoreInfoFormValues } from './GoodsStoreInfoForm';
import {
  DistributionGoodsUnionType,
  GoodsCombineType,
  type DistributionTypeEnum,
} from '@slt/utils';
import { errorcodeWhiteList } from '@/constants/common';
import { getGoodsDetailRoute, getGoodsTypeText } from './utils';
import { CombDetailsGoodsModal } from './CombDetailsGoodsModal';
import { useGoodsStoreInfoContext } from '../context';
import { v4 as uuidv4 } from 'uuid';
import { useOpenTab } from '@/hooks/useOpenTab';

interface Props {
  pricingPriceRef: MutableRefObject<number | undefined>;
  type: 'add' | 'edit' | 'view';
  value?: string;
  isDistributedGoods?: boolean;
  oldDistributionSpuCode?: string;
  onChange?: (value: string) => void;
  onApply?: (data: DistributionDetailDTO) => void;
  onRepeatable?: (msg?: string) => void;
  onComboSkuSelect: (skuId: string) => void;
  disabled?: boolean;
  editId?: string;
  distributionType?: DistributionTypeEnum;
  supplier?: { id: number; name: string };
  matchGoodsData?: DistributionDetailDTO[];
  matchGoodsLoading?: boolean;
  resetSyncFields: () => void;
  onCancelApply?: () => void;
  onMatchGoods?: (value: string) => Promise<void>;
}

export const DistributionSpuCode = (props: Props) => {
  const {
    pricingPriceRef,
    value,
    oldDistributionSpuCode,
    isDistributedGoods,
    type,
    onChange,
    onApply,
    onRepeatable,
    disabled,
    editId,
    distributionType,
    supplier,
    resetSyncFields,
    matchGoodsData,
    matchGoodsLoading,
    onMatchGoods,
    onCancelApply,
    onComboSkuSelect,
  } = props;

  const form = Form.useFormInstance<GoodsStoreInfoFormValues>();
  const { platformInfo: detail } = useGoodsStoreInfoContext();

  const [searchValue, setSearchValue] = useState('');
  const [applyData, setApplyData] = useState<DistributionDetailDTO>();
  const [combDetail, setCombDetail] = useState<{
    sourceSkuId: string;
    sourceGoodsNo: string;
  }>();

  const isAdd = useMemo(() => type === 'add', [type]);

  const { openTab } = useOpenTab();

  const { mutate: editCheckMutate, isMutating: editCheckLoading } = useMutation(
    basicDistributionCheckGoodsSpuNoIsRepeat,
  );

  useEffect(() => {
    // 非新增场景，需要设置默认值
    if (!isAdd && detail) {
      const {
        combinationSourceSkuId: sourceSkuId,
        combinationSourceGoodsNo: sourceGoodsNo,
      } = detail;

      if (sourceSkuId && sourceGoodsNo) {
        setCombDetail({
          sourceSkuId,
          sourceGoodsNo,
        });
      }
    }
  }, [detail, isAdd]);

  useEffect(() => {
    // 使用导入的商品的定价
    pricingPriceRef.current = applyData?.pricingPrice;
  }, [applyData, pricingPriceRef]);

  // 编辑资料时，检查输入的商品编码
  const handleEditCheckSpuNo = useCallback(
    async (value: string) => {
      if (!value) {
        return;
      }

      const { syncSetting = [] } = form.getFieldsValue();
      const params = {
        distributionType,
        distributionSpuCode: value,
        supplierId: supplier?.id,
        id: editId,
        syncGoodsNo: syncSetting.includes('syncGoodsNo'),
      };
      const { code, message } = await editCheckMutate(params);
      if (message && errorcodeWhiteList.includes(code ?? 0)) {
        // 商品编码未通过校验
        onRepeatable?.(message);
      } else if (code) {
        onRepeatable?.();
      }
    },
    [
      distributionType,
      editCheckMutate,
      editId,
      form,
      onRepeatable,
      supplier?.id,
    ],
  );

  const handleCancelApply = useCallback(
    (value: string) => {
      // 重置数据
      setSearchValue('');
      setApplyData(undefined);
      setCombDetail(undefined);
      form.resetFields();
      onCancelApply?.();

      if (value) {
        // 需要重置商品编码 && 同步设置
        form.setFieldsValue({
          distributionSpuCode: value,
          specificationDetails: [
            { key: uuidv4(), distributionSkuName: '默认规格' },
          ],
        });

        resetSyncFields();
      }
    },
    [form, onCancelApply, resetSyncFields],
  );

  const handleSyncSkuCode = useCallback(
    (value: string) => {
      const { specificationDetails } = form.getFieldsValue();
      const specList = specificationDetails?.map((item, index) => {
        /**
         * - 商品信息导入后不能去同步
         * - 分销商品不能同步
         * - 组合商品直接同步，无论新增还是编辑
         */
        let isSync = false;

        if (isAdd) {
          if (applyData?.type === GoodsCombineType.组合) {
            // 组合品直接更新
            isSync = true;
          } else if (!index && !isDistributedGoods && !item.goodsSkuId) {
            // 自由商品不是导入导入信息的话，更新
            isSync = true;
          }
        } else if (
          detail?.goodsUnionType === DistributionGoodsUnionType.自有组合
        ) {
          // 组合品直接更新
          isSync = true;
        }

        if (isSync) {
          return {
            ...item,
            distributionSkuCode: value,
          };
        }

        return item;
      });
      form.setFieldValue('specificationDetails', specList);
    },
    [applyData?.type, form, isAdd, isDistributedGoods],
  );

  const handleBlur = useCallback(
    (newValue: string, force = false) => {
      setSearchValue(newValue);

      if (force || newValue !== searchValue) {
        // 情况报错信息
        onRepeatable?.();

        if (
          !force &&
          isAdd &&
          applyData &&
          searchValue === applyData.distributionSpuCode
        ) {
          // 常规 blur && 新增 && 已经导入 && 没选择过【仅修改编码】
          Modal.confirm({
            title: '温馨提示',
            content: (
              <>
                当前已导入【
                {getGoodsTypeText(applyData.type, applyData.distributionType)}：
                {applyData.distributionSpuCode}】，请选择处理方式：
                <br />
                1、仅修改编码：保留和导入的商品关联关系，其他商品信息保持不变
                <br />
                2、取消导入：清空导入的商品，解除关联关系，重新匹配系统商品或者直接手工新增
              </>
            ),
            okText: '取消导入',
            cancelText: '仅修改编码',
            onCancel: () => {
              // 只检测不匹配商品
              void handleEditCheckSpuNo(newValue);
              handleSyncSkuCode(newValue);
            },
            onOk: () => {
              handleCancelApply(value ?? '');
              // 重新触发后续逻辑
              handleBlur(value ?? '', true);
            },
          });

          return;
        }

        handleSyncSkuCode(value ?? '');

        if (newValue !== oldDistributionSpuCode) {
          if (!isAdd && editId) {
            // 编辑资料
            void handleEditCheckSpuNo(newValue);
          } else {
            // 新增资料
            void onMatchGoods?.(newValue);
          }
        }
      }
    },
    [
      applyData,
      editId,
      handleCancelApply,
      handleEditCheckSpuNo,
      handleSyncSkuCode,
      isAdd,
      oldDistributionSpuCode,
      onMatchGoods,
      onRepeatable,
      searchValue,
      value,
    ],
  );

  const handleApply = useCallback(
    (data: DistributionDetailDTO) => {
      setApplyData(data);
      onApply?.(data);

      const { combinationSourceSkuId, combinationSourceGoodsNo } = data;

      if (
        data.type === GoodsCombineType.组合 &&
        combinationSourceSkuId &&
        combinationSourceGoodsNo
      ) {
        onComboSkuSelect(combinationSourceSkuId);
        setCombDetail({
          sourceSkuId: combinationSourceSkuId,
          sourceGoodsNo: combinationSourceGoodsNo,
        });
      }
    },
    [onApply, onComboSkuSelect],
  );

  const handleOpenTab = useCallback(
    (goodsUnionType: DistributionGoodsUnionType, id: string) => {
      const { to, search } = getGoodsDetailRoute(goodsUnionType, id);

      openTab(to, {
        search,
      });
    },
    [openTab],
  );

  const renderMatchContent = useMemo(() => {
    if (matchGoodsLoading || editCheckLoading) {
      return <Typography.Text>匹配中...</Typography.Text>;
    }

    if (isAdd && !applyData && matchGoodsData?.length) {
      // 只有新增时才有快速导入
      return (
        <Flex gap={8}>
          <Typography.Text>
            {matchGoodsData.length === 1
              ? `匹配到1个【${getGoodsTypeText(matchGoodsData[0].type, matchGoodsData[0].distributionType)}】`
              : '匹配到多个【系统商品】'}
          </Typography.Text>
          {matchGoodsData.length === 1 ? (
            <Typography.Link
              onClick={() => {
                handleApply(matchGoodsData[0]);
              }}
            >
              立即导入
            </Typography.Link>
          ) : (
            <GoodsMatchModal
              data={matchGoodsData}
              trigger={<Typography.Link>选择商品导入</Typography.Link>}
              onApply={(data) => {
                handleApply(data);
              }}
            />
          )}
        </Flex>
      );
    } else if (isAdd && applyData) {
      // 新增情况已导入
      return (
        <Flex gap={8}>
          <Typography.Text>
            已导入【
            {getGoodsTypeText(applyData.type, applyData.distributionType)}】
            {applyData.distributionSpuCode}/{applyData.distributionSpuName}
          </Typography.Text>
          <Typography.Link
            onClick={() => {
              handleCancelApply(value ?? '');
              // 重新触发后续逻辑
              handleBlur(value ?? '', true);
            }}
          >
            取消导入
          </Typography.Link>
          {applyData.type === GoodsCombineType.组合 ? (
            <>
              <Flex>
                <SysTooltip title="可以选择组合商品的某个明细的图书信息（ISBN、图书名称、出版社等信息）作为维护各个平台铺货资料的信息来源">
                  <Typography.Text>铺货图书信息</Typography.Text>
                </SysTooltip>
                ：{combDetail?.sourceGoodsNo}
              </Flex>
              <CombDetailsGoodsModal
                id={applyData.goodsId}
                selectedSkuId={combDetail?.sourceSkuId}
                onOk={(sourceSkuId, sourceGoodsNo) => {
                  onComboSkuSelect(sourceSkuId);
                  setCombDetail({
                    sourceSkuId,
                    sourceGoodsNo,
                  });
                }}
              />
            </>
          ) : null}
        </Flex>
      );
    }

    if (!isAdd && detail) {
      // 编辑场景下的回显逻辑
      return (
        <Flex gap={8}>
          <Typography.Text>
            已关联【{DistributionGoodsUnionType[detail.goodsUnionType]}】
            <Typography.Link
              onClick={() =>
                handleOpenTab(detail.goodsUnionType, detail.goodsId)
              }
            >
              {detail.goodsNo}
            </Typography.Link>
            /{detail.goodsName}
          </Typography.Text>
          {detail.goodsUnionType === DistributionGoodsUnionType.自有组合 ? (
            <>
              <Flex>
                <SysTooltip title="可以选择组合商品的某个明细的图书信息（ISBN、图书名称、出版社等信息）作为维护各个平台铺货资料的信息来源">
                  <Typography.Text>铺货图书信息</Typography.Text>
                </SysTooltip>
                ：
                {combDetail?.sourceSkuId
                  ? combDetail.sourceGoodsNo
                  : '原组合明细已被删除，请重新选择'}
              </Flex>
              {type === 'edit' ? (
                <CombDetailsGoodsModal
                  id={detail.goodsId}
                  selectedSkuId={combDetail?.sourceSkuId}
                  onOk={(sourceSkuId, sourceGoodsNo) => {
                    onComboSkuSelect(sourceSkuId);
                    setCombDetail({
                      sourceSkuId,
                      sourceGoodsNo,
                    });
                  }}
                />
              ) : null}
            </>
          ) : null}
          {detail.goodsUnionType === DistributionGoodsUnionType.分销商品 ? (
            <Flex>供应商：{detail.supplierName}</Flex>
          ) : null}
        </Flex>
      );
    }

    return null;
  }, [
    matchGoodsLoading,
    editCheckLoading,
    isAdd,
    applyData,
    matchGoodsData,
    detail,
    handleApply,
    combDetail?.sourceGoodsNo,
    combDetail?.sourceSkuId,
    handleCancelApply,
    value,
    handleBlur,
    onComboSkuSelect,
    type,
    handleOpenTab,
  ]);

  const syncSetting = Form.useWatch('syncSetting', form) as string[];

  const syncGoodsNoValue = (syncSetting ?? []).includes('syncGoodsNo');

  useEffect(() => {
    if (!isAdd) {
      // 编辑情况下，修改商品编码同步状态
      const distributionSpuCode = form.getFieldValue(
        'distributionSpuCode',
      ) as string;

      if (distributionSpuCode) {
        void handleEditCheckSpuNo(distributionSpuCode);
      }
    }
  }, [form, handleEditCheckSpuNo, isAdd, syncGoodsNoValue]);

  return (
    <Flex vertical>
      <Input
        value={value}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder="请输入商品编码，若该商品编码在商品信息或分销商品管理中存在，可快速导入"
        onBlur={(e) => handleBlur((e.target.value ?? '').trim())}
        showCount
        maxLength={50}
      />
      {renderMatchContent}
    </Flex>
  );
};
