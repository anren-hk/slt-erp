import {
  Flex,
  GoodsImage,
  Typography,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import type { LogisticsResourceItemDTO } from '@slt/services';
import { payTypeOptions } from './constants';

export const getFormConfig = (props: {
  id?: string;
  logisticsResourceList: LogisticsResourceItemDTO[];
  onSelectChange: (value: string) => void;
}): FormItemConfigDTO[] => {
  const { id, logisticsResourceList, onSelectChange } = props;

  const list: FormItemConfigDTO[] = [
    {
      key: 'logisticsResource',
      type: 'select',
      formItemProps: {
        label: '物流资源名称',
        name: 'logisticsResource',
        rules: [{ required: true, message: '请选择物流资源名称' }],
      },
      fieldProps: {
        placeholder: '请选择物流资源名称',
        options: logisticsResourceList,
        fieldNames: {
          label: 'logisticsName',
          value: 'logisticsCode',
        },
        showSearch: true,
        disabled: id,
        optionRender: (props: any) => {
          const { label, data } = props;
          return (
            <Flex>
              {data?.logisticsLogoUrl ? (
                <GoodsImage
                  size="small"
                  src={data?.logisticsLogoUrl}
                  wrapperClassName="mr-xxs"
                />
              ) : null}
              <Typography.Text title={label}>{label}</Typography.Text>
            </Flex>
          );
        },
        filterOption: (input, option) => {
          return (option?.logisticsName ?? '')
            .toLowerCase()
            .includes(input.toLowerCase());
        },
        onChange: onSelectChange,
      },
    },
    {
      key: 'logisticsResourceNo',
      type: 'input',
      formItemProps: {
        label: '物流资源编码',
        name: 'logisticsResourceNo',
        rules: [{ required: true, message: '请输入物流资源编码' }],
      },
      fieldProps: {
        disabled: true,
      },
    },
    {
      key: 'logisticsName',
      type: 'input',
      formItemProps: {
        label: '物流名称',
        name: 'logisticsName',
        rules: [{ required: true, message: '请输入物流名称' }],
      },
    },
    {
      key: 'logisticsNo',
      type: 'input',
      formItemProps: {
        label: '物流编码',
        name: 'logisticsNo',
        rules: [{ required: true, message: '请输入物流编码' }],
      },
      disPlay: !!id,
    },
    {
      key: 'payType',
      type: 'select',
      formItemProps: {
        label: '支付类型',
        name: 'payType',
        initialValue: 0,
      },
      fieldProps: {
        placeholder: '请选择支付类型',
        options: payTypeOptions,
        fieldNames: {
          label: 'key',
        },
      },
    },
    {
      key: 'keyWords',
      type: 'textarea',
      formItemProps: {
        label: '匹配关键词',
        name: 'keyWords',
      },
      fieldProps: {
        placeholder: '请输入匹配关键字，多个关键词以英文逗号（,）隔开',
        maxLength: 100,
        showCount: true,
      },
      colProps: {
        span: 24,
      },
    },
  ];

  const newList = list?.filter((item) => {
    const { disPlay = true } = item;
    return disPlay;
  });

  return newList;
};
