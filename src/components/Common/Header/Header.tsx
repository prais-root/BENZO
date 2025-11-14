import React from 'react';
import { Layout, Input, Badge, Avatar } from 'antd';
import { SearchOutlined, BellOutlined, UserOutlined } from '@ant-design/icons';
import styles from './Header.module.scss';

const { Header: AntdHeader } = Layout;

const Header: React.FC = () => {

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('Search query:', e.target.value);
  };


  const handleNotificationClick = () => {
    console.log('Notification clicked');
  };

  const handleProfileClick = () => {
    console.log('Profile clicked');
  };

  return (
    <AntdHeader className={styles.header}>
      <Input
        placeholder="Search customer or order ID"
        prefix={<SearchOutlined />}
        className={styles.searchBar}
        onChange={handleSearchChange}
      />
      <div className={styles.icons}>
        <Badge count={5} size="small" offset={[-2, 0]}>
          <BellOutlined onClick={handleNotificationClick} className={styles.iconButton} />
        </Badge>
        <Avatar 
          size="default" 
          icon={<UserOutlined />} 
          className={styles.iconButton} 
          onClick={handleProfileClick} 
        />
      </div>
    </AntdHeader>
  );
};

export default Header;