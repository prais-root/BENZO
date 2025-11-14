import React from 'react';
import { Card, Typography } from 'antd';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { orderTrendsData } from '../../data/mockdata';
import styles from './OrderTrendsChart.module.scss';

const { Title } = Typography;

const OrderTrendsChart: React.FC = () => {
  return (
    <Card title={<Title level={5}>Order Trends</Title>} className={styles.chartCard}>
      <div style={{ height: 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={orderTrendsData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} />
            <YAxis axisLine={false} tickLine={false} />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke="#52c41a" strokeWidth={3} dot={{ stroke: '#52c41a', strokeWidth: 2, r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default OrderTrendsChart;

