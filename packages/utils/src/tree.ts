// 递归遍历treeData
type TreeNodeItem<T> = T & {
  children?: TreeNodeItem<T>[];
};

export function treeDataLoop<Node = Record<string, any>>(
  treeData: TreeNodeItem<Node>[],
  callback: (item: Node) => void,
) {
  treeData?.map((item) => {
    callback(item);
    if (item.children) {
      treeDataLoop(item.children, callback);
    }
  });
}
