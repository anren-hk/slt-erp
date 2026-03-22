import { Form, Table, Select, type TableColumnType } from '@slt/base-ui';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Condition, Flex, Typography } from '@slt/base-ui';
import { useCaptureProductConfigurationContext } from '../../contexts';
import { DelKeywords, MatchingPosition } from './DelKeywords';
import { isEmpty } from 'lodash-es';
import {
  BizTypeEnum,
  GoodsBaseInfoFieldTypeEnum,
  goodsDelKeywordsFields,
  goodsDisabledFields,
  GoodsOptionsFieldTypeEnum,
  goodsRequiredFields,
} from '../../constants';
import {
  getGoodsGroupingTitle,
  getOptionsFromGoodsOptionsFieldTypeEnum,
  getProcessedKeywordList,
  getTextFieldTypeEnum,
} from '../../utils';
import type { HubDockingErpSettingsFieldList } from '@slt/services';
import { enumToOptions } from '@slt/utils';
import { parseJSON } from '@slt/base-utils';

const { Option } = Select;

export type DataSourceType = {
  group: string | undefined;
  sourceLabel: string | number;
  required: boolean;
  disabled: boolean;
  erpField: string | number;
  targetOptions: { label: string; value: string | number }[];
} & HubDockingErpSettingsFieldList;

