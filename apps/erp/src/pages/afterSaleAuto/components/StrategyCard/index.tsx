import React, { useState } from 'react';
import type { StrategySelectorProps } from './interface';
import { useStyles } from './styles';
import { Empty, Tooltip } from '@slt/base-ui';

const StrategyCard: React.FC<StrategySelectorProps> = ({
  options = [],
  value,
  defaultValue,
  onChange,
  disabled,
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

  // 如果没有选项，显示占位符
  if (options.length === 0) {
    return <Empty />;
  }

  return (
    <div className={styles.container} {...(disabled && { disabled: true })}>
      {options.map((strategy) => (
        <Tooltip
          key={`${strategy.value}`}
          title={strategy.tooltip}
          placement="top"
          overlayStyle={{ maxWidth: '350px' }}
        >
          <div
            className={styles.card}
            onClick={() => handleSelect(strategy?.value as string)}
            data-selected={strategy.value === finalValue}
          >
            <div className={styles.title}>{strategy.title}</div>
            <div className={styles.description}>{strategy.description}</div>
          </div>
        </Tooltip>
      ))}
    </div>
  );
};

export default StrategyCard;
