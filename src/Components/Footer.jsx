import React from "react";
import { Typography } from "antd";

const { Text, Link } = Typography;

const Footer = () => {
  const mainSystemUrl = import.meta.env.VITE_APP_URL || "/";

  return (
    <footer className="w-full border-t border-gray-200 bg-white py-4">
      <div className="mx-auto max-w-7xl px-4 text-center">
        <Text type="secondary">
          ©2025 HTMP Vietnam Joint Stock Company. Redirect main system{" "}
        </Text>
        <Link
          href={mainSystemUrl}
          className="font-bold underline"
          title="Go to main system"
        >
          here
        </Link>
        <Text type="secondary">.</Text>
      </div>
    </footer>
  );
};

export default Footer;
