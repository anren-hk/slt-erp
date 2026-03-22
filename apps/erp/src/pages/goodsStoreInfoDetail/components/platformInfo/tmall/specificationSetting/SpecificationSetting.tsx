import {
  Checkbox,
  Divider,
  Flex,
  Modal,
  msgError,
  Typography,
} from '@slt/base-ui';
import type { TMProductByNameDTO } from '@slt/services';
import type { TmallDarwinSkuFormValues } from '../type';
import { SpecificationItem } from './SpecificationItem';
import { useMemo, useState } from 'react';

interface Props {
  categoryId: string;
  data: TMProductByNameDTO[];
  productSpec: TmallDarwinSkuFormValues['productSpec'];
  onSuccess: (data: TmallDarwinSkuFormValues['productSpec']) => void;
}

/**
 * 设置规格
 */
export const SpecificationSetting = (props: Props) => {
  const { categoryId, data = [], productSpec = [], onSuccess } = props;

  const [isCombo, setIsCombo] = useState(false);
  const [comboList, setComboList] = useState<
    Extract<
      TmallDarwinSkuFormValues['productSpec'][number],
      { isGroup: true }
    >[]
  >([]);
  const [selectedSpec, setSelectedSpec] = useState<
    TmallDarwinSkuFormValues['productSpec']
  >([]);

  const productSpecList: TmallDarwinSkuFormValues['productSpec'] = useMemo(
    () =>
      data.map((item) => {
        const target = productSpec.find(
          (spec) =>
            spec.isGroup === false &&
            spec.cspuId === item.dataSchemaValueMap.cspuId,
        );

        if (target) {
          return target;
        }

        return {
          uid: item.dataSchemaValueMap.cspuId,
          isGroup: false,
          cspuId: item.dataSchemaValueMap.cspuId,
          cspuImg: item.dataSchemaValueMap.image,
          name: item.dataSchemaValueMap.title,
        };
      }),
    [data, productSpec],
  );

  const handleCheckedChange = (
    checked: boolean,
    data: TmallDarwinSkuFormValues['productSpec'][number],
  ) => {
    if (checked) {
      setSelectedSpec((prev) => [...prev, data]);
    } else {
      setSelectedSpec((prev) => prev.filter((item) => item.uid !== data.uid));
    }
  };

  const handleAddCombo = (
    list: Extract<
      TmallDarwinSkuFormValues['productSpec'][number],
      { isGroup: true }
    >[],
  ) => {
    setComboList((prev) => {
      const listMap = new Map(prev.map((item) => [item.uid, item]));

      list.forEach((item) => {
        listMap.set(item.uid, item);
      });

      return Array.from(listMap.values());
    });

    // 选中组合规格
    setSelectedSpec((prev) => {
      const listMap = new Map(prev.map((item) => [item.uid, item]));

      list.forEach((item) => {
        listMap.set(item.uid, item);
      });

      return Array.from(listMap.values());
    });
  };

  const handleChangeSalesMethod = (checked: boolean) => {
    setIsCombo(checked);

    if (!checked) {
      setSelectedSpec(selectedSpec.filter((item) => !item.isGroup));
    }
  };

  const handleBeforeTrigger = () => {
    setSelectedSpec(productSpec);

    // 已选择是否存在组合规格
    const isExistGroup = productSpec.some((item) => item.isGroup);

    setIsCombo(isExistGroup);

    if (isExistGroup) {
      setComboList(productSpec.filter((item) => item.isGroup));
    } else {
      setComboList([]);
    }

    return true;
  };

  const handleOk = (cb: () => void) => {
    if (!selectedSpec.length) {
      msgError('在该类目下，必须要发布SKU，至少保留一个标品规格');

      return;
    }

    onSuccess(selectedSpec);

    cb();
  };

  return (
    <Modal
      title="设置规格"
      type="edit"
      size="l"
      trigger={<Typography.Link>添加规格</Typography.Link>}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <Flex vertical className="h-[300px]">
        <Flex justify="space-between" align="center">
          <Typography.Text>设置售卖方式</Typography.Text>
          <Checkbox
            checked={isCombo}
            onChange={(e) => handleChangeSalesMethod(e.target.checked)}
          >
            组合售卖
          </Checkbox>
        </Flex>
        <Divider className="my-xs" />
        <Flex vertical gap={8} className="h-0 flex-1 overflow-y-auto">
          {productSpecList.map((item) => (
            <SpecificationItem
              key={item.uid}
              categoryId={categoryId}
              data={item}
              groupData={comboList}
              isCombo={isCombo}
              checked={selectedSpec.some((value) => value.uid === item.uid)}
              onCheckedChange={(checked) => handleCheckedChange(checked, item)}
              onAddCombo={handleAddCombo}
            />
          ))}
          {isCombo
            ? comboList.map((item) => {
                return (
                  <SpecificationItem
                    key={item.uid}
                    categoryId={categoryId}
                    data={item}
                    groupData={comboList}
                    isCombo={isCombo}
                    checked={selectedSpec.some(
                      (value) => value.uid === item.uid,
                    )}
                    onCheckedChange={(checked) =>
                      handleCheckedChange(checked, item)
                    }
                    onAddCombo={handleAddCombo}
                  />
                );
              })
            : null}
        </Flex>
      </Flex>
    </Modal>
  );
};
