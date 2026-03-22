import {
  MarketQuery,
  type MarketQueryListData,
  type MarketQuerySelectedValue,
} from '@/components/biz';
import {
  Divider,
  Form,
  SortQuery,
  type SortQueryRef,
  type SortQueryValue,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { QueryForm, type QueryFormListItem } from '@slt/biz-ui';
import { isNil } from 'lodash-es';
import { useCallback, useRef } from 'react';
import type { ConditionalQueryFormData } from './types';
import { BIZ_TABLE_FORM_ID, handleSearchFormKeyDown } from '@slt/utils';

type Props = {
  marketQueryList: Array<MarketQueryListData>;
  queryFormList: Array<QueryFormListItem>;
  onQuery: (values: CommonRecord) => void;
  onReset: () => void;
  onMarketQueryChange: (values: MarketQuerySelectedValue) => void;
  onSortChange: (value: SortQueryValue) => void;
};

/**
 * @description 商品专区 - 条件查询
 * @author anye
 * @date 2024-11-26
 */
export const ConditionalQuery = (props: Props) => {
  const {
    marketQueryList,
    queryFormList,
    onQuery,
    onReset,
    onMarketQueryChange,
    onSortChange,
  } = props;

  const sortQueryRef = useRef<SortQueryRef>(null);

  const [form] = Form.useForm<ConditionalQueryFormData>();

  const onFormReset = useCallback(() => {
    const queryFormNames: Array<keyof ConditionalQueryFormData> = queryFormList
      .map((r) => r.formItemProps?.name)
      .filter((name) => !isNil(name));

    form.resetFields(queryFormNames);
    onReset();
  }, [form, onReset, queryFormList]);

  return (
    <div>
      <div className="mb-sm rounded-b-lg bg-white p-base">
        <Form
          form={form}
          autoFocusField={false}
          enableUnsavedWarning={false}
          onFinish={onQuery}
          id={BIZ_TABLE_FORM_ID}
          onKeyDown={(e) => {
            handleSearchFormKeyDown(
              e,
              form,
              () => form?.validateFields().then((res) => onQuery(res)),
              BIZ_TABLE_FORM_ID,
            );
          }}
        >
          <MarketQuery
            list={marketQueryList}
            presets={['商品类目']}
            onChange={onMarketQueryChange}
          />

          <Divider type="horizontal" />

          <QueryForm
            isTableFullScreen={false}
            list={queryFormList}
            proportion={4}
            onQuery={() => {
              form.submit();
            }}
            onReset={onFormReset}
          />
        </Form>
      </div>

      <div className="mb-sm rounded-lg bg-white p-base">
        <SortQuery
          ref={sortQueryRef}
          options={[{ type: 'switch', text: '定价', field: 'pricing' }]}
          onChange={onSortChange}
        />
      </div>
    </div>
  );
};
