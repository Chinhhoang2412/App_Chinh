import React, { useEffect, useState } from "react";
import { Table, Input, DatePicker, Button, Space, Tag } from "antd";
import dayjs from "dayjs";
import ChitietKz from "../Crud/ChitietKz";
import * as XLSX from "xlsx";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
} from "@ant-design/icons";

const TongHop = () => {
  const [data, setData] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedName, setSelectedName] = useState(null);

  const [boPhanFilter, setBoPhanFilter] = useState("");
  const [maNvFilter, setMaNvFilter] = useState("");
  const [phongBanFilter, setPhongBanFilter] = useState("");
  const [rankFilter, setRankFilter] = useState("");

  useEffect(() => {
    const now = new Date();
    const firstDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    ).toLocaleDateString("en-CA");
    const today = now.toLocaleDateString("en-CA");

    setFromDate(firstDay);
    setToDate(today);
  }, []);

  useEffect(() => {
    if (fromDate && toDate) fetchData();
  }, [fromDate, toDate]);

  const fetchData = async () => {
    const filters = JSON.stringify([
      ["ngay", ">=", fromDate],
      ["ngay", "<=", toDate],
      ["kz_duyet", "=", "Duyệt"],
    ]);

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
      "giam_chi_phi",
      "giam_time",
      "giam_nhan_su",
      "giam_dien_tich",
      "loi_ich",
      "ma_khuon",
      "ma_sp",
      "kz_duyet",
      "nhan_rong",
      "done",
    ]);

    const res = await fetch(
      `https://apps.htmp.vn:444/api/resource/Kaizen?limit=1000&fields=${fields}&filters=${filters}`,
      {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      }
    );

    const result = await res.json();
    setData(result.data || []);
  };

  const getTienThuong = (rank) => {
    switch (rank?.toUpperCase()) {
      case "A":
        return 20000;
      case "B":
        return 40000;
      case "C":
        return 80000;
      case "D":
        return 150000;
      case "E":
        return 300000;
      case "SA":
        return 500000;
      case "SB":
        return 1000000;
      case "SC":
        return 1500000;
      case "SD":
        return 2000000;
      case "SE":
        return ">2000000";
      default:
        return 0;
    }
  };

  const filteredData = data.filter((item) => {
    return (
      (maNvFilter === "" ||
        item.ma_nv?.toLowerCase().includes(maNvFilter.toLowerCase())) &&
      (boPhanFilter === "" ||
        item.bo_phan?.toLowerCase().includes(boPhanFilter.toLowerCase())) &&
      (phongBanFilter === "" ||
        item.phong_ban?.toLowerCase().includes(phongBanFilter.toLowerCase())) &&
      (rankFilter === "" ||
        item.rank?.toLowerCase().includes(rankFilter.toLowerCase()))
    );
  });

  const exportToExcel = () => {
    if (!filteredData.length) return;

    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Kaizen");

    XLSX.writeFile(workbook, `Kaizen_${fromDate}_to_${toDate}.xlsx`);
  };

  const columns = [
    {
      title: "STT",
      render: (_, __, index) => index + 1,
      width: "2%",
      align: "center",
    },
    { title: "Ngày", dataIndex: "ngay", width: "5%", align: "center" },
    { title: "Mã NV", dataIndex: "ma_nv", width: "4%", align: "center" },
    { title: "Họ tên", dataIndex: "ho_ten", width: "5%" },
    { title: "Bộ phận", dataIndex: "bo_phan", width: "5%" },
    { title: "Phòng ban", dataIndex: "phong_ban", width: "5%" },
    { title: "Chủ đề", dataIndex: "chu_de", width: "8%" },
    {
      title: "Done",
      render: (item) =>
        item.done === 1 ? (
          <Tag icon={<CheckCircleOutlined />} color="success" />
        ) : (
          <Tag icon={<CloseCircleOutlined />} color="error" />
        ),
      width: "3%",
      align: "center",
    },
    {
      title: "Mã khuôn",
      dataIndex: "ma_khuon",
      width: "3%",
      align: "center",
    },
    { title: "Mã SP", dataIndex: "ma_sp", width: "3%", align: "center" },
    {
      title: "Giảm NS",
      dataIndex: "giam_nhan_su",
      width: "3%",
      align: "center",
    },
    {
      title: "Chi phí",
      render: (item) => item.giam_chi_phi?.toLocaleString(),
      width: "4%",
      align: "center",
    },
    { title: "Time", dataIndex: "giam_time", width: "3%", align: "center" },
    {
      title: "Diện tích",
      dataIndex: "giam_dien_tich",
      width: "3%",
      align: "center",
    },
    { title: "Lợi ích", dataIndex: "loi_ich", width: "10%", align: "center" },
    { title: "Tổng", dataIndex: "total", width: "3%", align: "center" },
    { title: "Rank", dataIndex: "rank", width: "5%", align: "center" },
    {
      title: "Thưởng",
      render: (item) => getTienThuong(item.rank).toLocaleString(),
      width: "4%",
      align: "center",
    },
    {
      title: "Hiệu quả",
      dataIndex: "hieu_qua",
      width: "5%",
      align: "center",
    },
    {
      title: "Nhân rộng",
      dataIndex: "nhan_rong",
      width: "5%",
      align: "center",
    },
    {
      title: "Trạng thái",
      render: (item) => (item.kz_duyet === "Duyệt" ? "Đã kiểm tra" : ""),
      width: "5%",
      align: "center",
    },
    {
      title: "Hành động",
      render: (item) => (
        <Button
          type="primary"
          onClick={() => setSelectedName(item.name)}
          icon={<EyeOutlined />}
        />
      ),
      width: "5%",
      align: "center",
      fixed: "right",
    },
  ];

  return (
    <div>
      <Space wrap style={{ marginBottom: 16 }}>
        <Space>
          <span>Từ ngày:</span>
          <DatePicker
            value={fromDate ? dayjs(fromDate) : null}
            onChange={(date) =>
              setFromDate(date ? date.format("YYYY-MM-DD") : "")
            }
            format="DD/MM/YYYY"
          />
        </Space>

        <Space>
          <span>Đến ngày:</span>
          <DatePicker
            value={toDate ? dayjs(toDate) : null}
            onChange={(date) =>
              setToDate(date ? date.format("YYYY-MM-DD") : "")
            }
            format="DD/MM/YYYY"
          />
        </Space>

        <Input
          placeholder="Mã NV"
          onChange={(e) => setMaNvFilter(e.target.value)}
        />
        <Input
          placeholder="Bộ phận"
          onChange={(e) => setBoPhanFilter(e.target.value)}
        />
        <Input
          placeholder="Phòng ban"
          onChange={(e) => setPhongBanFilter(e.target.value)}
        />
        <Input
          placeholder="Rank"
          onChange={(e) => setRankFilter(e.target.value)}
        />

        <Button type="primary" onClick={exportToExcel}>
          Xuất Excel
        </Button>

        <b>Tổng: {filteredData.length}</b>
      </Space>

      <Table
        className="compact-antd-table"
        bordered
        columns={columns}
        dataSource={filteredData}
        rowKey="name"
        scroll={{ y: '70vh' }}
        pagination={false}
      />

      {selectedName && (
        <ChitietKz name={selectedName} onClose={() => setSelectedName(null)} />
      )}
    </div>
  );
};

export default TongHop;
