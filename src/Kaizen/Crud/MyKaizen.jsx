import React, { useEffect, useMemo, useState } from "react";
import {
  Table,
  Input,
  DatePicker,
  Button,
  Space,
  Tag,
  Modal,
  Tooltip,
} from "antd";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import dayjs from "dayjs";

import ChitietKz from "./ChitietKz";
import { DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";

const MyKaizen = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [startDate, setStartDate] = useState(dayjs().startOf("month"));
  const [endDate, setEndDate] = useState(dayjs().endOf("month"));

  const [selectedName, setSelectedName] = useState(null);
  const [mode, setMode] = useState("");

  // ---------- INIT USER ----------
  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  // ---------- FETCH DATA ----------
  const fetchData = async () => {
    if (!user?.ma_nv) return;

    const filters = [["ma_nv", "=", user.ma_nv]];

    if (startDate && endDate) {
      filters.push([
        "ngay",
        "between",
        [startDate.format("YYYY-MM-DD"), endDate.format("YYYY-MM-DD")],
      ]);
    }

    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/Kaizen?limit=1000&fields=["name","ngay","ma_nv","chu_de","total","hieu_qua","rank","tp_duyet","reason"]&filters=${encodeURIComponent(
          JSON.stringify(filters)
        )}`,
        {
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        }
      );

      const result = await res.json();
      setData(result.data || []);
    } catch (err) {
      toast.error("Lỗi tải dữ liệu");
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, startDate, endDate]);

  // ---------- FILTER ----------
  const filteredData = useMemo(() => {
    return data.filter((item) =>
      item.chu_de?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data, searchTerm]);

  // ---------- DELETE ----------
  const handleDelete = (record) => {
    if (record.tp_duyet === "Duyệt") {
      toast.error("Bài đã duyệt, không thể xoá.");
      return;
    }

    Modal.confirm({
      title: "Xác nhận xoá",
      content: "Bạn có chắc muốn xoá Kaizen này?",
      okText: "Xoá",
      okType: "danger",
      onOk: async () => {
        try {
          const res = await fetch(
            `https://apps.htmp.vn:444/api/resource/Kaizen/${record.name}`,
            {
              method: "DELETE",
              headers: {
                Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
              },
            }
          );

          if (res.ok) {
            toast.success("Đã xoá thành công");
            fetchData();
          } else {
            toast.error("Xoá thất bại");
          }
        } catch (err) {
          toast.error("Lỗi kết nối");
        }
      },
    });
  };

  // ---------- TABLE COLUMNS ----------
  const columns = [
    {
      title: "STT",
      render: (_, __, index) => index + 1,
      width: "5%",
      align: "center",
    },
    {
      title: "Ngày",
      dataIndex: "ngay",
      align: "center",
      width: "10%",
      sorter: (a, b) => a.ngay.localeCompare(b.ngay),
    },
    {
      title: "Chủ đề",
      dataIndex: "chu_de",
      width: "18%",
    },
    {
      title: "Tổng điểm",
      dataIndex: "total",
      width: "5%",
      align: "center",
      sorter: (a, b) => a.total - b.total,
    },
    {
      title: "Rank",
      dataIndex: "rank",
      width: "5%",
      align: "center",
    },
    {
      title: "Phân loại",
      dataIndex: "hieu_qua",
      width: "10%",
      align: "center",
    },
    {
      title: "Lý do",
      dataIndex: "reason",
      width: "20%",
    },
    {
      title: "Trạng thái",
      dataIndex: "tp_duyet",
      width: "10%",
      align: "center",
      render: (status) => {
        let color = "green";
        if (status === "Trả lại") color = "red";
        if (status === "Chờ duyệt") color = "gold";
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: "Hành động",
      width: "12%",
      align: "center",
      render: (_, record) => (
        <Space>
          <Tooltip title="Xem">
            <Button
              icon={<EyeOutlined />}
              onClick={() => {
                setSelectedName(record.name);
                setMode("view");
              }}
            />
          </Tooltip>

          <Tooltip title="Sửa">
            <Button
              icon={<EditOutlined />}
              onClick={() => navigate(`/edit-kaizen/${record.name}`)}
            />
          </Tooltip>

          <Tooltip title="Xoá">
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div>
      {/* HEADER */}
      <Space
        style={{
          marginBottom: 16,
          width: "100%",
          justifyContent: "space-between",
        }}
        wrap
      >
        <Button type="primary" onClick={() => navigate("/add-kaizen")}>
          + Tạo Kaizen
        </Button>

        <Space>
          <Input
            placeholder="Tìm chủ đề..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            allowClear
            style={{ width: 200 }}
          />

          <Space>
            <span>Từ ngày:</span>
            <DatePicker
              placeholder="Chọn ngày bắt đầu"
              value={startDate}
              onChange={(val) => setStartDate(val)}
            />
          </Space>
          <Space>
            <span>Đến ngày:</span>
            <DatePicker
              placeholder="Chọn ngày kết thúc"
              value={endDate}
              onChange={(val) => setEndDate(val)}
            />
          </Space>
        </Space>
      </Space>

      {/* TABLE */}
      <Table
        className="compact-antd-table"
        columns={columns}
        dataSource={filteredData}
        rowKey="name"
        bordered
        pagination={false}
        scroll={{ x: "max-content", y: 520 }}
      />

      {/* MODAL */}
      {selectedName && mode === "view" && (
        <ChitietKz name={selectedName} onClose={() => setSelectedName(null)} />
      )}
    </div>
  );
};

export default MyKaizen;
