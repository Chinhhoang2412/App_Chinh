import React, { useEffect, useState } from "react";
import { Table, Button, DatePicker, Input, Space, message } from "antd";
import dayjs from "dayjs";
import * as XLSX from "xlsx";
import ChitietKz from "../Crud/ChitietKz";

const Check = () => {
  const [originalData, setOriginalData] = useState([]);
  const [data, setData] = useState([]);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [selectedName, setSelectedName] = useState(null);

  const [filterMaNv, setFilterMaNv] = useState("");
  const [filterBoPhan, setFilterBoPhan] = useState("");
  const [filterRank, setFilterRank] = useState("");
  const [filterPhongBan, setFilterPhongBan] = useState("");

  useEffect(() => {
    const now = dayjs();
    setFromDate(now.startOf("month"));
    setToDate(now);
  }, []);

  useEffect(() => {
    if (fromDate && toDate) fetchData();
  }, [fromDate, toDate]);

  useEffect(() => {
    const filtered = originalData.filter((item) => {
      const matchMaNv = item.ma_nv
        ?.toLowerCase()
        .includes(filterMaNv.toLowerCase());
      const matchBoPhan = item.bo_phan
        ?.toLowerCase()
        .includes(filterBoPhan.toLowerCase());
      const matchRank = item.rank
        ?.toLowerCase()
        .includes(filterRank.toLowerCase());
      const matchPhongBan = item.phong_ban
        ?.toLowerCase()
        .includes(filterPhongBan.toLowerCase());

      return matchMaNv && matchBoPhan && matchRank && matchPhongBan;
    });

    setData(filtered);
  }, [originalData, filterMaNv, filterBoPhan, filterRank, filterPhongBan]);

  const fetchData = async () => {
    const fromDateValue = fromDate.format("YYYY-MM-DD");
    const toDateValue = toDate.format("YYYY-MM-DD");

    const filters = JSON.stringify([
      ["ngay", ">=", fromDateValue],
      ["ngay", "<=", toDateValue],
      ["kz_duyet", "in", ["Duyệt", "Chờ duyệt"]],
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
      "giam_nhan_su",
      "giam_chi_phi",
      "giam_time",
      "giam_dien_tich",
      "loi_ich",
      "kz_duyet",
      "check",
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
    let data = Array.isArray(result.data) ? result.data : [];

    // sort
    data.sort((a, b) => b.total - a.total);

    // top 5%
    const top5 = Math.max(1, Math.ceil(data.length * 0.05));
    const topData = data.slice(0, top5);

    const validRanks = ["D", "E", "SA", "SB", "SC", "SD", "SE"];
    const filtered = topData.filter((i) =>
      validRanks.includes(i.rank?.toUpperCase())
    );

    setOriginalData(filtered);
  };

  const handleAction = async (value) => {
    if (!selectedRowKeys.length) {
      message.warning("Chưa chọn dòng nào");
      return;
    }

    let reason = "";

    if (value === "NG") {
      reason = prompt("Nhập lý do:");
      if (reason === null) return;
    }

    for (const name of selectedRowKeys) {
      const body =
        value === "NG"
          ? { check: value, tp_duyet: "Trả lại", reason }
          : { check: value };

      await fetch(`https://apps.htmp.vn:444/api/resource/Kaizen/${name}`, {
        method: "PUT",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
    }

    message.success("Đã cập nhật!");
    setSelectedRowKeys([]);
    fetchData();
  };

  const exportToExcel = () => {
    if (!data.length) {
      message.warning("Không có dữ liệu");
      return;
    }

    const exportData = data.map((item, i) => ({
      STT: i + 1,
      Ngày: item.ngay,
      "Mã NV": item.ma_nv,
      "Họ tên": item.ho_ten,
      "Bộ phận": item.bo_phan,
      "Phòng ban": item.phong_ban,
      "Chủ đề": item.chu_de,
      Total: item.total,
      Rank: item.rank,
      "Phân loại": item.hieu_qua,
      "Trạng thái": item.check,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Kaizen");

    XLSX.writeFile(wb, "Kaizen.xlsx");
  };

  const columns = [
    { title: "STT", render: (_, __, i) => i + 1, align: "center", width: "3%" },
    { title: "Ngày", dataIndex: "ngay", align: "center", width: "5%" },
    { title: "Mã NV", dataIndex: "ma_nv", align: "center", width: "5%" },
    { title: "Họ tên", dataIndex: "ho_ten", align: "center", width: "10%" },
    { title: "Bộ phận", dataIndex: "bo_phan", align: "center", width: "10%" },
    {
      title: "Phòng ban",
      dataIndex: "phong_ban",
      align: "center",
      width: "10%",
    },
    { title: "Chủ đề", dataIndex: "chu_de", align: "center", width: "15%" },
    { title: "Total", dataIndex: "total", align: "center", width: "5%" },
    { title: "Rank", dataIndex: "rank", align: "center", width: "5%" },
    { title: "Phân loại", dataIndex: "hieu_qua", align: "center", width: "5%" },
    {
      title: "Giảm NS",
      dataIndex: "giam_nhan_su",
      align: "center",
      width: "5%",
    },
    {
      title: "Giảm chi phí",
      render: (_, r) => r.giam_chi_phi?.toLocaleString() || 0,
      align: "center",
      width: "5%",
    },
    {
      title: "Giảm time",
      dataIndex: "giam_time",
      align: "center",
      width: "5%",
    },
    {
      title: "Giảm DT",
      dataIndex: "giam_dien_tich",
      align: "center",
      width: "5%",
    },
    { title: "Lợi ích", dataIndex: "loi_ich", align: "center", width: "10%" },
    { title: "Check", dataIndex: "check", align: "center", width: "5%" },
    {
      title: "Hành động",
      render: (_, r) => (
        <Button type="link" onClick={() => setSelectedName(r.name)}>
          Xem
        </Button>
      ),
      align: "center",
      width: "5%",
    },
  ];

  return (
    <div>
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
          placeholder="Phòng ban"
          value={filterPhongBan}
          onChange={(e) => setFilterPhongBan(e.target.value)}
        />
        <Input
          placeholder="Rank"
          value={filterRank}
          onChange={(e) => setFilterRank(e.target.value)}
        />

        <Button onClick={exportToExcel}>Xuất Excel</Button>

        <Button type="primary" onClick={() => handleAction("OK")}>
          OK
        </Button>
        <Button danger onClick={() => handleAction("NG")}>
          NG
        </Button>

        <b>Tổng: {data.length}</b>
      </Space>

      <Table
        className="compact-antd-table"
        rowKey="name"
        columns={columns}
        dataSource={data}
        bordered
        pagination={false}
        scroll={{ x: "none", y: 520 }}
        rowSelection={{
          columnWidth: "2%",
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
      />

      {selectedName && (
        <ChitietKz name={selectedName} onClose={() => setSelectedName(null)} />
      )}
    </div>
  );
};

export default Check;
