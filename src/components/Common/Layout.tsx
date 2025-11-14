import React, {type  ReactNode } from 'react';
import { Layout as AntdLayout } from 'antd';
import Sidebar from './Sidebar/Sidebar';
import Header from './Header/Header';

interface LayoutProps {
  children: ReactNode;
}

const { Content } = AntdLayout;

const AppLayout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <AntdLayout style={{ minHeight: '100vh' }}>
      <Sidebar />
      <AntdLayout>
        <Header />
        <Content style={{ margin: '24px 16px 0', padding: 24, minHeight: 'calc(100vh - 64px)' }}>
          {children}
        </Content>
      </AntdLayout>
    </AntdLayout>
  );
};

export default AppLayout;