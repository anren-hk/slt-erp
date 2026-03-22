import {
  AppstoreAddOutlined,
  ColumnWidth,
  Condition,
  DeleteOutlined,
  EditableTable,
  Flex,
  Form,
  LinkButton,
  msgWarn,
  PlusOutlined,
  Typography,
  type EditableTableRef,
} from '@slt/base-ui';
import {
  defaultPriceTypeOptions,
  LevelPriceModal,
  type LevelPriceModalProps,
} from '@slt/biz-ui';
import {
  useCallback,
  useEffect,
  useState,
  type RefObject,
  useImperativeHandle,
  forwardRef,
  useRef,
} from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useColumns } from './useColumns';
import { calcPriceByLevelPriceSetting } from './utils';
import { useDistributionLevelPriceConfig } from '@/hooks/data/useDistributionLevelPriceConfig';
import { cloneDeep, isEmpty, isEqual, isNil } from 'lodash-es';
import { toNumber, type CommonRecord } from '@slt/base-utils';
import { useSearchParams } from 'react-router-dom';
import type { GoodsSpuVO } from '@slt/services';
import type { SkuMultiSupplierInfo } from '@/components/biz';

type Props = {
  value?: CommonRecord[];
  type: 'add' | 'edit' | 'view';
  onChange?: (value: CommonRecord[]) => void;
  id: string;
  distributionType?: string;
  editableTableRef: RefObject<EditableTableRef>;
};

export type ModifiedType = {
  key: string;
  original: any;
  current: any;
  changes: Record<string, { old: any; new: any }>;
};

export type SpecChanges = {
  added: any[];
  modified: Array<ModifiedType>;
};

export type SpecificationDetailsRef = {
  getChanges: () => SpecChanges;
} & Partial<EditableTableRef>;

