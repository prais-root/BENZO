import React from 'react';
import { Card, Form, Input, Button, Typography, Space } from 'antd';

const { Title, Text } = Typography;

interface ProfileForm {
  name: string;
  email: string;
  phone: string;
  password?: string;
}

const ProfilePage: React.FC = () => {
  const [form] = Form.useForm<ProfileForm>();

  const onSave = async () => {
    const values = await form.validateFields();
    console.log('Saving profile (mock):', values);
  };

  return (
    <Card title={<Title level={4}>Profile</Title>}>
      <Form<ProfileForm>
        form={form}
        layout="vertical"
        initialValues={{ name: 'John Doe', email: 'john@example.com', phone: '+91 90000 00000' }}
      >
        <Form.Item name="name" label="Name" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="phone" label="Phone" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="password" label="New Password" tooltip="Leave blank to keep current password">
          <Input.Password />
        </Form.Item>
        <Space>
          <Button type="primary" onClick={onSave}>Save</Button>
          <Text type="secondary">Data is mocked locally.</Text>
        </Space>
      </Form>
    </Card>
  );
};

export default ProfilePage;
