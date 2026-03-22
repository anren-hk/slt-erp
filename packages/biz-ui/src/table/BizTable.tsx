import { Tree, VerticalSplitPane } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMemo } from 'react';
import { InternalTable } from './InternalTable';
import type { BizTableProps } from './types';

/** 注意：在modal中使用BizTable， 最好将Modal的content给与固定高度 */
export const BizTable = <
  DTO extends CommonRecord,
  RequestParams extends CommonRecord,
>(
  props: BizTableProps<DTO, RequestParams>,
) => {
  const { treeProps, ...restProps } = props;

  const contentDom = useMemo(() => {
    if (treeProps) {
      return (
        <VerticalSplitPane
          config={{
            minSize: 220,
          }}
          leftContext={<Tree {...treeProps} />}
          rightContext={
            <InternalTable {...restProps} isTableFullScreen={false} />
          }
        />
      );
    } else {
      return <InternalTable {...restProps} />;
    }
  }, [restProps, treeProps]);

  return <div style={{ height: '100%', width: '100%' }}>{contentDom}</div>;
};
