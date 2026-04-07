import React, { useEffect, useState } from "react";
import { Table, Input, DatePicker, Button, Space, Spin } from "antd";
import dayjs from "dayjs";
import * as XLSX from "xlsx";

const ListAllYear = () => {
  const currentYear = new Date().getFullYear();

  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [fromDate, setFromDate] = useState(`${currentYear}-01-01`);
  const [toDate, setToDate] = useState(`${currentYear}-12-31`);
  const [maNv, setMaNv] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.kaizen.list_sl_kz_nv?from_date=${fromDate}&to_date=${toDate}`,
        {
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
        }
      );

      const result = await res.json();

      if (result.message) {
        setData(result.message);
        setFilteredData(result.message);
      } else {
        setData([]);
        setFilteredData([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [fromDate, toDate]);

  useEffect(() => {
    const filtered = data.filter(
      (x) =>
        x.ma_nv?.toLowerCase().includes(maNv.toLowerCase()) ||
        x.ho_ten?.toLowerCase().includes(maNv.toLowerCase())
    );
    setFilteredData(filtered);
  }, [maNv, data]);

  const exportExcel = () => {
    if (!filteredData.length) return;

    const ws = XLSX.utils.json_to_sheet(
      filteredData.map((item, index) => ({
        STT: index + 1,
        "Mã NV": item.ma_nv,
        "Họ tên": item.ho_ten,
        "Chức danh": item.chuc_danh,
        "Phòng ban": item.phong_ban,
        "Số lượng": item.so_luong,
      }))
    );

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Kaizen");
    XLSX.writeFile(wb, `Kaizen_${fromDate}_${toDate}.xlsx`);
  };

  const columns = [
    { title: "STT", render: (_, __, index) => index + 1 },
    { title: "Mã NV", dataIndex: "ma_nv" },
    { title: "Họ tên", dataIndex: "ho_ten" },
    { title: "Chức danh", dataIndex: "chuc_danh" },
    { title: "Phòng ban", dataIndex: "phong_ban" },
    { title: "Số lượng", dataIndex: "so_luong", align: "center" },
  ];

  return (
    <div>
      <h2 style={{ textAlign: "center", marginBottom: 16 }}>
        Danh sách Kaizen được duyệt
      </h2>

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
          placeholder="Nhập mã NV hoặc tên"
          value={maNv}
          onChange={(e) => setMaNv(e.target.value)}
          style={{ width: 200 }}
        />

        <Button type="primary" onClick={exportExcel}>
          Xuất Excel
        </Button>

        <b>Tổng: {filteredData.length}</b>
      </Space>

      {loading ? (
        <Spin />
      ) : (
        <Table
          bordered
          columns={columns}
          dataSource={filteredData}
          rowKey={(item, index) => item.ma_nv || index}
          pagination={false}
          scroll={{ x: "max-content", y: 520 }}
        />
      )}
    </div>
  );
};

export default ListAllYear;