const ItemRules = () => {
  const { settingDetail, erpName, itemRulesForm } =
    useCaptureProductConfigurationContext();

  const dataSource = useRef<DataSourceType[]>([]);

  useEffect(() => {
    if (!isEmpty(settingDetail)) {
      const goodsData = settingDetail.fieldList.filter(
        (val) => val.bizType === BizTypeEnum.商品,
      );

      const res = goodsData.reduce(
        (pre: DataSourceType[], cur: HubDockingErpSettingsFieldList) => {
          const required = goodsRequiredFields.includes(Number(cur.sysField));
          const disabled = goodsDisabledFields.includes(Number(cur.sysField));
          if (cur?.customFieldShow) {
            pre.push({
              ...cur,
              group: getGoodsGroupingTitle(Number(cur.sysField)),
              sourceLabel: cur.customFieldShowName
                ? `${cur.customFieldShowName}(${getTextFieldTypeEnum(
                    Number(cur.sysField),
                    GoodsBaseInfoFieldTypeEnum,
                  )})`
                : cur.sysFieldDesc,
              required,
              disabled,
              erpField: cur.erpField,
              targetOptions: disabled
                ? enumToOptions(GoodsOptionsFieldTypeEnum)
                : getOptionsFromGoodsOptionsFieldTypeEnum(
                    cur.selectErpFields.split(',').map(Number),
                    GoodsOptionsFieldTypeEnum,
                  ),
              config:
                cur.config ??
                JSON.stringify({
                  type: MatchingPosition.名称头尾匹配,
                  keywordList: [],
                  echoKeywordList: [],
                }),
            });
          }
          return pre;
        },
        [],
      );

      itemRulesForm.setFieldValue('itemRulesList', res);

      dataSource.current = res;
    }
  }, [itemRulesForm, settingDetail]);

  const delKeywordsOnConfirm = useCallback(
    (
      value: { keywordList: string; matchingPosition: string },
      sysField: string | number,
    ) => {
      const { keywordList, matchingPosition } = value;

      const filteredKeywordList = keywordList
        ? keywordList.split(',').filter((val) => val.trim() !== '')
        : [];
      const res = itemRulesForm.getFieldsValue();
      const processedKeywordList = getProcessedKeywordList(filteredKeywordList);
      const updatedData = res?.itemRulesList?.map((val) => {
        if (goodsDelKeywordsFields.includes(Number(sysField))) {
          return {
            ...val,
            config: JSON.stringify({
              type: matchingPosition,
              keywordList: processedKeywordList,
              echoKeywordList: filteredKeywordList,
            }),
            goodsNameKeywordNum: processedKeywordList?.length,
          };
        }
        return {
          ...val,
        };
      });
      itemRulesForm.setFieldValue('itemRulesList', updatedData);

      dataSource.current = updatedData;
    },
    [itemRulesForm],
  );

  const columns: TableColumnType<DataSourceType>[] = useMemo(() => {
    return [
      {
        dataIndex: 'group',
        key: 'group',

        width: '10%',
        align: 'center',
        onCell: (_, index) => {
          const currentGroup = dataSource.current[index!]?.group;
          let rowSpan = 1;

          for (let i = index! + 1; i < dataSource.current.length; i++) {
            if (dataSource.current[i].group === currentGroup) {
              rowSpan++;
            } else {
              break;
            }
          }

          if (
            index! > 0 &&
            dataSource.current[index!].group ===
              dataSource.current[index! - 1].group
          ) {
            return { rowSpan: 0 };
          }

          return { rowSpan };
        },
      },
      {
        title: '书链通（商品信息）',
        dataIndex: 'sourceLabel',
        align: 'center',
        width: '45%',
        key: 'sourceLabel',
        render: (text: string, record) => {
          const delKeywordsInfo = parseJSON(record.config) as {
            type: string;
            keywordList: string[];
            echoKeywordList: string[];
          };
          return (
            <Flex justify="space-between">
              <Flex>
                <Condition visible={record.required}>
                  <span style={{ color: '#f56c6c' }}>*</span>
                </Condition>
                <span>{text}</span>
              </Flex>
              <Condition
                visible={goodsDelKeywordsFields.includes(
                  Number(record.sysField),
                )}
              >
                <DelKeywords
                  delKeywordsInfo={delKeywordsInfo}
                  keywordsQuantity={record.goodsNameKeywordNum}
                  onConfirm={(value: {
                    keywordList: string;
                    matchingPosition: string;
                  }) => delKeywordsOnConfirm(value, record.sysField)}
                />
              </Condition>
            </Flex>
          );
        },
      },
      {
        title: `${erpName}（普通商品资料）`,
        dataIndex: 'erpField',
        titleRender: (text: string) => {
          return <Flex justify="center">{text}</Flex>;
        },
        width: '45%',
        key: 'erpField',
        render: (_, record, index: number) => (
          <Form.Item
            name={[index, 'erpField']}
            className="mb-0"
            rules={[
              {
                required: record.required,
                message: `请选择${record.sourceLabel}`,
              },
            ]}
          >
            <Select
              placeholder="请选择"
              className="w-full"
              disabled={record.disabled}
            >
              {record.targetOptions?.map((opt) => (
                <Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
        ),
      },
    ];
  }, [delKeywordsOnConfirm, erpName]);

  return (
    <div className="h-full bg-white">
      <Flex vertical className="mb-[12px]">
        <Typography.Text>
          1、系统仅抓取“
          <Typography.Text type="danger">启用</Typography.Text>
          ”状态下的商品，“备用+停用”状态的商品不会抓取；
        </Typography.Text>
        <Typography.Text>
          2、抓取商品时，商品类目、商品品牌、商品标签、商品供应商会跟随商品自动抓取，如果系统中不存在则会自动新增
        </Typography.Text>
        <Typography.Text>
          3、抓取{erpName}商品时，按照商品维度（SKU）进行抓取，一个{erpName}
          商品对应书链通一个商品
        </Typography.Text>
        <Typography.Text type="danger">
          4、系统将根据ISBN字段取值匹配书链通官方资料；若匹配到则商品类型=图书类；未匹配到，则商品类型=准图书类（缺少资料）。
        </Typography.Text>
      </Flex>
      <Form form={itemRulesForm} layout="vertical" enableUnsavedWarning={false}>
        <Form.List name="itemRulesList">
          {(fields) => {
            const dataRes = fields.map((field) => {
              return {
                ...field,
                ...dataSource.current[field.name],
              };
            });

            return (
              <Table
                id="itemRules-table"
                columnsSetting={false}
                resizableHeader={false}
                tableLayout="fixed"
                dataSource={dataRes}
                columns={columns}
                pagination={false}
                needRowClickStyle={false}
              />
            );
          }}
        </Form.List>
      </Form>
    </div>
  );
};

export default ItemRules;
