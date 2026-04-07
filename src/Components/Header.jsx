import React from "react";
import { Avatar, Button, Typography } from "antd";
import { ArrowLeftOutlined, LogoutOutlined } from "@ant-design/icons";
import { logout } from "../Utils/auth";

const Header = ({ title = "Tiêu đề", userName = "", onGoBack = null }) => {
  const isDev = import.meta.env.DEV;
  const MENU_URL = "https://apps.htmp.vn/system-2";

  const getStoredUserName = () => {
    try {
      const employeeRaw = localStorage.getItem("employee");
      if (employeeRaw) {
        const employee = JSON.parse(employeeRaw);
        if (employee?.ho_va_ten) {
          return employee.ho_va_ten;
        }
      }
    } catch (error) {
      // fallback xuống các nguồn khác nếu JSON employee lỗi
    }

    return localStorage.getItem("ho_va_ten") || userName || "";
  };

  const resolvedUserName = getStoredUserName();

  // Hàm lấy ký tự đầu tiên của từ cuối cùng
  const getInitial = (name) => {
    if (!name) return "?";
    const parts = name.trim().split(/\s+/);
    const lastName = parts[parts.length - 1];
    return lastName.charAt(0).toUpperCase();
  };

  // Hàm generate màu ngẫu nhiên nhưng consistent dựa trên tên
  const getAvatarColor = (name) => {
    const colors = [
      "bg-red-500",
      "bg-blue-500",
      "bg-green-500",
      "bg-yellow-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-indigo-500",
      "bg-cyan-500",
      "bg-orange-500",
      "bg-teal-500",
    ];
    // Hash đơn giản dựa trên tên để generate index
    let hash = 0;
    if (name) {
      for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
      }
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const handleGoBack = () => {
    if (onGoBack) {
      onGoBack();
    } else {
      window.history.back();
    }
  };

  const handleGoToMenu = () => {
    window.location.href = MENU_URL;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white px-4 py-2 shadow-sm sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Button
            type="text"
            shape="circle"
            icon={<ArrowLeftOutlined />}
            onClick={handleGoBack}
            title="Quay lại"
            className="shrink-0"
          />
          <Typography.Title
            level={5}
            style={{ margin: 0 }}
            className="!mb-0 !text-base sm:!text-lg truncate"
          >
            {title}
          </Typography.Title>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end sm:gap-3">
          {resolvedUserName && (
            <div className="flex min-w-0 items-center gap-2 rounded-full bg-slate-50 px-2 py-1">
              <Avatar
                style={{ backgroundColor: "blue" }}
                className={`${getAvatarColor(resolvedUserName)} text-white`}
                size={28}
              >
                {getInitial(resolvedUserName)}
              </Avatar>
              <Typography.Text
                strong
                className="max-w-[120px] truncate sm:max-w-[180px]"
              >
                {resolvedUserName}
              </Typography.Text>
            </div>
          )}

          <Button type="default" size="middle" onClick={handleGoToMenu}>
            Menu
          </Button>

          {isDev && (
            <Button
              type="default"
              onClick={() => logout()}
              icon={<LogoutOutlined />}
              danger
              size="middle"
              className="shrink-0"
            >
              Dev
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
