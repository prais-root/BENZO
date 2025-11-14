import React from 'react';
import { Card, Typography, Tooltip } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined, ReloadOutlined } from '@ant-design/icons';
import styles from './StatCard.module.scss';

const { Title, Text } = Typography;

interface StatsCardProps {
  title: string;
  value: number | string;
  unit?: string;
  icon: string;
  percentage: number;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, unit, icon, percentage }) => {
  
  const getIconContent = () => {
    if (icon === 'drink') {
       
        return <div className={styles.lottiePlaceholder}>Milkshake</div>;
    }
    return <ReloadOutlined className={styles.iconPlaceholder} />; 
  };

  const isPositive = percentage > 0;
  
  return (
    <Card className={styles.statsCard}>
      <div className={styles.content}>
        <Title level={4} className={styles.value}>
          {value}
          {unit && <Text className={styles.unit}>{unit}</Text>}
        </Title>
        {
          percentage !== 0 ? (
            <Tooltip title={isPositive ? "Up" : "Down"}>
              <Text className={isPositive ? styles.positive : styles.negative}>
                {isPositive ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                {Math.abs(percentage)}%
              </Text>
            </Tooltip>
          ) : (
            <div style={{ height: 22 }}></div> 
          )
        }
      </div>
      <div className={styles.footer}>
        <Text className={styles.title}>{title}</Text>
        <div className={styles.mediaIcon}>
            {getIconContent()}
        </div>
      </div>
    </Card>
  );
};

export default StatsCard;