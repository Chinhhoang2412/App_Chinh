import React, { useEffect, useState } from "react";
import ChitietKz from "../Crud/ChitietKz";
import { Table, Input, DatePicker, Button, Space, Tag, message } from "antd";
import dayjs from "dayjs";
import { EditOutlined, EyeOutlined } from "@ant-design/icons";

const Approve = () => {
  const [data, setData] = useState([]);
  const [user, setUser] = useState(null);
  const [selectedName, setSelectedName] = useState(null);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [mode, setMode] = useState("");

  const [maNvFilter, setMaNvFilter] = useState("");
  const [bpFilter, setBpFilter] = useState("");
  const [rankFilter, setRankFilter] = useState("");
  const [filterPhongBan, setFilterPhongBan] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) setUser(JSON.parse(stored));

    const now = dayjs();
    setFromDate(now.startOf("month"));
    setToDate(now);
  }, []);

  useEffect(() => {
    if (user && fromDate && toDate) fetchData();
  }, [user, fromDate, toDate]);

  const getPhongBan = () => user?.phong_ban?.toUpperCase();
  const getChucDanh = () => user?.chuc_danh?.toUpperCase();

  const fetchData = async () => {
    const filter = [
      ["ngay", ">=", fromDate.format("YYYY-MM-DD")],
      ["ngay", "<=", toDate.format("YYYY-MM-DD")],
    ];

    const pb = getPhongBan();
    const cd = getChucDanh();

    if (pb.includes("CẢI TIẾN")) {
      filter.push(["kz_duyet", "in", ["Duyệt", "Trả lại"]]);
    } else if (pb.includes("CÔNG TY CỔ PHẦN HTMP")) {
      if (cd === "PHÓ GIÁM ĐỐC") {
        filter.push(["pgd_duyet", "=", "Duyệt"]);
      } else if (cd === "GIÁM ĐỐC") {
        filter.push(["gd_duyet", "=", "Duyệt"]);
      }
    }

    const res = await fetch(
      `https://apps.htmp.vn:444/api/resource/Kaizen?limit=1000&fields=${JSON.stringify(
        [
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
          "tp_duyet",
          "kz_duyet",
          "pgd_duyet",
          "gd_duyet",
          "ke_toan_duyet",
        ]
      )}&filters=${JSON.stringify(filter)}`,
      {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      }
    );

    const result = await res.json();
    setData(Array.isArray(result.data) ? result.data : []);
  };

  const getDuyetStatus = (item) => {
    const pb = getPhongBan();
    const cd = getChucDanh();

    if (pb.includes("CẢI TIẾN")) return item.kz_duyet;
    if (cd === "TRƯỞNG PHÒNG") return item.tp_duyet;
    if (cd === "PHÓ GIÁM ĐỐC") return item.pgd_duyet;
    if (cd === "GIÁM ĐỐC") return item.gd_duyet;
    if (pb.includes("KẾ TOÁN-XNK") && cd === "TRƯỞNG PHÒNG CẤP CAO")
      return item.ke_toan_duyet;
    if (pb === "HCNS" && cd === "TRƯỞNG PHÒNG") return item.ke_toan_duyet;

    return "-";
  };

  const filteredData = data.filter((item) => {
    return (
      item.ma_nv?.toLowerCase().includes(maNvFilter.toLowerCase()) &&
      item.bo_phan?.toLowerCase().includes(bpFilter.toLowerCase()) &&
      item.rank?.toLowerCase().includes(rankFilter.toLowerCase()) &&
      item.phong_ban?.toLowerCase().includes(filterPhongBan.toLowerCase())
    );
  });

  const handleReject = async () => {
    if (!selectedRowKeys.length) {
      message.warning("Chưa chọn dòng nào");
      return;
    }

    const reason = prompt("Nhập lý do trả lại:");
    if (!reason) return;

    for (let name of selectedRowKeys) {
      const pb = getPhongBan();

      let body = {};

      if (pb.includes("CẢI TIẾN")) {
        body = {
          tp_duyet: "Trả lại",
          kz_duyet: "",
          reason,
        };
      }

      await fetch(`https://apps.htmp.vn:444/api/resource/Kaizen/${name}`, {
        method: "PUT",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
    }

    message.success("Trả lại thành công!");
    setSelectedRowKeys([]);
    fetchData();
  };

  const columns = [
    { title: "STT", render: (_, __, i) => i + 1 , align: "center", width: '2%'},
    { title: "Ngày", dataIndex: "ngay", align: "center", width: '5%' },
    { title: "Mã NV", dataIndex: "ma_nv", align: "center", width: '5%' },
    { title: "Họ tên", dataIndex: "ho_ten", align: "center", width: '5%' },
    { title: "Bộ phận", dataIndex: "bo_phan", align: "center", width: '5%' },
    { title: "Phòng ban", dataIndex: "phong_ban", align: "center", width: '5%' },
    { title: "Chủ đề", dataIndex: "chu_de", align: "center", width: '15%' },
    { title: "Total", dataIndex: "total", align: "center", width: '5%' },
    { title: "Rank", dataIndex: "rank", align: "center", width: '5%' },
    { title: "Phân loại", dataIndex: "hieu_qua", align: "center", width: '5%' },
    { title: "Giảm NS", dataIndex: "giam_nhan_su", align: "center", width: '5%' },
    {
      title: "Chi phí",
      render: (_, r) => r.giam_chi_phi?.toLocaleString(),
      align: "center",
      width: '5%',
    },
    { title: "Time", dataIndex: "giam_time", align: "center", width: '5%' },
    { title: "DT", dataIndex: "giam_dien_tich", align: "center", width: '5%' },
    { title: "Lợi ích", dataIndex: "loi_ich", align: "center", width: '15%' },
    {
      title: "Trạng thái",
      render: (_, r) => <Tag color="green">{getDuyetStatus(r)}</Tag>,
      align: "center",
      width: '5%',
    },
    {
      title: "Hành động",
      render: (_, r) => (
        <Space>
          <Button
            type="primary"
            onClick={() => {
              setSelectedName(r.name);
              setMode("view");
            }}
            icon={<EyeOutlined />}
          />
            
          <Button
            type="default"
            onClick={() => {
              setSelectedName(r.name);
              setMode("edit");
            }}
            icon={<EditOutlined />}
         />
        </Space>
      ),
      align: "center",
      width: '8%',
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
          value={maNvFilter}
          onChange={(e) => setMaNvFilter(e.target.value)}
        />
        <Input
          placeholder="Bộ phận"
          value={bpFilter}
          onChange={(e) => setBpFilter(e.target.value)}
        />
        <Input
          placeholder="Phòng ban"
          value={filterPhongBan}
          onChange={(e) => setFilterPhongBan(e.target.value)}
        />
        <Input
          placeholder="Rank"
          value={rankFilter}
          onChange={(e) => setRankFilter(e.target.value)}
        />

        <Button danger onClick={handleReject}>
          Trả lại
        </Button>

        <b>Tổng: {filteredData.length}</b>
      </Space>

      <Table
      className="compact-antd-table"
        rowKey="name"
        columns={columns}
        dataSource={filteredData}
        bordered
        pagination={false}
        scroll={{ y: '70vh' }}
        rowSelection={{
          columnWidth: '2%',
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

      {selectedName && mode === "edit" && (
        <KaizenFormModal
          mode="edit"
          name={selectedName}
          onClose={() => {
            setSelectedName(null);
            setMode("");
          }}
          onSuccess={fetchData}
        />
      )}
    </div>
  );
};

export default Approve;
