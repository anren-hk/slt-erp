import {
  BasicTagType,
  statementCheckTagUsed,
  statementQueryTag,
  type OmsOrderTagDTO,
} from '@slt/services';
import type { CommonRecord } from '@slt/base-utils';
import type { MutableRefObject } from 'react';
import type { BizTableRef } from '@slt/biz-ui';
import {
  Flex,
  msgError,
  msgInfo,
  Typography,
  type ModalProps,
} from '@slt/base-ui';
import { defaultEmptySelectMessage } from '@slt/utils';
import { SelectSystemsTagsModal } from '../selectSystemsTagsModal/SelectSystemsTagsModal';
import type { SelectSystemTagsParams } from '../selectSystemsTagsModal/types';
import { useMutation } from '@slt/net-query';
import { isNil } from 'lodash-es';

type SelectStatementTagsModalProps<T extends CommonRecord> = {
  /**
   * 是否展示系统标签
   * @default true
   */
  showSystemTags?: boolean;
  /** 使用场景 */
  scene?: 'select' | 'modify';
  tableRef: MutableRefObject<BizTableRef<T> | null>;
  onRemove?: (
    params: SelectSystemTagsParams,
    close: () => void,
  ) => void | Promise<void>;
  onOk: (
    params: SelectSystemTagsParams,
    close: () => void,
  ) => void | Promise<void>;
  modalProps?: Partial<ModalProps>;
  icon?: React.ReactNode;
  triggerTextClassName?: string;
};

export const SelectStatementTagsModal = <T extends CommonRecord>(
  props: SelectStatementTagsModalProps<T>,
) => {
  const {
    icon,
    scene = 'select',
    tableRef,
    modalProps,
    triggerTextClassName,
  } = props;
  const { mutate: mutateStatementCheckTagUsed } = useMutation(
    statementCheckTagUsed,
  );

  const showModal = async (callback: () => void) => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
    const { onBeforeTrigger } = modalProps || {};
    if (onBeforeTrigger) {
      const result = await onBeforeTrigger();
      if (!result) {
        return;
      }
    }

    if (selectedRows && selectedRows.length > 0) {
      callback?.();
    } else {
      msgInfo(defaultEmptySelectMessage);
    }
  };

  const handleBeforeDelete = async (item: OmsOrderTagDTO) => {
    const res = await mutateStatementCheckTagUsed({ tagName: item.tagName });
    if (res.success && !isNil(res.data)) {
      // 被使用了返回true，不能删除
      if (res.data) {
        msgError('标签已使用，不支持删除');
      }
      return !res.data;
    }
    return false;
  };

  return (
    <>
      <SelectSystemsTagsModal
        {...props}
        scene={scene}
        tagType={BasicTagType.对账标签}
        title="修改对账标签"
        onBeforeDelete={handleBeforeDelete}
        trigger={(onClick) => {
          return (
            <Flex>
              {icon}
              <Typography.Link
                onClick={() => showModal(onClick)}
                className={triggerTextClassName}
              >
                修改对账标签
              </Typography.Link>
            </Flex>
          );
        }}
        getRequest={statementQueryTag}
        modalProps={modalProps}
      />
    </>
  );
};
