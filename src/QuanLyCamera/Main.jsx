import React, { useState, useEffect, useMemo } from "react";
import {
  Alert,
  Button,
  Card,
  Empty,
  Input,
  Space,
  Spin,
  Table,
  Typography,
} from "antd";
import Header from "../Components/Header";
import Footer from "../Components/Footer";

// Khai báo hằng số API Token và Endpoint
const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";
const API_URL =
  "https://apps.htmp.vn:444/api/resource/Quan%20ly%20camera?fields=%5B%22name%22,%22kenh%22,%22ten_cam%22,%22ip%22,%22dau%22,%22goc_nhin%22%5D&limit_page_length=5000";

/**
 * Helper function để trích xuất và chuyển đổi phần số từ một chuỗi
 * (ví dụ: 'DVR01', 'D1') thành số nguyên để sắp xếp.
 * @param {string | number | null | undefined} value
 * @returns {number}
 */
const extractNumber = (value) => {
  if (!value) return 0;
  const valueString = String(value);
  // Tìm kiếm chuỗi số đầu tiên trong giá trị
  const match = valueString.match(/(\d+)/);
  // Trả về số nguyên, hoặc 0 nếu không tìm thấy (đảm bảo các giá trị không chuẩn được xử lý)
  return match ? parseInt(match[1], 10) : 0;
};

const { Text } = Typography;

