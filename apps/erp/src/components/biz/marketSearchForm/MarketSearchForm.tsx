import { Divider, Form, type FormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { QueryForm, type QueryFormProps } from '@slt/biz-ui';
import { isNil } from 'lodash-es';
import { useCallback } from 'react';
import { twMerge } from 'tailwind-merge';
import { MarketQuery } from '../marketQuery/MarketQuery';
import type { MarketQueryProps } from '../marketQuery/MarketQuery.type';
import { handleSearchFormKeyDown, BIZ_TABLE_FORM_ID } from '@slt/utils';

type MarketSearchFormProps<IFormData extends CommonRecord> = {
  form?: FormInstance<Record<string, any>>;
  className?: string;
  marketQueryProps?: Partial<MarketQueryProps>;
  queryFormProps?: Partial<Omit<QueryFormProps, 'onQuery' | 'onReset'>>;
  onQuery?: (values: IFormData) => void;
  onReset?: (values: IFormData) => void;
};

export const MarketSearchForm = <IFormData extends CommonRecord>(
  props: MarketSearchFormProps<IFormData>,
) => {
  const {
    form: propsForm,
    className,
    marketQueryProps,
    queryFormProps,
    onQuery,
    onReset,
  } = props;
  const { list: queryFormList = [], ...restQueryFormProps } =
    queryFormProps ?? {};
  const { list: marketQueryList = [], ...restMarketQueryProps } =
    marketQueryProps ?? {};

  const [internalForm] = Form.useForm();

  const form = propsForm ?? internalForm;

  const handleOnReset = useCallback(() => {
    const nameArr = queryFormList
      .map((item) => item?.formItemProps?.name)
      .filter((name) => !isNil(name));
    form.resetFields(nameArr);

    const resetObj = nameArr.reduce((acc, cur) => {
      acc[cur] = undefined;
      return acc;
    }, {});

    onReset?.(resetObj);
  }, [form, onReset, queryFormList]);

  const handleOnFinish = useCallback(
    (values: IFormData) => {
      onQuery?.(values);
    },
    [onQuery],
  );

  return (
    <div className={twMerge('bg-white p-base', className)}>
      <Form
        form={form}
        enableUnsavedWarning={false}
        labelWidth={70}
        onFinish={handleOnFinish}
        id={BIZ_TABLE_FORM_ID}
        onKeyDown={(e) => {
          handleSearchFormKeyDown(
            e,
            form,
            () =>
              form
                ?.validateFields()
                .then((res: unknown) => handleOnFinish(res as IFormData)),
            BIZ_TABLE_FORM_ID,
          );
        }}
      >
        <MarketQuery {...restMarketQueryProps} list={marketQueryList} />
        <Divider />
        <QueryForm
          isTableFullScreen={false}
          showExpandAction={false}
          {...restQueryFormProps}
          list={queryFormList}
          onReset={handleOnReset}
        />
      </Form>
    </div>
  );
};
