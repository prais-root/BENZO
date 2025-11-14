import React from 'react';
import { Card, Table, Tag, Typography } from 'antd';
import { type ColumnsType } from 'antd/es/table';
import { recentOrders } from '../../data/mockdata';
import styles from './RecentOrdersTable.module.scss';

const { Title } = Typography;

interface Order {
  customer: string;
  whatsappNo: string;
  order: string;
  quantity: number;
  status: 'Delivered' | 'Pending';
  time: string;
}

const getStatusColor = (status: Order['status']): string => {
  if (status === 'Delivered') {
    return 'success';
  }
  return 'warning';
};

const columns: ColumnsType<Order> = [
  { title: 'Customer', dataIndex: 'customer', key: 'customer' },
  { title: 'WhatsApp No', dataIndex: 'whatsappNo', key: 'whatsappNo' },
  { title: 'Order', dataIndex: 'order', key: 'order' },
  { title: 'Quantity', dataIndex: 'quantity', key: 'quantity' },
  { 
    title: 'Status', 
    dataIndex: 'status', 
    key: 'status',
    render: (status: Order['status']) => (
      <Tag color={getStatusColor(status)} key={status}>
        {status.toUpperCase()}
      </Tag>
    ),
  },
  { title: 'Time', dataIndex: 'time', key: 'time' },
];

const RecentOrdersTable: React.FC = () => {
  return (
    <Card title={<Title level={5}>Recent Orders</Title>} className={styles.tableCard}>
      <Table<Order>
        columns={columns} 
        dataSource={recentOrders as Order[]} 
        rowKey="whatsappNo" 
        pagination={false}
        className={styles.table}
      />
    </Card>
  );
};

export default RecentOrdersTable;

