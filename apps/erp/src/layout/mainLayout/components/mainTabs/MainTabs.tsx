import { useMainTabs } from './useMainTabs';
import type { MenuProps } from '@slt/base-ui';
import { Tabs, CloseOutlined, IconFont } from '@slt/base-ui';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { restrictToHorizontalAxis } from '@dnd-kit/modifiers';
import { useStyles } from './MainTabs.style';
import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

export const MainTabs = () => {
  const { styles, cx } = useStyles();
  const [menuState, setMenuState] = useState<{
    open: boolean;
    x: number;
    y: number;
    tab?: MainTab;
  }>({ open: false, x: 0, y: 0, tab: undefined });
  const menuRef = useRef<HTMLDivElement | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 10 },
    }),
  );
  const {
    activeId,
    tabs,
    isLastAndHome,
    onChange,
    onCloseTab,
    handleMenuClick,
    onTabsDragEnd,
  } = useMainTabs();

  const renderMenus = (tab: MainTab) => {
    const { isFixTab } = tab;
    const items: MenuProps['items'] = [
      {
        label: '刷新',
        key: 'refresh',
      },
      {
        label: '关闭',
        key: 'close',
      },
      {
        label: '关闭其他',
        key: 'closeOthers',
      },
      {
        label: '关闭右侧',
        key: 'closeRight',
      },
      {
        label: '关闭全部',
        key: 'closeAll',
      },
      {
        label: isFixTab ? '取消固定' : '固定当前页',
        key: 'fixTab',
      },
    ];
    return items;
  };

  const openContextMenu = (e: React.MouseEvent, tab: MainTab) => {
    //避免这里受外层重渲染影响这里闪烁直接使用纯portal上下文菜单状态
    //后续可以复用通用右键菜单
    e.preventDefault();
    e.stopPropagation();
    const items = renderMenus(tab);
    const width = 180;
    const itemHeight = 32;
    const padding = 8;
    const height = Math.max(items.length * itemHeight + padding, 120);
    let x = e.clientX;
    let y = e.clientY;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (x + width > vw) {
      x = Math.max(vw - width - 8, 8);
    }
    if (y + height > vh) {
      y = Math.max(vh - height - 8, 8);
    }

    setMenuState({ open: true, x, y, tab });
  };

  useEffect(() => {
    if (!menuState.open) {
      return;
    }

    const onMouseDown = (ev: MouseEvent) => {
      const target = ev.target as Node | null;
      if (menuRef.current && target && !menuRef.current.contains(target)) {
        setMenuState((s) => ({ ...s, open: false }));
      }
    };

    const onScroll = () => setMenuState((s) => ({ ...s, open: false }));
    window.addEventListener('mousedown', onMouseDown, true);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('mousedown', onMouseDown, true);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [menuState.open]);

  const DraggableTabNode: React.FC<{
    id: string;
    children: React.ReactNode;
    tab: MainTab;
  }> = ({ id, children, tab }) => {
    const { attributes, listeners, setNodeRef, transform, transition } =
      useSortable({ id });
    const style: React.CSSProperties = {
      transform: CSS.Translate.toString(transform),
      transition,
    };
    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        onContextMenu={(e) => openContextMenu(e, tab)}
      >
        {children}
      </div>
    );
  };

  return (
    <div className={styles.main_tabs}>
      <Tabs
        destroyInactiveTabPane
        activeKey={`${activeId}`}
        onChange={onChange}
        items={tabs.map((tab) => ({
          key: `${tab.id}`,
          label: (
            <div
              className={cx(
                styles.tabs_items,
                activeId === tab.id ? styles.tabs_items_active : '',
              )}
            >
              {tab.isFixTab ? (
                <IconFont
                  type="icon-Frame"
                  className={styles.tabs_items_icon}
                />
              ) : null}
              <span className={styles.tabs_items_hover_color}>{tab.name}</span>
              {!isLastAndHome ? (
                <span
                  className={cx(
                    styles.tabs_items_close,
                    activeId === tab.id ? styles.tabs_items_close_visible : '',
                  )}
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab);
                  }}
                >
                  <CloseOutlined />
                </span>
              ) : null}
            </div>
          ),
        }))}
        renderTabBar={(tabBarProps, DefaultTabBar) => (
          <DndContext
            onDragEnd={onTabsDragEnd}
            sensors={sensors}
            modifiers={[restrictToHorizontalAxis]}
          >
            <SortableContext
              items={
                (tabBarProps as any).panes
                  ? (tabBarProps as any).panes.map((p: any) => `${p.key}`)
                  : tabs.map((t) => `${t.id}`)
              }
              strategy={horizontalListSortingStrategy}
            >
              <DefaultTabBar {...tabBarProps}>
                {(node: React.ReactElement) => {
                  const key = `${node.key}`;
                  const tab = tabs.find((t) => `${t.id}` === key);
                  return tab ? (
                    <DraggableTabNode id={key} tab={tab}>
                      {node}
                    </DraggableTabNode>
                  ) : (
                    node
                  );
                }}
              </DefaultTabBar>
            </SortableContext>
          </DndContext>
        )}
      />
      {menuState.open && menuState.tab
        ? createPortal(
            <div
              ref={menuRef}
              style={{
                position: 'fixed',
                left: menuState.x,
                top: menuState.y,
                zIndex: 1000,
                minWidth: 180,
                background: '#fff',
                border: '1px solid #e5e7eb',
                boxShadow: '0 6px 16px rgba(0,0,0,0.08)',
                borderRadius: 6,
                padding: 4,
              }}
            >
              {renderMenus(menuState.tab).map(
                (item: { disabled?: boolean; label: string; key: string }) => {
                  const disabled = item?.disabled;
                  const label = item.label;
                  const key = item.key;
                  return (
                    <div
                      key={key}
                      role="menuitem"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (disabled) {
                          return;
                        }

                        handleMenuClick(menuState.tab!, {
                          key,
                          domEvent: e,
                        } as any);
                        setMenuState((s) => ({ ...s, open: false }));
                      }}
                      style={{
                        fontSize: 14,
                        lineHeight: '32px',
                        padding: '0 12px',
                        color: disabled ? '#9ca3af' : '#111827',
                        cursor: disabled ? 'not-allowed' : 'pointer',
                        borderRadius: 4,
                      }}
                      onMouseEnter={(e) => {
                        if (disabled) {
                          return;
                        }

                        (
                          e.currentTarget as HTMLDivElement
                        ).style.backgroundColor = '#f5f7fa';
                      }}
                      onMouseLeave={(e) => {
                        (
                          e.currentTarget as HTMLDivElement
                        ).style.backgroundColor = 'transparent';
                      }}
                    >
                      {label}
                    </div>
                  );
                },
              )}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
};
