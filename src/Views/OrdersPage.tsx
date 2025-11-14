import React, { useMemo, useState } from 'react';
import { Card, Table, Tag, Input, Select, Space, Button, Typography, Modal, Descriptions, List } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { recentOrders } from '../data/mockdata';

const { Title } = Typography;

type OrderFlowStatus = 'Accepted' | 'Packed' | 'Ready' | 'Out for Delivery' | 'Delivered' | 'Denied' | 'Awaiting';
type OrderType = 'Immediate' | 'Monthly Subscription';

interface OrderItem { name: string; quantity: number; price: number }
interface Order {
  id: string;
  customer: string;
  whatsappNo: string;
  items: OrderItem[];
  type: OrderType;
  accepted: boolean;
  status: OrderFlowStatus;
  time: string;
}

const OrdersPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'All' | OrderFlowStatus>('All');
  const [orders, setOrders] = useState<Order[]>(() =>
    recentOrders.map((o, idx) => {
      const catalog = ['Chai Latte', 'Cold Coffee', 'Veg Sandwich', 'French Fries', 'Margherita Pizza', o.order];
      const unique = Array.from(new Set(catalog));
      const items: OrderItem[] = unique
        .sort(() => 0.5 - Math.random())
        .slice(0, Math.floor(Math.random() * 4) + 2) 
        .map((name) => ({ name, quantity: Math.floor(Math.random() * 3) + 1, price: Math.floor(Math.random() * 250) + 50 }));
      return {
        id: `ORD-${Date.now()}-${idx}`,
        customer: o.customer,
        whatsappNo: o.whatsappNo,
        items,
        type: Math.random() > 0.5 ? 'Immediate' : 'Monthly Subscription',
        accepted: false,
        status: 'Awaiting',
        time: o.time,
      } as Order;
    })
  );
  const [detailOpen, setDetailOpen] = useState(false);
  const [active, setActive] = useState<Order | null>(null);

  const data = useMemo(() => {
    return orders.filter((o) => {
      const itemsText = o.items.map(i => i.name).join(' ');
      const matchesQuery = `${o.customer} ${itemsText}`.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = status === 'All' ? true : o.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [orders, query, status]);

  const columns: ColumnsType<Order> = [
    { title: 'Order ID', dataIndex: 'id', key: 'id', width: 160 },
    { title: 'Customer', dataIndex: 'customer', key: 'customer', render: (text, record) => (
      <Button type="link" onClick={() => { setActive(record); setDetailOpen(true); }}>{text}</Button>
    ) },
    { title: 'WhatsApp No', dataIndex: 'whatsappNo', key: 'whatsappNo' },
    { title: 'Items', key: 'items', render: (_, r) => r.items.map(i => `${i.name} x${i.quantity}`).join(', ') },
    { title: 'Type', dataIndex: 'type', key: 'type' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (s: OrderFlowStatus) => {
        const color = s === 'Delivered' ? 'success' : s === 'Denied' ? 'error' : s === 'Awaiting' ? 'default' : 'processing';
        return <Tag color={color}>{s}</Tag>;
      },
    },
    { title: 'Time', dataIndex: 'time', key: 'time' },
    {
      title: 'Actions', key: 'actions', render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => { setActive(record); setDetailOpen(true); }}>View</Button>
        </Space>
      )
    }
  ];

  return (
    <Card title={<Title level={4}>Orders</Title>}>
      <Space style={{ marginBottom: 16 }} wrap>
        <Input.Search
          placeholder="Search by customer or item"
          allowClear
          onChange={(e) => setQuery(e.target.value)}
          style={{ width: 280 }}
        />
        <Select
          value={status}
          onChange={(v) => setStatus(v as any)}
          options={[
            { value: 'All', label: 'All' },
            { value: 'Awaiting', label: 'Awaiting' },
            { value: 'Accepted', label: 'Accepted' },
            { value: 'Packed', label: 'Packed' },
            { value: 'Ready', label: 'Ready' },
            { value: 'Out for Delivery', label: 'Out for Delivery' },
            { value: 'Delivered', label: 'Delivered' },
            { value: 'Denied', label: 'Denied' },
          ]}
          style={{ width: 200 }}
        />
        <Button onClick={() => { setQuery(''); setStatus('All'); }}>Reset</Button>
      </Space>
      <Table<Order>
        rowKey="id"
        columns={columns}
        dataSource={data}
        pagination={{ pageSize: 8 }}
      />

      <Modal
        open={detailOpen}
        title={active ? `${active.customer} • ${active.id}` : 'Order'}
        onCancel={() => { setDetailOpen(false); setActive(null); }}
        footer={null}
        width={720}
      >
        {active && (
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Descriptions bordered size="small" column={2}
              items={[
                { key: 'id', label: 'Order ID', children: active.id },
                { key: 'type', label: 'Type', children: active.type },
                { key: 'customer', label: 'Customer', children: active.customer },
                { key: 'whatsapp', label: 'WhatsApp', children: active.whatsappNo },
                { key: 'time', label: 'Placed At', children: active.time },
                { key: 'status', label: 'Status', children: <Tag>{active.status}</Tag> },
              ]}
            />
            <div>
              <Title level={5} style={{ marginBottom: 8 }}>Items</Title>
              <List
                bordered
                dataSource={active.items}
                renderItem={(it) => (
                  <List.Item>
                    <Space>
                      <strong>{it.name}</strong>
                      <Tag>x{it.quantity}</Tag>
                    </Space>
                  </List.Item>
                )}
              />
            </div>
            {!active.accepted && active.status !== 'Denied' && (
              <Space>
                <Button type="primary" onClick={() => {
                  setOrders(os => os.map(o => o.id === active.id ? { ...o, accepted: true, status: 'Accepted' } : o));
                  setActive(a => a ? { ...a, accepted: true, status: 'Accepted' } : a);
                }}>Accept</Button>
                <Button danger onClick={() => {
                  setOrders(os => os.map(o => o.id === active.id ? { ...o, accepted: false, status: 'Denied' } : o));
                  setActive(a => a ? { ...a, accepted: false, status: 'Denied' } : a);
                }}>Deny</Button>
              </Space>
            )}
            {active.accepted && active.status !== 'Delivered' && active.status !== 'Denied' && (
              <Space>
                <Select
                  value={active.status}
                  onChange={(next) => {
                    setOrders(os => os.map(o => o.id === active.id ? { ...o, status: next as OrderFlowStatus } : o));
                    setActive(a => a ? { ...a, status: next as OrderFlowStatus } : a);
                  }}
                  style={{ width: 220 }}
                  options={[
                    { value: 'Accepted', label: 'Accepted' },
                    { value: 'Packed', label: 'Packed' },
                    { value: 'Ready', label: 'Ready' },
                    { value: 'Out for Delivery', label: 'Out for Delivery' },
                    { value: 'Delivered', label: 'Delivered' },
                  ]}
                />
                <Button type="primary" onClick={() => setDetailOpen(false)}>Update</Button>
              </Space>
            )}
          </Space>
        )}
      </Modal>
    </Card>
  );
};

export default OrdersPage;
