import { memo, useCallback } from 'react';
import { isNil } from 'lodash-es';
import { Flex, Form, Input, LoadingOutlined } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { addressRecognition } from '@slt/services';
import type {
  AddressRecognitionData,
  AddressRecognitionItem,
  AddressRecognitionProps,
} from './types';

/**
 * @description 智能识别
 * @props updateCallback 识别回调
 */
export const AddressRecognition = memo((props: AddressRecognitionProps) => {
  const {
    updateCallback,
    placeholder = '粘贴或输入完整信息，点击智能识别按钮可自动填充信息',
    textAreaProps,
  } = props;

  const [form] = Form.useForm<unknown>();

  const preprocessText = (text: string): string => {
    // 移除开头和结尾的单引号或双引号
    return (
      text
        // 1. 移除所有空格
        .replace(/\s+/g, '')
        // 2. 移除字面字符串 \n、\r
        .replace(/\\[nr]/g, '')
        // 3. 移除真实换行符 \n、\r
        .replace(/[\n\r]/g, '')
        // 4. 移除 / 和 \
        .replace(/[/\\]/g, '')
        // 5. 移除各种引号 ' " ’ “ ”
        .replace(/['"’“”]/g, '')
    );
  };

  const { mutate: getRecognition, isMutating: Identifying } =
    useMutation(addressRecognition);

  const getLastNonEmptyValue = (
    data: Array<Array<AddressRecognitionItem>>,
  ): AddressRecognitionItem | null => {
    const lastArray = data?.[data?.length - 1];
    for (let i = lastArray.length - 1; i >= 0; i--) {
      if (!isNil(lastArray[i].value) && lastArray[i].value !== '') {
        return lastArray[i];
      }
    }
    return null;
  };

  const getAddressRecognition = useCallback(async () => {
    const originalText = form.getFieldValue('aiAddress');
    const processedText = preprocessText(originalText);
    const { success, data } = await getRecognition({
      text: processedText,
    });

    if (success && data) {
      const {
        name,
        phone,
        provinceName,
        province,
        cityName,
        city,
        countyName,
        county,
        townName,
        town,
        detail,
      } = data;

      const result: Array<Array<AddressRecognitionItem>> = [
        [
          { label: provinceName, value: province },
          { label: cityName, value: city },
          { label: countyName, value: county },
          { label: townName, value: town },
        ],
      ];
      const param = {
        name,
        phone: `${phone}`.startsWith('1') ? phone : '',
        tel: `${phone}`.startsWith('1') ? '' : phone,
        detailAddress: detail,
        address: result?.[0], // 直接使用第一个数组作为地址数据
        lastNode: getLastNonEmptyValue(result),
      };

      updateCallback?.(param as AddressRecognitionData);
    }
  }, [form, getRecognition, updateCallback]);

  return (
    <Flex vertical>
      <Form form={form} enableUnsavedWarning={false}>
        <div className="relative">
          <Form.Item name="aiAddress" className="mb-0">
            <Input.TextArea
              placeholder={placeholder}
              maxLength={199}
              className="overflow-auto"
              autoSize
              {...textAreaProps}
            />
          </Form.Item>
          <Flex
            justify="center"
            align="center"
            gap={4}
            className="absolute bottom-[4px] right-[12px] h-[24px] w-[40px] cursor-pointer rounded-[12px] bg-primary-bg px-xs text-primary"
            onClick={() => (Identifying ? null : getAddressRecognition())}
          >
            {Identifying ? <LoadingOutlined /> : <span>识别</span>}
          </Flex>
        </div>
      </Form>
    </Flex>
  );
});
