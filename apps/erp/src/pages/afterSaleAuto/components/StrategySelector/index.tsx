import { useState } from 'react';
import { Button, Empty } from '@slt/base-ui';
import type { StrategySelectorProps } from './interface';
import { useStyles } from './styles';

const StrategySelector: React.FC<StrategySelectorProps> = ({
  options = [],
  value,
  defaultValue,
  onChange,
  disabled,
  placeholder = '暂无可选策略',
  onCreateStrategy,
}) => {
  const { styles } = useStyles();

  // 处理受控和非受控逻辑
  const [selectedId, setSelectedId] = useState<string | undefined>(
    defaultValue,
  );
  const finalValue = value ?? selectedId;

  const handleSelect = (id: string) => {
    if (!disabled) {
      setSelectedId(id);
      onChange?.(id);
    }
  };

  const handleCreateStrategy = (strategyId: string) => {
    onCreateStrategy?.(strategyId);
  };

  // 如果没有选项，显示占位符
  if (options.length === 0) {
    return <Empty />;
  }

  return (
    <div className={styles.container} {...(disabled && { disabled: true })}>
      {options.map((strategy) => (
        <div
          key={strategy.id}
          className={styles.card}
          onClick={() => handleSelect(strategy.id)}
          data-selected={strategy.id === finalValue}
        >
          <div className={styles.title}>{strategy.title}</div>
          <div className={styles.description}>{strategy.description}</div>
          <div className={styles.footer}>
            <Button
              type="primary"
              size="small"
              ghost
              onClick={(e) => {
                e.stopPropagation();
                handleCreateStrategy(strategy.id);
              }}
            >
              创建策略
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StrategySelector;
