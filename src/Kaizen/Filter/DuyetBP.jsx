import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  DatePicker,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
} from "antd";
import {
  CheckOutlined,
  CloseOutlined,
  EditOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { toast } from "react-toastify";

import ChitietKz from "../Crud/ChitietKz";

const ROLE_OPTIONS = [
  { value: "all", label: "Tất cả" },
  { value: "gs", label: "Giám sát" },
  { value: "tp", label: "Trưởng phòng" },
  { value: "ranks", label: "Rank S" },
];

const STATUS_COLORS = {
  "Trả lại": "red",
  "Chờ duyệt": "gold",
  Duyệt: "green",
};

const DuyetBP = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [user, setUser] = useState(null);
  const [selectedName, setSelectedName] = useState(null);
  const [mode, setMode] = useState("");
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [filters, setFilters] = useState({
    fromDate: null,
    toDate: null,
    boPhan: "",
    maNv: "",
    rank: "",
    role: "all",
  });

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) {
      setUser(JSON.parse(stored));
    }

    const now = dayjs();
    setFilters((previous) => ({
      ...previous,
      fromDate: now.startOf("month"),
      toDate: now,
    }));
  }, []);

  const fetchData = async () => {
    const { fromDate, toDate } = filters;

    if (!user?.phong_ban || !fromDate || !toDate) {
      return;
    }

    const phongBan = user.phong_ban
      ?.replace(/^Phòng\s*/i, "")
      ?.toUpperCase()
      ?.trim();

    const boPhan = user.bo_phan?.toLowerCase().trim();

    let queryFilters = [
      ["ngay", ">=", fromDate.format("YYYY-MM-DD")],
      ["ngay", "<=", toDate.format("YYYY-MM-DD")],
      ["tp_duyet", "in", ["Chờ duyệt", "Trả lại"]],
    ];

    // 👇 chỉ can thiệp khi là SẢN XUẤT
    if (phongBan === "SẢN XUẤT") {
      if (boPhan === "khuôn" || boPhan === "kỹ thuật") {
        queryFilters.push(["phong_ban", "=", boPhan.toUpperCase()]);
      } else {
        queryFilters.push(["phong_ban", "=", phongBan]);
      }
    } else {
      queryFilters.push(["phong_ban", "=", phongBan]);
    }

    const fields = JSON.stringify([
      "name",
      "ngay",
      "chu_de",
      "total",
      "rank",
      "hieu_qua",
      "giam_nhan_su",
      "giam_chi_phi",
      "giam_time",
      "giam_dien_tich",
      "loi_ich",
      "ho_ten",
      "ma_nv",
      "phong_ban",
      "bo_phan",
      "approver",
      "tp_duyet",
      "reason",
    ]);

    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Kaizen?limit=1000&fields=${fields}&filters=${encodeURIComponent(
          JSON.stringify(queryFilters)
        )}`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();
      setData(Array.isArray(result.data) ? result.data : []);
      setSelectedRowKeys([]);
    } catch (error) {
      toast.error("Lỗi tải dữ liệu duyệt bộ phận");
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, filters.fromDate, filters.toDate]);

  const getFrappeDateTime = () => {
    const now = new Date();
    const pad = (value) => value.toString().padStart(2, "0");

    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(
      now.getSeconds()
    )}`;
  };

  const updateFilter = (field, value) => {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const canApproveRank = (rank) => {
    const chucVu = user?.chuc_danh?.toLowerCase() || "";
    const phongBan = user?.phong_ban?.toLowerCase() || "";
    const normalizedRank = (rank || "").toUpperCase();

    const allowAB = [
      "nhân viên cấp cao",
      "giám sát",
      "giám sát cấp cao",
      "trưởng phòng",
      "phó phòng",
      "trưởng phòng cấp cao",
    ];
    const allowOtherRanks = [
      "trưởng phòng",
      "phó phòng",
      "trưởng phòng cấp cao",
    ];

    if (["A", "B"].includes(normalizedRank)) {
      if (
        phongBan === "pc & logistics" &&
        chucVu.includes("nhân viên cấp cao")
      ) {
        return true;
      }

      return allowAB.some((value) => chucVu.includes(value));
    }

    return allowOtherRanks.some((value) => chucVu.includes(value));
  };

  const submitApproval = async (record, action, reason = "") => {
    if (!record) {
      return false;
    }

    if (!canApproveRank(record.rank)) {
      toast.warning("Bạn không đủ chức vụ để duyệt hạng mục này");
      return false;
    }

    const bodyData = {
      tp_duyet: action,
      approver: user?.ho_va_ten,
    };

    if (action === "Duyệt") {
      bodyData.tbp_date = getFrappeDateTime();
      bodyData[record.total > 22 ? "rs_duyet" : "kz_duyet"] = "Chờ duyệt";
    }

    if (action === "Trả lại") {
      if (!reason.trim()) {
        toast.warning("Không có lý do, hủy trả lại.");
        return false;
      }

      bodyData.reason = reason;
    }

    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Kaizen/${record.name}`,
        {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(bodyData),
        }
      );

      return response.ok;
    } catch (error) {
      toast.error(`Lỗi kết nối: ${error.message}`);
      return false;
    }
  };

  const handleBulkApprove = async () => {
    const selectedRecords = filteredData.filter((item) =>
      selectedRowKeys.includes(item.name)
    );

    if (!selectedRecords.length) {
      return;
    }

    let successCount = 0;

    for (const record of selectedRecords) {
      const isSuccess = await submitApproval(record, "Duyệt");
      if (isSuccess) {
        successCount += 1;
      }
    }

    if (successCount > 0) {
      toast.success(`Đã duyệt ${successCount} cải tiến`);
      fetchData();
    }
  };

  const handleBulkReject = () => {
    const selectedRecords = filteredData.filter((item) =>
      selectedRowKeys.includes(item.name)
    );

    if (!selectedRecords.length) {
      return;
    }

    let rejectReason = "";

    Modal.confirm({
      title: "Trả lại cải tiến",
      content: (
        <Input.TextArea
          rows={4}
          placeholder="Nhập lý do trả lại"
          onChange={(event) => {
            rejectReason = event.target.value;
          }}
        />
      ),
      okText: "Trả lại",
      okType: "danger",
      cancelText: "Hủy",
      onOk: async () => {
        if (!rejectReason.trim()) {
          toast.warning("Không có lý do, hủy trả lại.");
          throw new Error("Thiếu lý do trả lại");
        }

        let successCount = 0;

        for (const record of selectedRecords) {
          const isSuccess = await submitApproval(
            record,
            "Trả lại",
            rejectReason
          );
          if (isSuccess) {
            successCount += 1;
          }
        }

        if (successCount > 0) {
          toast.success(`Đã trả lại ${successCount} cải tiến`);
          fetchData();
        }
      },
    });
  };

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      if (filters.role === "gs" && !["A", "B"].includes(item.rank)) {
        return false;
      }

      if (filters.role === "tp" && !["C", "D", "E"].includes(item.rank)) {
        return false;
      }

      if (
        filters.role === "ranks" &&
        !["SA", "SB", "SC", "SD", "SE"].includes(item.rank)
      ) {
        return false;
      }

      if (
        filters.boPhan &&
        !item.bo_phan?.toLowerCase().includes(filters.boPhan.toLowerCase())
      ) {
        return false;
      }

      if (
        filters.maNv &&
        !item.ma_nv?.toLowerCase().includes(filters.maNv.toLowerCase())
      ) {
        return false;
      }

      if (
        filters.rank &&
        !item.rank?.toLowerCase().includes(filters.rank.toLowerCase())
      ) {
        return false;
      }

      return true;
    });
  }, [data, filters]);

  const columns = [
    {
      title: "STT",
      width: 30,
      render: (_, __, index) => index + 1,
      align: "center",
    },
    {
      title: "Ngày",
      dataIndex: "ngay",
      width: 85,
      align: "center",
    },
    {
      title: "Mã NV",
      dataIndex: "ma_nv",
      width: 70,
      align: "center",
    },
    {
      title: "Họ tên",
      dataIndex: "ho_ten",
      className: "whitespace-normal break-words",
      align: "center",
    },
    {
      title: "Bộ phận",
      dataIndex: "bo_phan",
      className: "whitespace-normal break-words",
      align: "center",
    },
    {
      title: "Chủ đề",
      dataIndex: "chu_de",
      className: "whitespace-normal break-words",
      align: "center",
    },
    {
      title: "Total",
      dataIndex: "total",
      width: 80,
      align: "center",
    },
    {
      title: "Rank",
      dataIndex: "rank",
      width: 80,
      align: "center",
    },
    {
      title: "Phân loại",
      dataIndex: "hieu_qua",
      className: "whitespace-normal break-words",
      align: "center",
    },
    {
      title: "Lý do trả lại",
      dataIndex: "reason",
      render: (v) => v || "-",
      className: "whitespace-normal break-words",
      align: "center",
    },
    {
      title: "Trạng thái",
      dataIndex: "tp_duyet",
      width: 120,
      align: "center",
      render: (value) => (
        <Tag color={STATUS_COLORS[value] || "default"}>{value}</Tag>
      ),
    },
    {
      title: "Hành động",
      key: "actions",
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Xem">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => {
                setSelectedName(record.name);
                setMode("view");
              }}
            />
          </Tooltip>

          <Tooltip title="Sửa">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => {
                navigate(`/edit-kaizen/${record.name}`);
              }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Space
        style={{
          marginBottom: 16,
          width: "100%",
          justifyContent: "space-between",
        }}
        wrap
      >
        <Space wrap>
          <Space>
            <span>Từ ngày:</span>
            <DatePicker
              value={filters.fromDate}
              onChange={(value) => updateFilter("fromDate", value)}
              format="DD/MM/YYYY"
            />
          </Space>

          <Space>
            <span>Đến ngày:</span>
            <DatePicker
              value={filters.toDate}
              onChange={(value) => updateFilter("toDate", value)}
              format="DD/MM/YYYY"
            />
          </Space>

          <Input
            placeholder="Lọc bộ phận"
            value={filters.boPhan}
            onChange={(event) => updateFilter("boPhan", event.target.value)}
            style={{ width: 160 }}
          />

          <Input
            placeholder="Lọc mã NV"
            value={filters.maNv}
            onChange={(event) => updateFilter("maNv", event.target.value)}
            style={{ width: 130 }}
          />
          <Input
            placeholder="Lọc rank"
            value={filters.rank}
            onChange={(event) => updateFilter("rank", event.target.value)}
            style={{ width: 110 }}
          />

          <Select
            value={filters.role}
            options={ROLE_OPTIONS}
            onChange={(value) => updateFilter("role", value)}
            style={{ width: 150 }}
          />
        </Space>

        <Space wrap>
          <Button
            type="primary"
            icon={<CheckOutlined />}
            disabled={!selectedRowKeys.length}
            onClick={handleBulkApprove}
          >
            Duyệt
          </Button>

          <Button
            danger
            icon={<CloseOutlined />}
            disabled={!selectedRowKeys.length}
            onClick={handleBulkReject}
          >
            Trả lại
          </Button>

          <span className="font-medium text-slate-600">
            Tổng: {filteredData.length}
          </span>
        </Space>
      </Space>

      <Table
        rowKey="name"
        columns={columns}
        dataSource={filteredData}
        bordered
        size="small"
        pagination={false}
        scroll={{ x: 1500, y: 520 }}
        rowClassName={(record) =>
          record.tp_duyet === "Trả lại" ? "bg-red-500" : ""
        }
        rowSelection={{
          columnWidth: "2%",
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
      />

      {selectedName && mode === "view" && (
        <ChitietKz
          name={selectedName}
          onClose={() => {
            setSelectedName(null);
            setMode("");
          }}
        />
      )}
    </div>
  );
};

export default DuyetBP;
