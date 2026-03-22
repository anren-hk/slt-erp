import { useOpenTab } from '@/hooks/useOpenTab';
import {
  CustomAnchor,
  Button,
  Condition,
  Flex,
  Form,
  message,
  Modal,
  Table,
  Typography,
  useAnchor,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { net } from '@slt/net';
import {
  bossBooksAddOrUpdate,
  bossBooksCheckIsbn,
  ExtraAutoCorrectImagesType,
} from '@slt/services';
import { getFormItemKeyValues } from '@slt/utils';
import { createStyles } from 'antd-style';
import { useCallback, useRef, useState } from 'react';
import { routerMap } from '../../router/routerMap';
import { useActions, useTabSearchParams } from '../../store/system';
import { KeyInfo } from './components/keyInfo/KeyInfo';
import { OtherInfo } from './components/otherInfo/OtherInfo';
import { PhotoInfo } from './components/photoInfo/PhotoInfo';
import { anchorItems } from './constants/anchorItem';
import { useEditableTable } from './hooks/useEditableTable';
import { useEditData } from './hooks/useEditData';
import { useFormData } from './hooks/useFormData';
import { useAutoCorrectImages } from '@/hooks/bizHooks';

type Props = {
  type: 'add' | 'edit' | 'view';
  id?: string | null;
};

export const AddAndEditBase = (props: Props) => {
  const { type, id } = props;

  const searchParams = useTabSearchParams();

  const goodsId = searchParams.get('goodsId');

  const [isbnRepeatModalOpen, setIsbnRepeatModalOpen] = useState(false);

  const [isbnRepeatData, setIsbnRepeatData] = useState<CommonRecord[]>([]);
  const { closeAndRefreshPrevTab, closeActiveTab } = useActions();

  const { openTab } = useOpenTab();

  const { styles } = useStyles();

  const [form] = Form.useForm();

  const { onAutoCorrectImages } = useAutoCorrectImages(
    form,
    ExtraAutoCorrectImagesType.图书标品,
  );

  const handleValuesChange = useCallback(() => {
    onAutoCorrectImages();
  }, [onAutoCorrectImages]);

  const containerRef = useRef<HTMLDivElement>(null);

  const { getCurrentAnchor, onChange } = useAnchor();

  const isViewMode = type === 'view';

  const {
    dataSource,
    selectedRowKeys,
    onVolumeTableChange,
    onAddVolume,
    onDeleteVolume,
    onSelectedRowKeys,
  } = useEditableTable({ form });

  const { loading, bookInfo } = useEditData({ id, form, onVolumeTableChange });

  const onCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  const onClickSubmit = useCallback(() => {
    form.submit();
  }, [form]);

  const { handleTimeValue, getBooksVolumeList, getBooksMaterialList } =
    useFormData({ dataSource });

  const onFinish = useCallback(
    async (values: Record<string, any>) => {
      const {
        publishDate,
        printTime,
        mainImage,
        mainVideo,
        subImage,
        materialImage,
        copyrightImage,
        detailImage,
        bookCategory,
        publisher,
        binding,
        format,
        language,
        paperType,
        ...rest
      } = values;
      const newValues = {
        id,
        goodsId,
        source: 1,
        ...rest,
        publishDate: handleTimeValue(publishDate),
        printTime: handleTimeValue(printTime),
        booksVolumeList: getBooksVolumeList(rest?.isVolume),
        booksMaterialList: getBooksMaterialList({
          mainImage,
          mainVideo,
          subImage,
          materialImage,
          copyrightImage,
          detailImage,
        }),
        bookCategoryId: bookCategory?.key,
        publisherId: publisher?.value,
        bindingId: binding?.value,
        format: format,
        language: language,
        paperTypeId: paperType?.value,
        ids: getFormItemKeyValues(),
      };

      const response = await net.fetch(bossBooksAddOrUpdate(newValues));

      if (response.code === 200) {
        if (response.data?.code === 2001) {
          setIsbnRepeatData(response.data?.data as CommonRecord[]);
          setIsbnRepeatModalOpen(true);
        } else {
          message.success(type === 'edit' ? '编辑成功' : '新增成功');
          closeAndRefreshPrevTab();
        }
      }
    },
    [
      closeAndRefreshPrevTab,
      getBooksMaterialList,
      getBooksVolumeList,
      handleTimeValue,
      id,
      goodsId,
      type,
    ],
  );

  const onModalClose = useCallback(() => {
    setIsbnRepeatModalOpen(false);
  }, [setIsbnRepeatModalOpen]);

  const handleIsbnRepeat = useCallback(
    async (value: string) => {
      const response = await net.fetch(
        bossBooksCheckIsbn({ isbn: value, booksId: id || undefined }),
      );
      if (response.data?.code === 2001) {
        setIsbnRepeatData(response.data?.data as CommonRecord[]);
        setIsbnRepeatModalOpen(true);
      }
      return {
        success: response.message === 'success',
        message: response.message,
      };
    },
    [id],
  );

  return (
    <Flex vertical className={styles.rootContainer}>
      <Flex className={styles.container}>
        <CustomAnchor
          showRightBorder={false}
          items={anchorItems}
          getContainer={() => containerRef.current || document.body}
          getCurrentAnchor={getCurrentAnchor}
          onChange={onChange}
        />
        <Flex
          ref={containerRef}
          vertical
          className={styles.formContainer}
          gap="middle"
        >
          <Form
            id="bookInfoDetailForm"
            autoFocusField={false}
            enableUnsavedWarning={!isViewMode}
            form={form}
            labelWidth={84}
            onFinish={onFinish}
            validateTrigger={['onBlur']}
            loading={loading}
            initialValues={bookInfo}
            onValuesChange={handleValuesChange}
          >
            <Flex vertical className={styles.form} gap="small">
              <KeyInfo type={type} handleIsbnRepeat={handleIsbnRepeat} />
              <OtherInfo
                form={form}
                type={type}
                dataSource={dataSource}
                selectedRowKeys={selectedRowKeys}
                onVolumeTableChange={onVolumeTableChange}
                onAddVolume={onAddVolume}
                onDeleteVolume={onDeleteVolume}
                onSelectedRowKeys={onSelectedRowKeys}
              />
              <PhotoInfo form={form} type={type} />
            </Flex>
          </Form>
        </Flex>
      </Flex>
      <Flex justify="end" gap="small" className={styles.bottomContainer}>
        <Button onClick={onCancel}>取消</Button>
        <Condition visible={!isViewMode}>
          <Button type="primary" onClick={onClickSubmit}>
            提交审核
          </Button>
        </Condition>
      </Flex>
      <Modal
        type="edit"
        title="提示"
        open={isbnRepeatModalOpen}
        onCancel={onModalClose}
        footer={() => {
          return (
            <Button type="primary" onClick={onModalClose}>
              确认
            </Button>
          );
        }}
      >
        <Flex vertical gap={8}>
          <Flex>
            <Typography.Text>
              填写的ISBN跟图书标品库重复，请重新填写
            </Typography.Text>
          </Flex>
          <Flex>
            <Typography.Text>通过ISBN检测到的重复资料如下</Typography.Text>
          </Flex>
          <Table
            id="1731295783913"
            dataSource={isbnRepeatData}
            pagination={false}
            columns={[
              {
                title: 'ISBN',
                dataIndex: 'isbn',
                key: 'isbn',
              },
              {
                title: '图书名称',
                dataIndex: 'bookName',
                key: 'bookName',
                width: '100%',
              },
              {
                title: '操作',
                dataIndex: 'action',
                key: 'action',
                render: (_, record: CommonRecord) => (
                  <Typography.Link
                    onClick={() => {
                      openTab(routerMap.bookInfoView.route, {
                        search: { id: record.id },
                      });
                    }}
                  >
                    查看详情
                  </Typography.Link>
                ),
              },
            ]}
          />
        </Flex>
      </Modal>
    </Flex>
  );
};

const useStyles = createStyles(({ token, css }) => ({
  rootContainer: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  container: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  formContainer: css`
    overflow: auto;
    width: 100%;
    padding-right: ${token.paddingXS}px;
  `,
  form: css`
    padding-bottom: ${token.paddingLG}px;
  `,
  bottomContainer: css`
    padding: ${token.paddingSM}px;
    background-color: ${token.colorWhite};
    border-top: 1px solid ${token.colorBorder};
    .ant-btn {
      font-size: ${token.fontSizeLG}px;
    }
  `,
}));
