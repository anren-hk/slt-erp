import { Modal, Radio, Form, Typography, Input, Alert } from '@slt/base-ui';
import { enumToOptions } from '@slt/utils';
import { isArray } from 'lodash-es';
import { useEffect, useState } from 'react';
import { getValidKeywordLength } from '../../utils';

type Props = {
  keywordsQuantity: number;
  delKeywordsInfo: {
    type: string;
    keywordList: string[];
    /**
     * 回显的keywordList
     */
    echoKeywordList: string[];
  };
  onConfirm: (value: { keywordList: string; matchingPosition: string }) => void;
};

export enum MatchingPosition {
  '名称头尾匹配' = '1',

  '名称全文匹配' = '2',
}

export const DelKeywords = (props: Props) => {
  const { keywordsQuantity, onConfirm, delKeywordsInfo } = props;

  const [open, setOpen] = useState(false);
  const [batchControlDistributorForm] = Form.useForm<{
    keywordList: string;
    matchingPosition: string;
  }>();

  const handleConfirm = () => {
    batchControlDistributorForm.validateFields().then((values) => {
      onConfirm(values);
      setOpen(false);
    });
  };

  useEffect(() => {
    if (delKeywordsInfo && open) {
      batchControlDistributorForm.setFieldsValue({
        matchingPosition: delKeywordsInfo.type,
        keywordList: delKeywordsInfo?.echoKeywordList?.join(','),
      });
    }
  }, [batchControlDistributorForm, delKeywordsInfo, open]);

  return (
    <>
      <Typography.Link onClick={() => setOpen(true)}>
        删除关键词{`（${keywordsQuantity}个）`}
      </Typography.Link>
      <Modal
        title="删除关键词"
        type="edit"
        open={open}
        onCancel={() => setOpen(false)}
        okText="保存"
        onOk={handleConfirm}
      >
        <Alert message="系统在抓取商品时，如果商品名称包含了设置的关键字，则会将该关键字进行删除" />
        <Form
          form={batchControlDistributorForm}
          enableUnsavedWarning={false}
          initialValues={{
            matchingPosition: MatchingPosition['名称头尾匹配'],
          }}
        >
          <Form.Item name="matchingPosition" label="匹配位置">
            <Radio.Group options={enumToOptions(MatchingPosition)} />
          </Form.Item>

          <Form.Item
            label=""
            name="keywordList"
            className="mb-[8px]"
            rules={[
              {
                validator: (_, value) => {
                  if (getValidKeywordLength(value) > 20) {
                    return Promise.reject(new Error('最多输入20个关键词'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input.TextArea
              placeholder="请输入关键词，多个关键词请用英文逗号隔开，或回车换行输入，最多支持20个关键词，超过后系统将不会读取"
              rows={4}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
