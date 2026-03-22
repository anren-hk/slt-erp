import { useCallback, useMemo, useState } from 'react';
import { cloneDeep, isEmpty } from 'lodash-es';
import { Form, msgSuccess } from '@slt/base-ui';
import type {
  FormulaGroupListDTO,
  FormValues,
  GoodsReplaceFormulaModalProps,
  FormulaGoodsItemDTO,
} from '../../types';
import { useMutation } from '@slt/net-query';
import { omsBusinessConfigUpdate } from '@slt/services';
import { formatFormulaDetailList, formatFormulaGoodsInfo } from '../../utils';
import { FormulaTypeEnum } from '../../constants';

const initDetail = [{ originalGoods: [], replaceGoods: [] }];

export const useGoodsReplaceFormulaModal = (
  props: GoodsReplaceFormulaModalProps,
) => {
  const { formulaInfo, reload } = props;
  const [detailList, setDetailList] =
    useState<FormulaGroupListDTO[]>(initDetail);
  const [visible, setVisible] = useState(false);
  const [form] = Form.useForm<FormValues>();

  const { mutate: updateFormula } = useMutation(omsBusinessConfigUpdate);

  const formulaType = Form.useWatch('formulaType', form);

  const isAdd = useMemo(() => isEmpty(formulaInfo), [formulaInfo]);

  const onUpdateDetailList = useCallback(
    (list: FormulaGroupListDTO[]) => {
      form.setFieldsValue({
        formulaGoodsList: list,
      });
      setDetailList(list);
    },
    [form],
  );

  const showModal = useCallback(
    (e: React.KeyboardEvent<HTMLSpanElement>) => {
      e.preventDefault();
      setVisible(true);
      if (formulaInfo) {
        const { formulaName, source, detailList, formulaList } = formulaInfo;
        onUpdateDetailList(detailList);
        form.setFieldsValue({
          formulaName,
          formulaType: source,
          formulaGoodsStr: FormulaTypeEnum.手工录入
            ? formulaList?.join()
            : undefined,
        });
      }
    },
    [form, formulaInfo, onUpdateDetailList],
  );

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
    setDetailList(initDetail);
  }, [form]);

  const handleOk = useCallback(() => {
    void form.validateFields().then(async (values) => {
      const {
        formulaName,
        formulaType,
        formulaGoodsList = [],
        formulaGoodsStr,
      } = values;
      const detailList =
        formulaType === FormulaTypeEnum.选择商品录入
          ? formulaGoodsList?.map((item) => {
              const { originalGoods, replaceGoods } = item;
              return {
                originalGoods: formatFormulaGoodsInfo(originalGoods),
                replaceGoods: formatFormulaGoodsInfo(replaceGoods),
              };
            })
          : undefined;
      const formulaList =
        formulaType === FormulaTypeEnum.选择商品录入
          ? formatFormulaDetailList(formulaGoodsList)
          : formulaGoodsStr?.split(/[,，]/);

      const params = {
        key: formulaInfo?.key,
        source: formulaType,
        formulaName,
        detailList,
        formulaList,
      };
      const res = await updateFormula({
        group: 1,
        formulaChangeGoods: JSON.stringify([params]),
      });
      if (res.success) {
        msgSuccess(`${isAdd ? '新增' : '编辑'}成功`);
        handleCancel();
        reload();
      }
    });
  }, [form, formulaInfo?.key, handleCancel, isAdd, reload, updateFormula]);

  /**添加公式 */
  const onAddFormula = useCallback(() => {
    const newList = cloneDeep(detailList);
    newList.push({ originalGoods: [], replaceGoods: [] });
    setDetailList(newList);
  }, [detailList]);

  /**删除公式 */
  const onDelFormula = useCallback(
    (idx: number) => {
      const newList = cloneDeep(detailList);
      newList.splice(idx, 1);
      onUpdateDetailList(newList);
    },
    [detailList, onUpdateDetailList],
  );

  /**更新公式 */
  const onUpdateFormula = useCallback(
    (
      idx: number,
      type: 'originalGoods' | 'replaceGoods',
      value?: FormulaGoodsItemDTO[],
    ) => {
      const newList = cloneDeep(detailList);
      newList[idx][type] = value || [];
      onUpdateDetailList(newList);
    },
    [detailList, onUpdateDetailList],
  );

  /**公式类型切换 */
  const onFormulaTypeChange = useCallback(() => {
    form.setFieldsValue({
      formulaGoodsList: undefined,
      formulaGoodsStr: undefined,
    });
    setDetailList(initDetail);
  }, [form]);

  return {
    ...props,
    isAdd,
    formulaType,
    form,
    visible,
    detailList,
    showModal,
    handleCancel,
    handleOk,
    onAddFormula,
    onDelFormula,
    onUpdateFormula,
    onFormulaTypeChange,
  };
};
