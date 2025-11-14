import React from 'react';
import { Card, Typography } from 'antd';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import { topProductsData } from '../../data/mockdata';
import styles from './TopProductsChart.module.scss';

const { Title } = Typography;

const TopProductsChart: React.FC = () => {
  return (
    <Card title={<Title level={5}>Top Products</Title>} className={styles.chartCard}>
      <div style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={topProductsData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={5}
              dataKey="value"
            >
              {topProductsData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Legend 
                align="right" 
                verticalAlign="middle" 
                layout="vertical"
                iconType="square"
                wrapperStyle={{ right: 0 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default TopProductsChart;

