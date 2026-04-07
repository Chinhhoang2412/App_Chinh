import React, { useEffect, useState } from "react";
import ChitietKz from "../Crud/ChitietKz";
import { Table, Input, DatePicker, Button, Space, Tag } from "antd";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import dayjs from "dayjs";

const { RangePicker } = DatePicker;

const DuyetAll = () => {
  const [data, setData] = useState([]);
  const [user, setUser] = useState(null);
  const [selectedName, setSelectedName] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  const [dateRange, setDateRange] = useState([]);

  const [maNvFilter, setMaNvFilter] = useState("");
  const [bpFilter, setBpFilter] = useState("");
  const [rankFilter, setRankFilter] = useState("");
  const [pbFilterFull, setPbFilterFull] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) setUser(JSON.parse(stored));

    const now = dayjs();
    setDateRange([now.startOf("month"), now]);
  }, []);

  useEffect(() => {
    if (user && dateRange.length === 2) {
      fetchData();
    }
  }, [dateRange, user]);

  const getPhongBan = () => user?.phong_ban?.toLowerCase().normalize("NFC");
  const getChucDanh = () => user?.chuc_danh?.toUpperCase();
  const fullName = user?.ho_va_ten;

  const fetchData = async () => {
    const [from, to] = dateRange;

    let filter = [
      ["ngay", ">=", from.format("YYYY-MM-DD")],
      ["ngay", "<=", to.format("YYYY-MM-DD")],
      ["kz_duyet", "=", "Chờ duyệt"],
    ];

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
      "kaizen",
      "kz_duyet",
      "kz_date",
      "reason",
    ]);

    const res = await fetch(
      `https://apps.htmp.vn:444/api/resource/Kaizen?limit=1000&fields=${fields}&filters=${encodeURIComponent(
        JSON.stringify(filter)
      )}`,
      {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      }
    );

    const result = await res.json();
    setData(Array.isArray(result.data) ? result.data : []);
  };

  const getDuyetField = () => {
    if (getPhongBan()?.includes("cải tiến")) return "kz_duyet";
    if (getChucDanh() === "TRƯỞNG PHÒNG") return "tp_duyet";
    return null;
  };

  const getDuyetStatus = (item) => {
    const field = getDuyetField();
    return field ? item[field] : "-";
  };

  const filteredData = data.filter((item) => {
    const field = getDuyetField();
    const trangThaiOk = field && ["Chờ duyệt", "Trả lại"].includes(item[field]);

    return (
      trangThaiOk &&
      item.ma_nv?.toLowerCase().includes(maNvFilter.toLowerCase()) &&
      item.bo_phan?.toLowerCase().includes(bpFilter.toLowerCase()) &&
      item.phong_ban?.toLowerCase().includes(pbFilterFull.toLowerCase()) &&
      item.rank?.toLowerCase().includes(rankFilter.toLowerCase())
    );
  });

  const getNowVN = () => {
    const now = new Date();
    const vnTime = new Date(
      now.toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" })
    );
    return vnTime.toISOString().slice(0, 19);
  };

  const handleAction = async (action) => {
    if (selectedRowKeys.length === 0) {
      toast.warning("Chưa chọn dòng nào");
      return;
    }

    let reason = "";
    if (action === "Trả lại") {
      reason = prompt("Nhập lý do:");
      if (!reason) return;
    }

    for (let name of selectedRowKeys) {
      let payload = {};

      if (getPhongBan()?.includes("cải tiến")) {
        if (action === "Duyệt") {
          payload = {
            kaizen: fullName,
            kz_duyet: "Duyệt",
            pgd_duyet: "Chờ duyệt",
            kz_date: getNowVN(),
          };
        } else {
          payload = {
            kz_duyet: "Trả lại",
            reason,
            check: "NG",
            kz_date: getNowVN(),
          };
        }
      }

      await fetch(`https://apps.htmp.vn:444/api/resource/Kaizen/${name}`, {
        method: "PUT",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
    }

    toast.success(`${action} thành công`);
    setSelectedRowKeys([]);
    fetchData();
  };

  const exportToExcel = () => {
    if (filteredData.length === 0) {
      toast.warning("Không có dữ liệu");
      return;
    }

    const ws = XLSX.utils.json_to_sheet(filteredData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Kaizen");
    XLSX.writeFile(wb, "DuyetAll.xlsx");
  };

  const columns = [
    { title: "Ngày", dataIndex: "ngay", fixed: "left", align: "center", width: "5%" },
    { title: "Mã NV", dataIndex: "ma_nv", fixed: "left", align: "center", width: "5%" },
    { title: "Họ tên", dataIndex: "ho_ten", fixed: "left", align: "center", width: "7%" },
    { title: "Bộ phận", dataIndex: "bo_phan", align: "center", width: "5%" },
    { title: "Phòng ban", dataIndex: "phong_ban", align: "center", width: "5%" },
    { title: "Chủ đề", dataIndex: "chu_de", align: "center", width: "15%" },
    { title: "Total", dataIndex: "total", align: "center", width: "5%" },
    { title: "Rank", dataIndex: "rank", align: "center", width: "5%" },
    { title: "Phân loại", dataIndex: "hieu_qua", align: "center", width: "5%" },
    { title: "Giảm NS", dataIndex: "giam_nhan_su", align: "center", width: "5%" },
    { title: "Giảm chi phí", dataIndex: "giam_chi_phi", align: "center", width: "5%" },
    { title: "Giảm time", dataIndex: "giam_time", align: "center", width: "5%" },
    { title: "Giảm DT", dataIndex: "giam_dien_tich", align: "center", width: "5%" },
    { title: "Lợi ích", dataIndex: "loi_ich", align: "center", width: "10%" },
    { title: "Lý do", dataIndex: "reason", align: "center", width: "7%" },
    { title: "Ngày duyệt", dataIndex: "kz_date", align: "center", width: "5%" },
    {
      title: "Trạng thái",
      render: (_, item) => {
        const st = getDuyetStatus(item);
        let color = "default";
        if (st === "Trả lại") color = "red";
        if (st === "Chờ duyệt") color = "orange";
        if (st === "Duyệt") color = "green";

        return <Tag color={color}>{st}</Tag>;
      },
      width: "7%",
      align: "center",
    },
    {
      title: "Hành động",
      render: (_, record) => (
        <Button type="link" onClick={() => setSelectedName(record.name)} />
      ),
      fixed: "right",
      width: "5%",
      align: "center",
    },
  ];

  return (
    <div>
      <Space wrap style={{ marginBottom: 16 }}>
        <RangePicker value={dateRange} onChange={setDateRange} />

        <Input
          placeholder="Mã NV"
          onChange={(e) => setMaNvFilter(e.target.value)}
        />
        <Input
          placeholder="Bộ phận"
          onChange={(e) => setBpFilter(e.target.value)}
        />
        <Input
          placeholder="Phòng ban"
          onChange={(e) => setPbFilterFull(e.target.value)}
        />
        <Input
          placeholder="Rank"
          onChange={(e) => setRankFilter(e.target.value)}
        />

        <Button type="primary" onClick={() => handleAction("Duyệt")}>
          Duyệt
        </Button>

        <Button danger onClick={() => handleAction("Trả lại")}>
          Trả lại
        </Button>

        <Button type="primary" onClick={exportToExcel}>
          Xuất Excel
        </Button>

        <b>Tổng: {filteredData.length}</b>
      </Space>

      <Table
        className="compact-antd-table mb-2"
        bordered
        rowKey="name"
        dataSource={filteredData}
        columns={columns}
        rowSelection={{
          columnWidth: '2%',
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
        scroll={{ y: '70vh' }}
        pagination={false}
      />

      {selectedName && (
        <ChitietKz name={selectedName} onClose={() => setSelectedName(null)} />
      )}
    </div>
  );
};

export default DuyetAll;
