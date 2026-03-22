import {
  Divider,
  Typography,
  Tree,
  Flex,
  Progress,
  FolderOpenOutlined,
} from '@slt/base-ui';
import useMaterialManagementTree from '../useMaterialManagementTree';
import { resourceCapacityInfo } from '@slt/services';
import { useQuery } from '@slt/net-query';
import { useMemo } from 'react';
import { truncateText } from '../materialListCom/data';
import { toNumber } from '@slt/base-utils';
import { formatFileSize } from '../../globalMaterialUpload/utils';

const SiderContent = () => {
  const { selectedKeys, treeData, onSelect, onLoadData } =
    useMaterialManagementTree();
  const { data: resourceCapacityInfoData } = useQuery(resourceCapacityInfo());

  const usedCapacity = useMemo(() => {
    return resourceCapacityInfoData?.usedCapacity > 0
      ? formatFileSize(resourceCapacityInfoData?.usedCapacity)
      : 0;
  }, [resourceCapacityInfoData]);

  const totalCapacity = useMemo(() => {
    return resourceCapacityInfoData?.totalCapacity > 0
      ? formatFileSize(resourceCapacityInfoData?.totalCapacity)
      : 0;
  }, [resourceCapacityInfoData]);

  const percent = useMemo(() => {
    const used = toNumber(resourceCapacityInfoData?.usedCapacity ?? 0) ?? 0;
    const total = toNumber(resourceCapacityInfoData?.totalCapacity ?? 0) ?? 0;

    if (total <= 0) {
      return 0;
    }
    return Math.round((used / total) * 100);
  }, [resourceCapacityInfoData]);

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-white"
      style={{ overflowX: 'auto' }}
    >
      <div className="px-base py-sm">
        <Typography.Text className="text-[14px] font-[500]">
          文件目录
        </Typography.Text>
      </div>
      <Divider className="!m-0 divide-border-secondary" />
      <div
        className="overflow-y mb-[8px] mt-[8px] w-full"
        style={{
          height: 'calc(100% - 91px)',
          // overflowX: 'auto',
          minWidth: 'max-content',
        }}
      >
        <Tree
          treeData={treeData}
          loadData={onLoadData}
          treeLoading={false}
          selectedKeys={selectedKeys ? [selectedKeys] : []}
          onSelect={onSelect}
          // className="min-w-[300px]"
          titleRender={(nodeData) => {
            return (
              <Flex align="center" gap={5} className="mt-[4px]">
                <FolderOpenOutlined />{' '}
                {/* <div className="mb-[2px] min-w-[160px] overflow-hidden"> */}
                <Typography.Text>
                  {truncateText(nodeData.title?.toString() ?? '', 10)}
                </Typography.Text>
                {/* </div> */}
              </Flex>
            );
          }}
        />
      </div>
      <div className="absolute bottom-0 left-0 z-[9] mb-[5px] w-full px-[8px]">
        <Progress percent={percent} showInfo={false} status="active" />
        <Typography.Text type="secondary">
          {usedCapacity || '0'}/{totalCapacity || '0'}
        </Typography.Text>
      </div>
    </div>
  );
};

export default SiderContent;