export const SpecificationDetails = forwardRef<SpecificationDetailsRef, Props>(
  (props: Props, ref) => {
    const {
      id,
      type,
      value = [],
      distributionType,
      editableTableRef,
      onChange,
    } = props;
    const [searchParams] = useSearchParams();
    const isDraftProductInformation = searchParams.get(
      'isDraftProductInformation',
    );
    const form = Form.useFormInstance<GoodsSpuVO>();

    const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

    const price = Form.useWatch('price', form);

    const isViewMode = type === 'view';
    const isEditMode = type === 'edit';
    const isDistributionGoods = distributionType === '2';

    const { levelPriceConfig, reloadLevelPriceConfig } =
      useDistributionLevelPriceConfig({ type: 1 });

    const [initialData, setInitialData] = useState(
      cloneDeep(props.value || []),
    );
    const [currentData, setCurrentData] = useState(
      cloneDeep(props.value || []),
    );

    useEffect(() => {
      if (!isEqual(props.value, currentData)) {
        setCurrentData(cloneDeep(props.value || []));
      }
    }, [props.value]);

    const formatValue = useCallback((val: any, key: string) => {
      if (typeof val === 'string') {
        return val.trim();
      }
      if (['weight'].includes(key)) {
        return toNumber(val)?.toFixed(6);
      }
      return toNumber(val)?.toFixed(2);
    }, []);

    const areContentsEqual = useCallback(
      (oldItem: any, newItem: any) => {
        const keysToCompare = [
          'goodsSkuNo',
          'goodsSkuName',
          'weight',
          'costPrice',
          'standardPrice',
          'lowestPrice',
          'basicDistributionPrice',
          'l1',
          'l2',
          'l3',
          'l4',
          'l5',
        ];

        const oldFormatted = keysToCompare.reduce(
          (acc, k) => {
            acc[k] = formatValue(oldItem[k], k);
            return acc;
          },
          {} as Record<string, string>,
        );

        const newFormatted = keysToCompare.reduce(
          (acc, k) => {
            acc[k] = formatValue(newItem[k], k);
            return acc;
          },
          {} as Record<string, string>,
        );

        return isEqual(oldFormatted, newFormatted);
      },
      [formatValue],
    );

    // 比较数据差异
    const calculateChanges = useCallback(() => {
      const added = currentData.filter((item) => {
        const originalItemByKey = initialData.find((i) => i.key === item.key);
        const originalItemBySku = initialData.find(
          (i) =>
            i.goodsSkuNo &&
            item.goodsSkuNo &&
            String(i.goodsSkuNo).trim() === String(item.goodsSkuNo).trim(),
        );

        if (originalItemByKey) {
          return false;
        }

        // 如果 goodsSkuNo 相同，说明是删除后重加，不应算新增
        if (originalItemBySku) {
          return false;
        }

        return true;
      });

      const modified = initialData
        .filter((item) => {
          const currentItem = currentData.find((c) => c.key === item.key);
          const newSameSkuItem = currentData.find(
            (c) =>
              c.goodsSkuNo &&
              item.goodsSkuNo &&
              String(c.goodsSkuNo).trim() === String(item.goodsSkuNo).trim(),
          );

          if (currentItem?.key) {
            return !areContentsEqual(item, currentItem);
          }

          if (newSameSkuItem) {
            return !areContentsEqual(item, newSameSkuItem);
          }

          return false;
        })
        .map((i) => {
          const currentItem = currentData.find((c) => c.key === i.key) || {};
          const newSameSkuItem = currentData.find(
            (c) =>
              c.goodsSkuNo &&
              i.goodsSkuNo &&
              String(c.goodsSkuNo).trim() === String(i.goodsSkuNo).trim(),
          );

          let changes = {} as Record<string, { old: any; new: any }>;
          let currentRecord = currentItem;

          if (!currentItem.key && newSameSkuItem) {
            currentRecord = newSameSkuItem;
            changes = Object.keys(i).reduce((acc, key) => {
              const oldValue = formatValue(i[key], key);
              const newValue = formatValue(newSameSkuItem[key], key);
              if (!isEqual(oldValue, newValue)) {
                acc[key] = { old: oldValue, new: newValue };
              }
              return acc;
            }, {});
          } else {
            changes = Object.keys(i).reduce((acc, key) => {
              const oldValue = formatValue(i[key], key);
              const newValue = formatValue(currentItem[key], key);
              if (!isEqual(oldValue, newValue)) {
                acc[key] = { old: oldValue, new: newValue };
              }
              return acc;
            }, {});
          }

          return {
            key: currentRecord.key,
            original: i,
            current: currentRecord,
            changes,
          };
        })
        .filter(Boolean);

      return { added, modified };
    }, [currentData, initialData, areContentsEqual, formatValue]);

    useImperativeHandle(ref, () => ({
      ...(editableTableRef.current || {}),
      getChanges: calculateChanges,
    }));

    const handleBatchModify = useCallback(
      (key: string, val: number | string | boolean) => {
        const newValue = value.map((item) => {
          const newItem = { ...item, [key]: val };
          if (
            ['basicDistributionPrice', 'lowestPrice', 'standardPrice'].includes(
              key,
            )
          ) {
            return {
              ...newItem,
              ...calcPriceByLevelPriceSetting({
                skuData: newItem,
                levelPriceConfig,
                field: key,
              }),
            };
          }

          return newItem;
        });
        onChange?.(newValue);
        setTimeout(() => {
          editableTableRef?.current?.validateFields();
        }, 0);
      },
      [onChange, value, levelPriceConfig, editableTableRef],
    );

    const handleRowLevelPriceBlur = useCallback(
      (
        type: 'basicDistributionPrice' | 'lowestPrice' | 'standardPrice',
        rowIndex?: number,
      ) => {
        if (!levelPriceConfig || isNil(rowIndex)) {
          return;
        }

        setTimeout(() => {
          const newValue = value.map((item, index) => {
            if (rowIndex === index) {
              return {
                ...item,
                ...calcPriceByLevelPriceSetting({
                  skuData: item,
                  levelPriceConfig,
                  field: type,
                }),
              };
            }

            return item;
          });
          const transformedData = newValue.map((item) => {
            const newItem = { ...item };
            Object.keys(item).forEach((key) => {
              if (key.match(/^L[0-9]+$/)) {
                // 匹配 L1, L2...
                const lowerKey = key.toLowerCase();
                newItem[lowerKey] = item[key] as string;
                delete newItem[key]; // 删除原大写键
              }
            });
            return newItem;
          });
          onChange?.(transformedData);

          setTimeout(() => {
            editableTableRef?.current?.validateFields();
          }, 0);
        }, 0);
      },
      [levelPriceConfig, value, onChange, editableTableRef],
    );

    const handleBatchModifyStockSync = useCallback(
      (val: string) => {
        if (val === 'all') {
          handleBatchModify('syncStock', true);
        } else if (val === 'none') {
          handleBatchModify('syncStock', false);
        } else if (val === 'reverse') {
          onChange?.(
            value.map((item) => {
              return {
                ...item,
                syncStock: !item.syncStock,
              };
            }),
          );
          setTimeout(() => {
            editableTableRef?.current?.validateFields();
          }, 0);
        }
      },
      [handleBatchModify, onChange, value, editableTableRef],
    );

    const handleMultiSupplierChange = useCallback(
      (index: number, multiSupplierInfoList: SkuMultiSupplierInfo[]) => {
        const newValue = value.map((item, i) => {
          if (i === index) {
            const defaultSupplierIndex = multiSupplierInfoList.findIndex(
              (item) => item.preset,
            );
            const defaultSupplier = multiSupplierInfoList.find(
              (item) => item.preset,
            );
            const multiSupplierList = multiSupplierInfoList.filter(
              (item) => !item.preset,
            );

            return {
              ...item,
              defaultSupplierIndex,
              multiSupplierList,
              defaultSupplier: defaultSupplier?.supplier,
              defaultSupplierSkuNo: defaultSupplier?.supplierSkuNo,
              defaultSupplierSpuNo: defaultSupplier?.supplierSpuNo,
              defaultSupplierRemark: defaultSupplier?.supplierRemark,
            };
          }
          return item;
        });

        onChange?.(newValue);
      },
      [onChange, value],
    );

    const columns = useColumns({
      isDistributionGoods,
      isViewMode,
      distributionType,
      price,
      handleBatchModify,
      handleBatchModifyStockSync,
      handleRowLevelPriceBlur,
      handleMultiSupplierChange,
      isEditMode,
    });

    const handleAddRow = useCallback(() => {
      const { goodsNo } = form.getFieldsValue();
      onChange?.([
        ...value,
        {
          key: uuidv4(),
          goodsSkuNo: value.length === 0 ? goodsNo : undefined,
          goodsSkuName: value.length === 0 ? '默认规格' : undefined,
          syncStock: false,
        },
      ]);
    }, [form, value, onChange]);

    useEffect(() => {
      if (value.length === 0 && !isDraftProductInformation) {
        handleAddRow();
      }
    }, [value.length, handleAddRow, isDraftProductInformation]);

    const handleDeleteRow = useCallback(() => {
      if (!selectedKeys.length) {
        msgWarn('请选择要删除的行');
        return;
      }

      let deleteRow: CommonRecord | undefined = undefined;
      const filteredValue = value?.filter((item) => {
        // 取出被删的数据，后续做判断
        if (selectedKeys.includes(item.key)) {
          deleteRow = item;
        }
        return !selectedKeys.includes(item.key);
      });

      if (filteredValue?.length === 0) {
        msgWarn('至少保留一个规格');
        return;
      }

      if (
        deleteRow &&
        ((deleteRow as CommonRecord)?.corresponding as number) === 1
      ) {
        msgWarn('该商品规格已对应过店铺商品，不允许删除');
        return;
      }

      onChange?.(filteredValue);
      setSelectedKeys([]);
    }, [onChange, selectedKeys, value]);

    const replaceNullWithUndefined = (arr: any[]) => {
      return arr.map((obj) => {
        const newObj: CommonRecord = {};
        for (const key in obj) {
          newObj[key] = obj[key] === null ? undefined : (obj[key] as string);
        }
        return newObj;
      });
    };

    const handleSave = useCallback(
      (record?: Record<string, any>) => {
        if (!record) {
          return;
        }

        const updatedData = value.map((item) =>
          item.key === record.key ? cloneDeep(record) : item,
        );

        setCurrentData(() => {
          return replaceNullWithUndefined(updatedData);
        });
        onChange?.(replaceNullWithUndefined(updatedData));
      },
      [onChange, value],
    );

    const handleSetupLevelPriceOk: LevelPriceModalProps['onOk'] = (values) => {
      // 更新设置
      reloadLevelPriceConfig();
      const pricingPrice = price ? Number(price) : undefined;
      const newValue = cloneDeep(value).map((item) => ({
        ...item,
        price: pricingPrice,
      }));

      // 根据values设置的等级分销价，更新规格中value的等级分销价
      const newValues = newValue.map((item) => {
        // 获取计算结果
        const calculated = calcPriceByLevelPriceSetting({
          skuData: item,
          levelPriceConfig: values,
          isAuto: false,
        });

        // 转换大写分销价字段
        const transformed = Object.entries(calculated).reduce(
          (acc, [key, val]) => {
            // 匹配L1-L5并转换为小写
            if (/^L[1-5]$/.test(key)) {
              acc[key.toLowerCase()] = val;
            } else {
              acc[key] = val;
            }
            return acc;
          },
          {} as Record<string, any>,
        );

        return {
          ...item,
          ...transformed,
        };
      });
      onChange?.(newValues);
      setTimeout(() => {
        editableTableRef?.current?.validateFields();
      }, 0);
    };

    return (
      <Flex vertical className="w-full gap-xs pt-xxs">
        <Condition visible={!isDistributionGoods ? !isViewMode : false}>
          <Flex className="w-full gap-sm">
            <LinkButton sceneType="add" onClick={handleAddRow}>
              添加行
            </LinkButton>
            <LinkButton sceneType="delete" onClick={handleDeleteRow}>
              删除行
            </LinkButton>
            <LevelPriceModal
              cacheType={1}
              title="批量设置1～5级分销价"
              trigger={
                <LinkButton icon={<AppstoreAddOutlined />}>
                  批量设置1～5级分销价
                </LinkButton>
              }
              description={
                <div className="pb-sm">
                  如果分销价设置的按公式计算，则后续新增商品时，针对所有商品的所有sku都会自动应用该公式
                </div>
              }
              priceTypeOptions={defaultPriceTypeOptions.filter(
                (op) => op.label !== '成本价',
              )}
              onOk={handleSetupLevelPriceOk}
            />
          </Flex>
        </Condition>
        <EditableTable
          ref={editableTableRef}
          columnsSetting
          resizableHeader
          showIndex
          id={id}
          rowKey="key"
          columns={columns}
          dataSource={value}
          pagination={false}
          rowSelection={
            isViewMode
              ? undefined
              : {
                  type: 'checkbox',
                  columnWidth: ColumnWidth.Checkbox,
                  selectedRowKeys: selectedKeys,
                  onChange: (selectedRowKeys) => {
                    setSelectedKeys(selectedRowKeys as string[]);
                  },
                }
          }
          scroll={{ y: 200 }}
          handleSave={handleSave}
        />
      </Flex>
    );
  },
);
