import React from 'react';
import { Layout, Menu, Typography } from 'antd';
import { HomeOutlined, ShoppingCartOutlined, AppstoreOutlined, BarChartOutlined, UserOutlined, LogoutOutlined } from '@ant-design/icons';
import styles from './Sidebar.module.scss';
import { useLocation, useNavigate } from 'react-router-dom';

const { Sider } = Layout;
const { Text } = Typography;

const Sidebar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();


  const handleMenuClick = (info: any) => {
    navigate(info.key);
  };

  return (
    <Sider className={styles.sidebar} width={200}>
      <div className={styles.logo}>
        <Text strong>Dashboard</Text>
      </div>
      <Menu 
        theme="light" 
        mode="inline" 
        selectedKeys={[location.pathname]}
        onClick={handleMenuClick}
        className={styles.menu}
      >
        <Menu.Item key="/dashboard" icon={<HomeOutlined />}>
          Home
        </Menu.Item>
        <Menu.Item key="/orders" icon={<ShoppingCartOutlined />}>
          Orders
        </Menu.Item>
        <Menu.Item key="/products" icon={<AppstoreOutlined />}>
          Products
        </Menu.Item>
        <Menu.Item key="/analytics" icon={<BarChartOutlined />}>
          Analytics
        </Menu.Item>
        <Menu.Item key="/profile" icon={<UserOutlined />}>
          Profile
        </Menu.Item>
        <Menu.Item key="/logout" icon={<LogoutOutlined />}>
          Logout
        </Menu.Item>
      </Menu>
    </Sider>
  );
};

export default Sidebar;