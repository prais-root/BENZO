import React from 'react';
import { Row, Col } from 'antd';
import StatsCard from '../components/Dashboard/StatsCard/StatCard';
import OrderTrendsChart from '../components/Dashboard/OrderTrendsChart';
import TopProductsChart from '../components/Dashboard/TopProductsChart';
import RecentOrdersTable from '../components/Dashboard/RecentOrdersTable';
import { statsData } from '../data/mockdata';


const DashboardPage: React.FC = () => {
  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {statsData.map((data, index) => (
          <Col span={6} key={index}>
            <StatsCard
              title={data.title}
              value={data.value}
              unit={data.unit}
              icon={data.icon}
              percentage={data.percentage}
            />
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <OrderTrendsChart />
        </Col>
        <Col span={12}>
          <TopProductsChart />
        </Col>
      </Row>

      <Row>
        <Col span={24}>
          <RecentOrdersTable />
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;