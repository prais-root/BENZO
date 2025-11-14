import React, { useMemo, useState } from 'react';
import { Card, Table, Input, Space, Button, Modal, Form, InputNumber, Tag, Select, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { productsData as initialProducts } from '../data/mockdata';

const { Title } = Typography;

type ProductStatus = 'Active' | 'Inactive';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  status: ProductStatus;
}

type ProductForm = Omit<Product, 'id'>;

const ProductsPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>(initialProducts as Product[]);

  const filtered = useMemo(() => {
    return products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
  }, [products, query]);

  const columns: ColumnsType<Product> = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Price', dataIndex: 'price', key: 'price', render: (v: number) => `₹${v.toFixed(2)}` },
    { title: 'Stock', dataIndex: 'stock', key: 'stock' },
    { title: 'Status', dataIndex: 'status', key: 'status', render: (s: ProductStatus) => <Tag color={s === 'Active' ? 'success' : 'default'}>{s}</Tag> },
    {
      title: 'Actions', key: 'actions', render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => { setEditing(record); setOpen(true); }}>Edit</Button>
        </Space>
      )
    }
  ];

  const [form] = Form.useForm<ProductForm>();

  const onAdd = () => {
    setEditing(null);
    form.resetFields();
    setOpen(true);
  };

  const onSubmit = async () => {
    const values = await form.validateFields();
    if (editing) {
      setProducts(ps => ps.map(p => p.id === editing.id ? { ...editing, ...(values as ProductForm) } : p));
    } else {
      const id = Math.random().toString(36).slice(2, 9);
      setProducts(ps => [{ id, ...(values as ProductForm) }, ...ps]);
    }
    setOpen(false);
  };

  return (
    <Card title={<Title level={4}>Products</Title>} extra={<Button type="primary" onClick={onAdd}>Add Product</Button>}>
      <Space style={{ marginBottom: 16 }}>
        <Input.Search placeholder="Search products" allowClear onChange={(e) => setQuery(e.target.value)} style={{ width: 280 }} />
      </Space>
      <Table<Product> rowKey="id" columns={columns} dataSource={filtered} pagination={{ pageSize: 8 }} />

      <Modal
        open={open}
        title={editing ? 'Edit Product' : 'Add Product'}
        onCancel={() => setOpen(false)}
        onOk={onSubmit}
        okText={editing ? 'Save' : 'Create'}
      >
        <Form<ProductForm>
          form={form}
          layout="vertical"
          initialValues={editing ? { name: editing.name, price: editing.price, stock: editing.stock, status: editing.status } : { status: 'Active' }}
        >
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="price" label="Price (₹)" rules={[{ required: true, type: 'number', min: 0 }]}>
            <InputNumber style={{ width: '100%' }} prefix="₹" />
          </Form.Item>
          <Form.Item name="stock" label="Stock" rules={[{ required: true, type: 'number', min: 0 }]}>
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select options={[{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }]} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default ProductsPage;
