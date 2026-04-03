import React, { useEffect, useState } from "react";
import {
  faBolt,
  faBoxesPacking,
  faCalendarCheck,
  faChartBar,
  faDesktop,
  faExclamationCircle,
  faFireExtinguisher,
  faGlobe,
  faLightbulb,
  faPhone,
  faStar,
  faTruck,
  faWarehouse,
  faBookOpen,
  faFilePen,
  faVideo,
  faFlask,
  faTriangleExclamation,
  faClipboardCheck,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Card, Typography } from "antd";
import { Link, useNavigate } from "react-router-dom";
import Header from "../Components/Header.jsx";

const Menu = () => {
  const [user, setUser] = useState(null);
  const [hasCamPermission, setHasCamPermission] = useState(false);
  const navigate = useNavigate();

  const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";
  const API_URL =
    'https://apps.htmp.vn:444/api/resource/Danh%20sac%20nhan%20vien%20duoc%20xem%20cam?fields=["ma_nv"]';

  // ---- Lấy user từ localStorage ----
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("employee"));
    if (storedUser) {
      setUser(storedUser);
    } else {
      navigate("/login");
    }
  }, [navigate]);

  // ---- Kiểm tra quyền Quản lý cam ----
  useEffect(() => {
    const checkCamPermission = async () => {
      if (!user?.ma_nv) return;

      try {
        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `token ${API_TOKEN}`,
          },
        });

        if (!response.ok) {
          console.error("Lỗi khi gọi API:", response.status);
          return;
        }

        const data = await response.json();
        const allEmployees = data.data || [];

        // So sánh không phân biệt hoa thường
        const found = allEmployees.some(
          (item) => item.ma_nv?.toLowerCase() === user.ma_nv?.toLowerCase()
        );

        setHasCamPermission(found);
        console.log("Kiểm tra quyền Quản lý cam:", {
          user: user.ma_nv,
          found,
        });
      } catch (error) {
        console.error("Lỗi khi kiểm tra quyền Quản lý cam:", error);
      }
    };

    checkCamPermission();
  }, [user]);

  // ---- Hàm role ----
  const hasCoDien = () => user?.phong_ban === "CƠ ĐIỆN";
  const hasIT = () => user?.phong_ban === "IT";
  const hasSystemManager = () =>
    user?.roles && user.roles.includes("System Manager");

  const hasKehoach = () =>
    user?.roles && user.roles.includes("Ke hoach chay may duc");
  const hasQLMahang = () => user?.roles && user.roles.includes("QL Ma hang");

  const menuItems = [
    {
      key: "calling-system",
      title: "Calling System",
      icon: faPhone,
      to: "/chon-may-duc",
      tone: "rose",
    },
    {
      key: "shipping",
      title: "Quản lý Shipping",
      icon: faTruck,
      to: "/ql-shipping",
      tone: "amber",
    },
    {
      key: "khsx",
      title: "Kế hoạch chạy máy đúc",
      icon: faCalendarCheck,
      to: "/view-khsx",
      tone: "violet",
    },
    {
      key: "vat-tu",
      title: "Quản lý vật tư",
      icon: faWarehouse,
      to: "/select",
      tone: "orange",
    },
    {
      key: "ban-tem-vt",
      title: "Bắn tem vật tư",
      icon: faWarehouse,
      to: "/ban-tem-vt",
      tone: "cyan",
    },
    {
      key: "co-dien",
      title: "Sửa chữa thiết bị (CĐ)",
      icon: faBolt,
      to: "/co-dien",
      tone: "yellow",
      enabled: hasCoDien() || hasSystemManager(),
    },
    {
      key: "it",
      title: "Quản lý công việc (IT)",
      icon: faDesktop,
      to: "/it",
      tone: "sky",
      enabled: hasIT() || hasSystemManager(),
    },
    {
      key: "camera",
      title: "Quản lý Camera",
      icon: faVideo,
      to: "/quan-ly-cam",
      tone: "indigo",
      enabled: hasCamPermission,
    },
    {
      key: "tong-hieu-suat",
      title: "Tổng hiệu suất",
      icon: faChartBar,
      to: "/tong-hieu-suat",
      tone: "emerald",
    },
    {
      key: "pccc",
      title: "PCCC",
      icon: faFireExtinguisher,
      to: "/pccc",
      tone: "red",
    },
    {
      key: "kaizen",
      title: "Kaizen System",
      icon: faLightbulb,
      to: "/kaizen",
      tone: "lime",
    },
    {
      key: "xe",
      title: "Quản lý xe vào ra",
      icon: faTruck,
      to: "/dk-xe",
      tone: "teal",
    },
    {
      key: "ton-kh",
      title: "Quản lý tồn khách hàng",
      icon: faBoxesPacking,
      to: "/ton-kh",
      tone: "orange",
    },
    {
      key: "dao-tao",
      title: "Quản lý đào tạo",
      icon: faBookOpen,
      to: "/quan-ly-dao-tao",
      tone: "blue",
    },
    {
      key: "baocaosx",
      title: "Báo cáo sản xuất",
      icon: faFilePen,
      to: "/baocaosx",
      tone: "fuchsia",
    },
    {
      key: "don-xin-nghi",
      title: "Đơn xin nghỉ",
      icon: faFilePen,
      to: "/don-xin-nghi",
      tone: "purple",
    },
    {
      key: "ma-hang",
      title: "Quản lý Mã hàng",
      icon: faGlobe,
      href: "https://apps.htmp.vn:444/app/ql---ma-hang",
      tone: "slate",
      enabled: hasKehoach() || hasSystemManager() || hasQLMahang(),
      external: true,
    },
    {
      key: "5s",
      title: "Chấm điểm 5S",
      icon: faStar,
      to: "/ql-5s",
      tone: "pink",
    },
    {
      key: "phat-the",
      title: "Phạt thẻ 5S",
      icon: faExclamationCircle,
      to: "/phat-the",
      tone: "red",
    },
    {
      key: "tay-nong",
      title: "Tẩy nòng",
      icon: faFlask,
      to: "/tay-nong",
      tone: "amber",
    },
    {
      key: "xuat-tp",
      title: "Kế toán",
      icon: faFlask,
      to: "/xuat-tp",
      tone: "cyan",
    },
    {
      key: "dung-may",
      title: "Quản lý dừng máy",
      icon: faTriangleExclamation,
      to: "/ql-dung-may",
      tone: "orange",
    },
    {
      key: "10-phut",
      title: "Quản lý 5S",
      icon: faClipboardCheck,
      to: "/ql-10-phut",
      tone: "blue",
    },
  ];

  const toneClasses = {
    rose: {
      badge: "bg-rose-100 text-rose-600",
      border: "hover:border-rose-200",
    },
    amber: {
      badge: "bg-amber-100 text-amber-600",
      border: "hover:border-amber-200",
    },
    violet: {
      badge: "bg-violet-100 text-violet-600",
      border: "hover:border-violet-200",
    },
    orange: {
      badge: "bg-orange-100 text-orange-600",
      border: "hover:border-orange-200",
    },
    cyan: {
      badge: "bg-cyan-100 text-cyan-600",
      border: "hover:border-cyan-200",
    },
    yellow: {
      badge: "bg-yellow-100 text-yellow-600",
      border: "hover:border-yellow-200",
    },
    sky: {
      badge: "bg-sky-100 text-sky-600",
      border: "hover:border-sky-200",
    },
    indigo: {
      badge: "bg-indigo-100 text-indigo-600",
      border: "hover:border-indigo-200",
    },
    emerald: {
      badge: "bg-emerald-100 text-emerald-600",
      border: "hover:border-emerald-200",
    },
    red: {
      badge: "bg-red-100 text-red-600",
      border: "hover:border-red-200",
    },
    lime: {
      badge: "bg-lime-100 text-lime-600",
      border: "hover:border-lime-200",
    },
    teal: {
      badge: "bg-teal-100 text-teal-600",
      border: "hover:border-teal-200",
    },
    blue: {
      badge: "bg-blue-100 text-blue-600",
      border: "hover:border-blue-200",
    },
    fuchsia: {
      badge: "bg-fuchsia-100 text-fuchsia-600",
      border: "hover:border-fuchsia-200",
    },
    purple: {
      badge: "bg-purple-100 text-purple-600",
      border: "hover:border-purple-200",
    },
    pink: {
      badge: "bg-pink-100 text-pink-600",
      border: "hover:border-pink-200",
    },
    slate: {
      badge: "bg-slate-100 text-slate-600",
      border: "hover:border-slate-300",
    },
  };

  const renderMenuCard = (item) => {
    const tone = toneClasses[item.tone] || toneClasses.blue;
    const isEnabled = item.enabled !== false;
    const cardClassName = [
      "h-full rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200",
      isEnabled
        ? `${tone.border} hover:-translate-y-0.5 hover:shadow-md`
        : "cursor-not-allowed border-slate-200 bg-slate-100 opacity-70",
    ].join(" ");

    const content = (
      <Card bodyStyle={{ padding: 16 }} className={cardClassName}>
        <div className="flex items-start gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg ${tone.badge}`}
          >
            <FontAwesomeIcon icon={item.icon} />
          </div>
          <div className="min-w-0 flex-1 self-center">
            <Typography.Title
              level={5}
              className="!mb-0 !text-sm sm:!text-base"
            >
              {item.title}
            </Typography.Title>
          </div>
        </div>
      </Card>
    );

    if (!isEnabled) {
      return (
        <div key={item.key} aria-disabled="true">
          {content}
        </div>
      );
    }

    if (item.external) {
      return (
        <a
          key={item.key}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="block h-full"
        >
          {content}
        </a>
      );
    }

    return (
      <Link key={item.key} to={item.to} className="block h-full">
        {content}
      </Link>
    );
  };

  if (!user) return null;
  // ---- Render ----
  return (
    <div className="min-h-screen bg-[#f5f5f5] flex flex-col">
      {/* HEADER */}
      <Header title="Danh sách chức năng" />

      {/* MENU GRID */}
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 lg:px-8">
        <div className="mb-5 rounded-3xl bg-white px-4 py-4 shadow-sm sm:px-6">
          <Typography.Title level={4} className="!mb-1 !text-lg sm:!text-2xl">
            Danh sách chức năng
          </Typography.Title>
          <Typography.Text className="!text-sm !text-slate-500">
            Chọn nhanh chức năng bạn cần sử dụng. Giao diện đã được tối ưu cho
            cả điện thoại và màn hình lớn.
          </Typography.Text>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {menuItems.map(renderMenuCard)}
        </div>
      </div>
    </div>
  );
};

export default Menu;
