import { Button, msgSuccess } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { SelectTagModal, type BaseTagDTO, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  BasicTagType,
  bmsMarketGoodsSpuConfigLabel,
  bmsMarketGoodsSpuRemoveLabel,
} from '@slt/services';
import { useCallback } from 'react';

type Props = {
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
};

export const SetOfficialTagModal = (props: Props) => {
  const { tableRef } = props;

  const { mutate: setOfficialTag } = useMutation(bmsMarketGoodsSpuConfigLabel);
  const { mutate: removeOfficialTag } = useMutation(
    bmsMarketGoodsSpuRemoveLabel,
  );

  const onUpdateOfficialTag = useCallback(
    async (selectedTag: BaseTagDTO[], type: 'set' | 'remove') => {
      const tagIds = selectedTag.map((tag) => tag.value);
      const selectedRowKeys =
        tableRef.current?.getSelectedRows().selectedRowKeys;

      const request = type === 'set' ? setOfficialTag : removeOfficialTag;

      const res = await request({
        idList: selectedRowKeys as string[],
        tagIdList: tagIds,
      });
      if (res.success) {
        msgSuccess(type === 'set' ? '设置成功' : '取消成功');
        tableRef.current?.reload();
      }
    },
    [setOfficialTag, removeOfficialTag, tableRef],
  );

  return (
    <SelectTagModal
      tagType={BasicTagType['官方标签']}
      isRequired={false}
      scene="batch"
      saveText="保存"
      btnText={
        <Button authId="864" className="text-text">
          设置官方标签
        </Button>
      }
      onOk={(tags, operation) => {
        const type = operation === 'set' ? 'set' : 'remove';
        onUpdateOfficialTag(tags, type || 'set');
      }}
      tableRef={tableRef}
    />
  );
};
