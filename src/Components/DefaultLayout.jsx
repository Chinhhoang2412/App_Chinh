import React from "react";
import { Layout } from "antd";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";

const { Content } = Layout;

const DefaultLayout = ({
  title = "Tiêu đề",
  userName = "",
  onGoBack = null,
  showHeader = true,
  showFooter = false,
  className = "",
  contentClassName = "",
  children,
}) => {
  return (
    <Layout className={`min-h-screen bg-[#f5f5f5] ${className}`.trim()}>
      {showHeader && (
        <Header title={title} userName={userName} onGoBack={onGoBack} />
      )}
      <Content
        className={`mx-auto w-full flex-1 px-2 py-2 sm:px-2 lg:px-2 ${contentClassName}`.trim()}
      >
        {children}
      </Content>
      {showFooter && <Footer />}
    </Layout>
  );
};

export default DefaultLayout;
