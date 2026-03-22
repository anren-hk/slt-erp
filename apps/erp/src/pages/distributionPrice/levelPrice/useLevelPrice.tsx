import { useCallback, useEffect, useRef, useState } from 'react';
import { isNil } from 'lodash-es';
import {
  Form,
  msgSuccess,
  msgWarn,
  type DefaultOptionType,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import type { MaterialEnumVO, PriceLevelConfigItem } from '@slt/services';
import {
  basicAddDistributionPriceLevel,
  basicEditDistributionPriceLevel,
  basicQueryDistributionPriceEnum,
  basicQueryDistributionPriceLevel,
} from '@slt/services';
import type { FormValues } from '../types';
import { firstCalculateTypeValue } from '../constant';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

export const useLevelPrice = () => {
  const [levelOptions, setLevelOptions] = useState<MaterialEnumVO[]>([]);
  const [priceTypeOptions, setPriceTypeOptions] = useState<DefaultOptionType[]>(
    [],
  );
  const [calculateOptions, setCalculateOptions] = useState<DefaultOptionType[]>(
    [],
  );
  const [priceLevelList, setPriceLevelList] = useState<PriceLevelConfigItem[]>(
    [],
  );

  const { costVisible } = useCostAuthContext();

  const isAdd = useRef(true);

  const [form] = Form.useForm<FormValues>();

  const { mutate: queryDistributionPriceEnum } = useMutation(
    basicQueryDistributionPriceEnum,
  );
  const { mutate: addDistributionPriceLevel } = useMutation(
    basicAddDistributionPriceLevel,
  );
  const { mutate: editDistributionPriceLevel } = useMutation(
    basicEditDistributionPriceLevel,
  );

  const { mutate: queryDistributionPriceLevel } = useMutation(
    basicQueryDistributionPriceLevel,
  );

  const getDistributionPriceEnum = useCallback(async () => {
    const res = await queryDistributionPriceEnum();
    if (res.success && res.data) {
      const {
        level = [],
        priceType = [],
        addOrSubCalculate = [],
      } = res.data || {};
      setLevelOptions(level);
      if (costVisible) {
        setPriceTypeOptions(priceType);
      } else {
        setPriceTypeOptions(
          priceType?.filter((item) => {
            return item.label !== '成本价';
          }),
        );
      }

      setCalculateOptions(addOrSubCalculate);
    }
  }, [costVisible, queryDistributionPriceEnum]);

  const getDistributionPriceLevel = useCallback(async () => {
    const res = await queryDistributionPriceLevel();
    if (res.success && res.data?.length) {
      const obj: FormValues = {};
      res.data?.forEach((item) => {
        const {
          level,
          priceType,
          percentValue = 100,
          secondCalculateType = 1,
          secondCalculateValue,
        } = item;
        obj[level as number] = {
          basicPrice: priceType,
          percentage: percentValue,
          operator: secondCalculateType,
          fixedValue: secondCalculateValue,
        };
      });
      form.setFieldsValue(obj);
      setPriceLevelList(res.data);
      isAdd.current = false;
    }
  }, [form, queryDistributionPriceLevel]);

  useEffect(() => {
    void getDistributionPriceEnum();
    void getDistributionPriceLevel();
  }, [getDistributionPriceEnum, getDistributionPriceLevel]);

  const onSave = useCallback(() => {
    void form.validateFields().then(async (values) => {
      const priceLevelConfigList: PriceLevelConfigItem[] = [];
      if (levelOptions?.length) {
        levelOptions.forEach((item) => {
          const { value } = item;
          const {
            basicPrice: priceType,
            percentage,
            operator,
            fixedValue: secondCalculateValue,
          } = values[value] || {};

          if (!isNil(priceType)) {
            const percentValue = percentage;
            const secondCalculateType = operator;
            const firstCalculateType: number | undefined =
              firstCalculateTypeValue;

            /**自定义 */
            // const isCustom = checkIsCustomPrice(priceType, priceTypeOptions);
            // if (isCustom) {
            //   firstCalculateType = undefined;
            //   percentValue = undefined;
            //   secondCalculateType = undefined;
            // }

            /**编辑时增加传参id,后端为了记录日志 */
            let id = undefined;
            if (!isAdd.current) {
              const result = priceLevelList.find(
                (item) => item.level === value,
              );
              id = result?.id;
            }

            priceLevelConfigList.push({
              id,
              level: value,
              priceType,
              firstCalculateType,
              percentValue,
              secondCalculateType,
              secondCalculateValue,
            });
          }
        });
      }

      if (!priceLevelConfigList?.length) {
        msgWarn('请完善公式内容后再保存');
        return;
      }

      const params = {
        priceLevelConfigList,
      };

      const api = isAdd.current
        ? addDistributionPriceLevel
        : editDistributionPriceLevel;
      const res = await api(params);
      if (res.success) {
        msgSuccess('保存成功');
        isAdd.current = false;
      }
    });
  }, [
    addDistributionPriceLevel,
    editDistributionPriceLevel,
    form,
    levelOptions,
    priceLevelList,
  ]);

  return {
    form,
    levelOptions,
    priceTypeOptions,
    calculateOptions,
    onSave,
  };
};
