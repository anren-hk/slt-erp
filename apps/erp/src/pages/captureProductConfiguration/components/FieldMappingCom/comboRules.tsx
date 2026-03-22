import { useCallback, useEffect, useMemo, useRef } from 'react';

import {
  Form,
  Table,
  Select,
  Condition,
  Flex,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { useCaptureProductConfigurationContext } from '../../contexts';
import type { DataSourceType } from './itemRules';
import { isEmpty } from 'lodash-es';
import {
  BizTypeEnum,
  CombineGoodsBaseInfoFieldTypeEnum,
  combineGoodsDelKeywordsFields,
  combineGoodsDisabledFields,
  CombineGoodsOptionsFieldTypeEnum,
  combineGoodsRequiredFields,
} from '../../constants';
import type { HubDockingErpSettingsFieldList } from '@slt/services';
import {
  getCombineGoodsGroupingTitle,
  getOptionsFromGoodsOptionsFieldTypeEnum,
  getProcessedKeywordList,
  getTextFieldTypeEnum,
} from '../../utils';
import { DelKeywords, MatchingPosition } from './DelKeywords';
import { enumToOptions } from '@slt/utils';
import { parseJSON } from '@slt/base-utils';

const { Option } = Select;

const ComboRules = () => {
  const { comboRulesForm, settingDetail, erpName } =
    useCaptureProductConfigurationContext();
  const dataSource = useRef<DataSourceType[]>([]);

  useEffect(() => {
    if (!isEmpty(settingDetail)) {
      const goodsData = settingDetail.fieldList.filter(
        (val) => val.bizType === BizTypeEnum.组合商品,
      );

      const res = goodsData.reduce(
        (pre: DataSourceType[], cur: HubDockingErpSettingsFieldList) => {
          const required = combineGoodsRequiredFields.includes(
            Number(cur.sysField),
          );
          const disabled = combineGoodsDisabledFields.includes(
            Number(cur.sysField),
          );
          if (cur?.customFieldShow) {
            pre.push({
              ...cur,
              group: getCombineGoodsGroupingTitle(Number(cur.sysField)),
              sourceLabel: cur.customFieldShowName
                ? `${cur.customFieldShowName}(${getTextFieldTypeEnum(
                    Number(cur.sysField),
                    CombineGoodsBaseInfoFieldTypeEnum,
                  )})`
                : cur.sysFieldDesc,
              required,
              disabled,
              erpField: cur.erpField,
              targetOptions: disabled
                ? enumToOptions(CombineGoodsOptionsFieldTypeEnum)
                : getOptionsFromGoodsOptionsFieldTypeEnum(
                    cur.selectErpFields.split(',').map(Number),
                    CombineGoodsOptionsFieldTypeEnum,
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

      comboRulesForm.setFieldValue('comRulesList', res);

      dataSource.current = res;
    }
  }, [comboRulesForm, settingDetail]);

  const delKeywordsOnConfirm = useCallback(
    (
      value: { keywordList: string; matchingPosition: string },
      sysField: string | number,
    ) => {
      const { keywordList, matchingPosition } = value;
      const filteredKeywordList = keywordList
        ? keywordList.split(',').filter((val) => val.trim() !== '')
        : [];
      const res = comboRulesForm.getFieldsValue();
      const processedKeywordList = getProcessedKeywordList(filteredKeywordList);
      const updatedData = res?.comRulesList?.map((val) => {
        if (combineGoodsDelKeywordsFields.includes(Number(sysField))) {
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
      comboRulesForm.setFieldValue('comRulesList', updatedData);

      dataSource.current = updatedData;
    },
    [comboRulesForm],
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
                visible={combineGoodsDelKeywordsFields.includes(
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
        <Typography.Text>组合品同步说明:</Typography.Text>
        <Typography.Text>
          1、系统仅同步“
          <Typography.Text type="danger">启用</Typography.Text>
          ”状态下的组合品，"备用+停用"状态的组品不会同步;
        </Typography.Text>

        <Typography.Text type="danger">
          2、同步组合品时，如果组合品的明细在系统中不存在，则系统会自动同步组合明细至商品信息
        </Typography.Text>
      </Flex>
      <Form
        form={comboRulesForm}
        layout="vertical"
        enableUnsavedWarning={false}
      >
        <Form.List name="comRulesList">
          {(fields) => {
            const dataRes = fields.map((field) => {
              return {
                ...field,
                ...dataSource.current[field.name],
              };
            });

            return (
              <Table
                id="comboRules-table"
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

export default ComboRules;
