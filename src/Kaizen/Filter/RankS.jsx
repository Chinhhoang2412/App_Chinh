import React, { useEffect, useState } from "react";
import ChitietKz from "../Crud/ChitietKz";
import { Table, Button, DatePicker, Space, Checkbox, message } from "antd";
import dayjs from "dayjs";
import * as XLSX from "xlsx";

const RankS = () => {
  const [data, setData] = useState([]);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [selectedName, setSelectedName] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});
  const [user, setUser] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) setUser(JSON.parse(stored));

    const now = dayjs();
    setFromDate(now.startOf("month"));
    setToDate(now);
  }, []);

  const handleCheck = (name) => {
    setCheckedItems((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const fetchData = async () => {
    if (!fromDate || !toDate) return;
    const fromDateValue = fromDate.format("YYYY-MM-DD");
    const toDateValue = toDate.format("YYYY-MM-DD");

    const filters = JSON.stringify([
      ["ngay", ">=", fromDateValue],
      ["ngay", "<=", toDateValue],
      ["rs_duyet", "=", "Chờ duyệt"],
    ]);
    const fields = JSON.stringify([
      "name",
      "ngay",
      "chu_de",
      "total",
      "rank",
      "hieu_qua",
      "ho_ten",
      "ma_nv",
      "phong_ban",
      "bo_phan",
      "approver",
      "tp_duyet",
      "reason",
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
    setData(Array.isArray(result.data) ? result.data : []);
  };

  useEffect(() => {
    fetchData();
  }, [fromDate, toDate]);

  const getNowVN = () => {
    const now = new Date();
    const vn = new Date(
      now.toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" })
    );
    return vn.toISOString().slice(0, 19);
  };

  const handleApprove = async (name, value, reason = "") => {
    if (value === "Duyệt" && user.chuc_danh?.toUpperCase() !== "PHÓ GIÁM ĐỐC") {
      message.error("Chỉ Phó Giám đốc mới được duyệt!");
      return;
    }

    const bodyData = {
      rs: user.ho_va_ten,
      kz_date: getNowVN(),
    };

    if (value === "Duyệt") {
      bodyData["rs_duyet"] = "Duyệt";
      bodyData["kz_duyet"] = "Chờ duyệt";
    } else if (value === "Trả lại") {
      if (!reason || reason.trim() === "") {
        message.warning("Không có lý do, hủy trả lại.");
        return;
      }
      bodyData["reason"] = reason;
      bodyData["rs_duyet"] = "";
      bodyData["tp_duyet"] = "Trả lại";
      bodyData["kz_duyet"] = "Trả lại";
    }
    const postData = await fetch(
      `https://apps.htmp.vn:444/api/resource/Kaizen/${name}`,
      {
        method: "PUT",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bodyData),
      }
    );
    if (postData.ok) {
      message.success(`Phê duyệt thành công !`);
      await fetchData();
    }
  };

  const exportToExcel = () => {
    if (!data || data.length === 0) {
      message.warn("Không có dữ liệu để xuất Excel!");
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
      "Lý do trả lại": item.reason,
      "Trạng thái": item.tp_duyet,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Kaizen");

    // Ghi file trực tiếp (không cần file-saver)
    XLSX.writeFile(workbook, `Kaizen.xlsx`);
  };

  const selectedCount = Object.values(checkedItems).filter(Boolean).length;

  const columns = [
    {
      title: (
        <Checkbox
          checked={
            data.length > 0 && data.every((item) => checkedItems[item.name])
          }
          onChange={(e) => {
            const checked = e.target.checked;
            const all = {};
            data.forEach((i) => (all[i.name] = checked));
            setCheckedItems(all);
          }}
        />
      ),
      render: (_, record) => (
        <Checkbox
          checked={!!checkedItems[record.name]}
          onChange={() => handleCheck(record.name)}
        />
      ),
    },
    { title: "STT", render: (_, __, i) => i + 1 },
    { title: "Ngày", dataIndex: "ngay" },
    { title: "Mã NV", dataIndex: "ma_nv" },
    { title: "Họ tên", dataIndex: "ho_ten" },
    { title: "Bộ phận", dataIndex: "bo_phan" },
    { title: "Phòng ban", dataIndex: "phong_ban" },
    { title: "Chủ đề", dataIndex: "chu_de" },
    { title: "Total", dataIndex: "total" },
    { title: "Rank", dataIndex: "rank" },
    { title: "Phân loại", dataIndex: "hieu_qua" },
    { title: "Lý do", dataIndex: "reason" },
    { title: "Trạng thái", dataIndex: "tp_duyet" },
    {
      title: "Hành động",
      render: (_, record) => (
        <Button type="link" onClick={() => setSelectedName(record.name)}>
          Xem
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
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

        <Button type="primary" onClick={exportToExcel}>
          Xuất Excel
        </Button>

        <Button
          type="primary"
          disabled={!selectedCount}
          onClick={() => {
            Object.entries(checkedItems).forEach(([name, v]) => {
              if (v) handleApprove(name, "Duyệt");
            });
          }}
        >
          Duyệt
        </Button>

        <Button
          danger
          disabled={!selectedCount}
          onClick={async () => {
            const reason = prompt("Nhập lý do:");
            if (!reason) return;

            for (let [name, v] of Object.entries(checkedItems)) {
              if (v) await handleApprove(name, "Trả lại", reason);
            }
          }}
        >
          Trả lại
        </Button>

        <b>Tổng: {data.length}</b>
      </Space>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="name"
        bordered
        pagination={false}
        scroll={{ x: "max-content", y: 520 }}
      />

      {selectedName && (
        <ChitietKz
          name={selectedName}
          onClose={() => {
            setSelectedName(null);
            fetchData();
          }}
        />
      )}
    </div>
  );
};

export default RankS;