const App = () => {
  const [cameraData, setCameraData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- STATE VÀ HÀM CHO CHỨC NĂNG LỌC ---
  const [filters, setFilters] = useState({
    kenh: "",
    ten_cam: "",
    ip: "",
    dau: "",
    goc_nhin: "",
  });

  const handleFilterChange = (column, value) => {
    setFilters((prev) => ({ ...prev, [column]: value }));
  };

  const handleClearAllFilters = () => {
    setFilters({
      kenh: "",
      ten_cam: "",
      ip: "",
      dau: "",
      goc_nhin: "",
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `token ${API_TOKEN}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `Lỗi HTTP: ${response.status} - ${errorText.substring(0, 100)}...`
          );
        }

        const result = await response.json();

        if (result.data && Array.isArray(result.data)) {
          setCameraData(result.data);
        } else if (Array.isArray(result)) {
          setCameraData(result);
        } else {
          setCameraData([]);
          setError("Cấu trúc dữ liệu không hợp lệ. Vui lòng kiểm tra lại API.");
        }
      } catch (e) {
        console.error("Lỗi khi tải dữ liệu:", e);
        setError(`Không thể tải dữ liệu: ${e.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // --- LOGIC LỌC VÀ SẮP XẾP DỮ LIỆU BẰNG useMemo ---
  const sortedAndFilteredData = useMemo(() => {
    // 1. Áp dụng Lọc
    const filtered = cameraData.filter((item) => {
      return Object.keys(filters).every((key) => {
        if (!filters[key]) return true;
        const itemValue = item[key] ? item[key].toString().toLowerCase() : "";
        const filterValue = filters[key].toLowerCase();
        return itemValue.includes(filterValue);
      });
    });

    // 2. Áp dụng Sắp xếp phức hợp
    return filtered.sort((a, b) => {
      const dauA = extractNumber(a.dau);
      const dauB = extractNumber(b.dau);

      if (dauA !== dauB) {
        return dauA - dauB;
      }

      const kenhA = extractNumber(a.kenh);
      const kenhB = extractNumber(b.kenh);

      return kenhA - kenhB;
    });
  }, [cameraData, filters]);

  const filteredCount = sortedAndFilteredData.length;
  const isFiltering = Object.values(filters).some((val) => val !== "");

  const columns = useMemo(
    () => [
      {
        title: "STT",
        key: "stt",
        width: 80,
        render: (_, __, index) => index + 1,
      },
      {
        title: (
          <Space direction="vertical" size={6} style={{ width: "100%" }}>
            <Text strong>Tên Camera</Text>
            <Input
              allowClear
              size="small"
              placeholder="Lọc..."
              value={filters.ten_cam}
              onChange={(e) => handleFilterChange("ten_cam", e.target.value)}
            />
          </Space>
        ),
        dataIndex: "ten_cam",
        key: "ten_cam",
        width: 260,
        render: (value) => value || "-",
      },
      {
        title: (
          <Space direction="vertical" size={6} style={{ width: "100%" }}>
            <Text strong>Thuộc Đầu Ghi</Text>
            <Input
              allowClear
              size="small"
              placeholder="Lọc..."
              value={filters.dau}
              onChange={(e) => handleFilterChange("dau", e.target.value)}
            />
          </Space>
        ),
        dataIndex: "dau",
        key: "dau",
        width: 180,
        render: (value) => value || "-",
      },
      {
        title: (
          <Space direction="vertical" size={6} style={{ width: "100%" }}>
            <Text strong>Kênh Số</Text>
            <Input
              allowClear
              size="small"
              placeholder="Lọc..."
              value={filters.kenh}
              onChange={(e) => handleFilterChange("kenh", e.target.value)}
            />
          </Space>
        ),
        dataIndex: "kenh",
        key: "kenh",
        width: 160,
        render: (value) => value || "-",
      },
      {
        title: (
          <Space direction="vertical" size={6} style={{ width: "100%" }}>
            <Text strong>Địa Chỉ IP</Text>
            <Input
              allowClear
              size="small"
              placeholder="Lọc..."
              value={filters.ip}
              onChange={(e) => handleFilterChange("ip", e.target.value)}
            />
          </Space>
        ),
        dataIndex: "ip",
        key: "ip",
        width: 220,
        render: (value) => <Text code>{value || "-"}</Text>,
      },
      {
        title: (
          <Space direction="vertical" size={6} style={{ width: "100%" }}>
            <Text strong>Góc Nhìn</Text>
            <Input
              allowClear
              size="small"
              placeholder="Lọc..."
              value={filters.goc_nhin}
              onChange={(e) => handleFilterChange("goc_nhin", e.target.value)}
            />
          </Space>
        ),
        dataIndex: "goc_nhin",
        key: "goc_nhin",
        width: 360,
        render: (value) => value || "-",
      },
    ],
    [filters]
  );

  return (
    <div className="min-h-screen bg-[#f5f5f5]">
      <style>{`
            `}</style>

      {/* Header Component */}
      <Header title="Quản Lý Camera" showLogout={true} />

      {/* Main Content */}
      <main className="mx-auto px-4 py-4 sm:px-6 lg:px-8">
        {/* Loading State */}
        {loading && (
          <Card>
            <div className="flex min-h-48 items-center justify-center">
              <Spin size="large" tip="Đang tải dữ liệu..." />
            </div>
          </Card>
        )}

        {/* Error State */}
        {error && (
          <Alert
            style={{ marginBottom: 16 }}
            message="Lỗi tải dữ liệu"
            description={error}
            type="error"
            showIcon
          />
        )}

        {/* Success State - Data Table */}
        {!loading && !error && cameraData.length > 0 && (
          <Card
            title={`Hiển thị ${filteredCount} trên ${cameraData.length} camera`}
            extra={
              isFiltering ? (
                <Button size="small" onClick={handleClearAllFilters}>
                  Xóa tất cả lọc
                </Button>
              ) : null
            }
          >
            <Table
              rowKey={(record, index) => record.name || `${record.ip}-${index}`}
              columns={columns}
              dataSource={sortedAndFilteredData}
              pagination={{
                pageSize: 50,
                showSizeChanger: true,
                pageSizeOptions: [20, 50, 100, 200],
              }}
              scroll={{ x: 1200, y: 520 }}
              locale={{
                emptyText: (
                  <Empty description="Không tìm thấy dữ liệu camera phù hợp" />
                ),
              }}
            />
          </Card>
        )}

        {/* Empty State */}
        {!loading && cameraData.length === 0 && !error && (
          <Card>
            <Empty description="Chưa có dữ liệu camera. Vui lòng kiểm tra kết nối API hoặc liên hệ quản trị viên" />
          </Card>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default App;
