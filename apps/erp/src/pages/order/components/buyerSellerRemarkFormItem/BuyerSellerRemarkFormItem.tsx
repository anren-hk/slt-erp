import { useMemo } from 'react';
import { createStyles } from 'antd-style';
import {
  CustomCollapse,
  Form,
  Input,
  Radio,
  type FormInstance,
} from '@slt/base-ui';
import {
  messageOptions,
  messageRemarkOptions,
  remarkOptions,
} from '../../orderManagement/constants';
import type { CommonRecord } from '@slt/base-utils';

type Props<T extends CommonRecord> = {
  form: FormInstance<T>;
};

/**通用查询项-买家留言&卖家备注 */
export const BuyerSellerRemarkFormItem = <T extends CommonRecord>(
  props: Props<T>,
) => {
  const { form } = props;

  const { styles } = useStyles();

  const wordsFlag = Form.useWatch('wordsFlag', form);
  const buyerWordsFlag = Form.useWatch('buyerWordsFlag', form);
  const sellerWordsFlag = Form.useWatch('sellerWordsFlag', form);

  /**买家留言&买家备注 */
  const newMessageRemarkOptions = useMemo(() => {
    return messageRemarkOptions?.map((item) => {
      if (item.value !== 1) {
        return {
          ...item,
          disabled: buyerWordsFlag !== 1 || sellerWordsFlag !== 1,
        };
      }
      return item;
    });
  }, [buyerWordsFlag, sellerWordsFlag]);

  /**买家留言 */
  const newMessageOptions = useMemo(() => {
    return messageOptions?.map((item) => {
      if (item.value !== 1) {
        return {
          ...item,
          disabled: wordsFlag !== 1,
        };
      }
      return item;
    });
  }, [wordsFlag]);

  /**买家备注 */
  const newRemarkOptions = useMemo(() => {
    return remarkOptions?.map((item) => {
      if (item.value !== 1) {
        return {
          ...item,
          disabled: wordsFlag !== 1,
        };
      }
      return item;
    });
  }, [wordsFlag]);

  return (
    <CustomCollapse title="买家留言&卖家备注">
      <Form.Item
        label=""
        name="wordsFlag"
        style={{ marginBottom: 8 }}
        wrapperCol={{ span: 14 }}
        initialValue={1}
      >
        <Radio.Group
          options={newMessageRemarkOptions}
          onChange={() =>
            form.setFieldsValue({
              buyerWords: undefined,
              sellerWords: undefined,
            })
          }
        />
      </Form.Item>
      <Form.Item
        label="买家留言"
        name="buyerWordsFlag"
        className={styles.form_item_radio}
        style={{ marginBottom: 0 }}
        initialValue={1}
      >
        <Radio.Group
          options={newMessageOptions}
          onChange={() =>
            form.setFieldsValue({
              buyerWords: undefined,
            })
          }
        />
      </Form.Item>
      <Form.Item label="" name="buyerWords" className={styles.form_item}>
        <Input
          placeholder="请输入买家留言"
          disabled={wordsFlag !== 1 || buyerWordsFlag !== 2}
        />
      </Form.Item>
      <Form.Item
        label="卖家备注"
        name="sellerWordsFlag"
        className={styles.form_item_radio}
        style={{ marginBottom: 0 }}
        initialValue={1}
      >
        <Radio.Group
          options={newRemarkOptions}
          onChange={() =>
            form.setFieldsValue({
              sellerWords: undefined,
            })
          }
        />
      </Form.Item>
      <Form.Item label="" name="sellerWords" className={styles.form_item}>
        <Input
          placeholder="请输入卖家备注"
          disabled={wordsFlag !== 1 || sellerWordsFlag !== 2}
        />
      </Form.Item>
    </CustomCollapse>
  );
};

const useStyles = createStyles(({ css, prefixCls }) => {
  return {
    form_item: css`
      .${prefixCls}-col {
        flex: 0 !important;
      }
    `,
    form_item_radio: css`
      .${prefixCls}-col {
        flex: 0 !important;
        padding: 0;
      }
    `,
  };
});
