import React, { useEffect, useState } from "react";
import { Table, DatePicker, Input, Button, Tag, Space } from "antd";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import { render } from "react-dom";

const ChuaGiao = () => {
  const [data, setData] = useState([]);
  const [filterNoiGiaoNhan, setFilterNoiGiaoNhan] = useState("");

  const [selectedDate, setSelectedDate] = useState(dayjs());

  // ================= FETCH =================
  const fetchData = async (date) => {
    const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.dangkyxe.get_xe_vao?ngay_vao=${date}`;

    try {
      const response = await fetch(apiUrl, {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      });

      const result = await response.json();

      if (result.message) {
        const sorted = result.message.sort((a, b) => {
          const toSec = (t) =>
            t
              ? t
                  .split(":")
                  .reduce((acc, v, i) => acc + v * [3600, 60, 1][i], 0)
              : 999999;
          return toSec(a.tg_vao_dk) - toSec(b.tg_vao_dk);
        });

        setData(sorted);
      } else setData([]);
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi lấy dữ liệu!");
    }
  };

  useEffect(() => {
    fetchData(selectedDate.format("YYYY-MM-DD"));
  }, [selectedDate]);

  // ================= ACTION =================
  const handleAction = async (itemName) => {
    if (!window.confirm("Xác nhận đã chuẩn bị xong?")) return;

    const now = dayjs().format("HH:mm:ss");

    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/Dang Ky Xe/${itemName}`,
        {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            prepare: 1,
            pre_actual: now,
          }),
        }
      );

      const result = await res.json();

      if (result.data) {
        toast.success("Cập nhật thành công!");
        fetchData(selectedDate.format("YYYY-MM-DD"));
      } else {
        toast.error("Thất bại!");
      }
    } catch (err) {
      toast.error("Lỗi!");
    }
  };

  // ================= UTIL =================
  const splitNoiGiaoNhan = (text) => {
    if (!text) return { place: "", lot: "" };
    const idx = text.toUpperCase().indexOf("LOT");
    return idx === -1
      ? { place: text, lot: "" }
      : { place: text.slice(0, idx), lot: text.slice(idx) };
  };

  const getLogMessage = (item) => {
    const now = dayjs();
    let logs = [];

    if (!item.prepare && item.tg_vao_dk) {
      const diff = dayjs(
        `${selectedDate.format("YYYY-MM-DD")} ${item.tg_vao_dk}`
      ).diff(now, "minute");
      if (diff < 0) logs.push(`Muộn ${Math.abs(diff)} phút`);
    }

    return logs.join(" | ");
  };

  // ================= FILTER =================
  const filteredData = data.filter((item) =>
    item.noi_giao_nhan?.toLowerCase().includes(filterNoiGiaoNhan.toLowerCase())
  );

  // ================= TABLE =================
  const columns = [
    {
      title: "STT",
      dataIndex: "stt",
      render: (_, __, index) => index + 1,
      align: "center",
      width: "5%",
    },
    {
      title: "Nơi giao/nhận",
      render: (_, record) => splitNoiGiaoNhan(record.noi_giao_nhan).place,
      width: "20%",
    },
    {
      title: "LOT",
      render: (_, record) => splitNoiGiaoNhan(record.noi_giao_nhan).lot,
      width: "10%",
    },
    { title: "TG vào", dataIndex: "tg_vao_dk", width: "15%", align: "center" },
    { title: "Số lượng", dataIndex: "sl_dk", width: "10%", align: "center" },
    {
      title: "Giờ giao",
      dataIndex: "gio_giao_hang",
      width: "15%",
      align: "center",
    },
    {
      title: "Tình trạng",
      render: (_, record) => (
        <Button
          type={record.prepare ? "primary" : "default"}
          style={
            record.prepare
              ? {
                  backgroundColor: "#52c41a",
                  borderColor: "#52c41a",
                  color: "#fff",
                }
              : {
                  backgroundColor: "#faad14",
                  borderColor: "#faad14",
                  color: "#fff",
                }
          }
          disabled={record.prepare}
          onClick={() => handleAction(record.name)}
        >
          {record.prepare ? "OK" : "Pending"}
        </Button>
      ),
      width: "15%",
    },
    {
      title: "Ghi chú",
      render: (_, record) => (
        <span style={{ color: "red" }}>{getLogMessage(record)}</span>
      ),
      width: "10%",
    },
  ];

  return (
    <div>
      {/* FILTER */}
      <div className="mb-4 flex flex-wrap gap-4 items-end">
        <div>
          <label>Ngày</label>
          <DatePicker
            value={selectedDate}
            onChange={(d) => setSelectedDate(d)}
          />
        </div>

        <div>
          <label>Nơi giao/nhận</label>
          <Input
            value={filterNoiGiaoNhan}
            onChange={(e) => setFilterNoiGiaoNhan(e.target.value)}
          />
        </div>

        <div>
          <Tag color="blue">Tổng: {filteredData.length}</Tag>
        </div>
      </div>

      {/* TABLE */}
      <Table
        className="compact-antd-table"
        rowKey="name"
        columns={columns}
        dataSource={filteredData}
        pagination={false}
        scroll={{ y: "70vh" }}
      />
    </div>
  );
};

export default ChuaGiao;
