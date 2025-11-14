import React from 'react';
import { Row, Col, Typography } from 'antd';
import OrderTrendsChart from '../components/Dashboard/OrderTrendsChart';
import TopProductsChart from '../components/Dashboard/TopProductsChart';

const { Title } = Typography;

const AnalyticsPage: React.FC = () => {
  return (
    <div>
      <Title level={4}>Analytics</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <OrderTrendsChart />
        </Col>
        <Col xs={24} lg={10}>
          <TopProductsChart />
        </Col>
      </Row>
    </div>
  );
};

export default AnalyticsPage;
