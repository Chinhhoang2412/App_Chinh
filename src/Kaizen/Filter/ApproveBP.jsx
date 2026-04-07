import React, { useEffect, useState } from "react";
import ChitietKz from "../Crud/ChitietKz";
import { Table, Input, DatePicker, Button, Space, Tag } from "antd";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import { EyeOutlined } from "@ant-design/icons";

const ApproveBP = () => {
  const [originalData, setOriginalData] = useState([]);
  const [data, setData] = useState([]);
  const [user, setUser] = useState(null);
  const [selectedName, setSelectedName] = useState(null);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  const [filterMaNv, setFilterMaNv] = useState("");
  const [filterBoPhan, setFilterBoPhan] = useState("");
  const [filterRank, setFilterRank] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) setUser(JSON.parse(stored));

    const now = dayjs();
    setFromDate(now.startOf("month"));
    setToDate(now);
  }, []);

  useEffect(() => {
    if (user && fromDate && toDate) {
      fetchData();
    }
  }, [user, fromDate, toDate]);

  useEffect(() => {
    const filtered = originalData.filter((item) => {
      return (
        item.ma_nv?.toLowerCase().includes(filterMaNv.toLowerCase()) &&
        item.bo_phan?.toLowerCase().includes(filterBoPhan.toLowerCase()) &&
        item.rank?.toLowerCase().includes(filterRank.toLowerCase())
      );
    });

    setData(filtered);
  }, [originalData, filterMaNv, filterBoPhan, filterRank]);

  const fetchData = async () => {
    const phongBan = user.phong_ban
      ?.replace(/^Phòng\s*/i, "")
      ?.toUpperCase()
      ?.trim();

    const boPhan = user.bo_phan?.toLowerCase().trim();

    let queryFilters = [
      ["ngay", ">=", fromDate.format("YYYY-MM-DD")],
      ["ngay", "<=", toDate.format("YYYY-MM-DD")],
      ["tp_duyet", "=", "Duyệt"],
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

    const filters = encodeURIComponent(JSON.stringify(filter));

    const fields = JSON.stringify([
      "name",
      "ngay",
      "chu_de",
      "total",
      "rank",
      "ho_ten",
      "ma_nv",
      "phong_ban",
      "bo_phan",
      "hieu_qua",
      "giam_nhan_su",
      "giam_chi_phi",
      "giam_time",
      "giam_dien_tich",
      "loi_ich",
      "approver",
      "tp_duyet",
    ]);

    const response = await fetch(
      `https://apps.htmp.vn:444/api/resource/Kaizen?limit=1000&fields=${fields}&filters=${filters}`,
      {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      }
    );

    const result = await response.json();
    const resultData = Array.isArray(result.data) ? result.data : [];
    setOriginalData(resultData);
  };

  const handleExportExcel = () => {
    if (data.length === 0) {
      alert("Không có dữ liệu để xuất");
      return;
    }

    const exportData = data.map((item, index) => ({
      STT: index + 1,
      Ngày: item.ngay,
      "Mã NV": item.ma_nv,
      "Họ tên": item.ho_ten,
      "Bộ phận": item.bo_phan,
      "Phòng ban": item.phong_ban,
      "Chủ đề": item.chu_de,
      Total: item.total,
      Rank: item.rank,
      "Phân loại": item.hieu_qua,
      "Giảm nhân sự": item.giam_nhan_su,
      "Giảm chi phí": item.giam_chi_phi,
      "Giảm thời gian": item.giam_time,
      "Giảm diện tích": item.giam_dien_tich,
      "Lợi ích khác": item.loi_ich,
      "Trạng thái": item.tp_duyet,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Kaizen_Da_Duyet_BP");

    const fileName = `Kaizen.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  const columns = [
    { title: "STT", render: (_, __, i) => i + 1, width: "2%", align: "center" },
    { title: "Ngày", dataIndex: "ngay", width: "4%", align: "center" },
    { title: "Mã NV", dataIndex: "ma_nv", width: "4%", align: "center" },
    { title: "Họ tên", dataIndex: "ho_ten", width: "4%", align: "center" },
    { title: "Bộ phận", dataIndex: "bo_phan", width: "4%", align: "center" },
    {
      title: "Phòng ban",
      dataIndex: "phong_ban",
      width: "4%",
      align: "center",
    },
    { title: "Chủ đề", dataIndex: "chu_de", width: "14%", align: "center" },
    { title: "Total", dataIndex: "total", width: "4%", align: "center" },
    { title: "Rank", dataIndex: "rank", width: "4%", align: "center" },
    { title: "Phân loại", dataIndex: "hieu_qua", width: "4%", align: "center" },
    {
      title: "Giảm NS",
      dataIndex: "giam_nhan_su",
      width: "4%",
      align: "center",
    },
    {
      title: "Giảm chi phí",
      dataIndex: "giam_chi_phi",
      width: "4%",
      align: "center",
    },
    {
      title: "Giảm time",
      dataIndex: "giam_time",
      width: "4%",
      align: "center",
    },
    {
      title: "Giảm DT",
      dataIndex: "giam_dien_tich",
      width: "4%",
      align: "center",
    },
    { title: "Lợi ích", dataIndex: "loi_ich", width: "14%", align: "center" },
    {
      title: "Trạng thái",
      dataIndex: "tp_duyet",
      render: (val) => <Tag color="green">{val}</Tag>,
      width: "4%",
      align: "center",
    },
    {
      title: "Hành động",
      render: (_, record) => (
        <Button
          type="link"
          onClick={() => setSelectedName(record.name)}
          icon={<EyeOutlined />}
        />
      ),
      width: "4%",
      align: "center",
    },
  ];

  return (
    <div>
      {/* FILTER */}
      <Space wrap style={{ marginBottom: 16 }}>
        <Space>
          <span>Từ ngày:</span>
          <DatePicker
            value={fromDate}
            onChange={setFromDate}
            format="DD/MM/YYYY"
          />
        </Space>

        <Space>
          <span>Đến ngày:</span>
          <DatePicker value={toDate} onChange={setToDate} format="DD/MM/YYYY" />
        </Space>

        <Input
          placeholder="Mã NV"
          value={filterMaNv}
          onChange={(e) => setFilterMaNv(e.target.value)}
        />

        <Input
          placeholder="Bộ phận"
          value={filterBoPhan}
          onChange={(e) => setFilterBoPhan(e.target.value)}
        />

        <Input
          placeholder="Rank"
          value={filterRank}
          onChange={(e) => setFilterRank(e.target.value)}
        />

        <Button type="primary" onClick={handleExportExcel}>
          Xuất Excel
        </Button>

        <div>
          <b>Tổng: {data.length}</b>
        </div>
      </Space>

      {/* TABLE */}
      <Table
        className="compact-antd-table"
        bordered
        columns={columns}
        dataSource={data}
        rowKey="name"
        scroll={{ y: 520 }}
        pagination={false}
      />

      {selectedName && (
        <ChitietKz name={selectedName} onClose={() => setSelectedName(null)} />
      )}
    </div>
  );
};

export default ApproveBP;
