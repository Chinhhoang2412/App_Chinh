import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

import { Table, DatePicker, Input, Tag } from "antd";
import dayjs from "dayjs";

const DaGiao = () => {
  const [data, setData] = useState([]);
  const [filterNoiGiaoNhan, setFilterNoiGiaoNhan] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
      .toISOString()
      .split("T")[0];
  });

  const fetchData = async (date) => {
    const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.dangkyxe.get_xe_ra?ngay_vao=${date}`;
    try {
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();
      if (result.message) {
        const sortedData = result.message.sort((a, b) => {
          const timeToSeconds = (timeStr) => {
            if (!timeStr) return Number.MAX_VALUE;
            const [hh, mm, ss] = timeStr.split(":").map(Number);
            return hh * 3600 + mm * 60 + ss;
          };
          return timeToSeconds(a.tg_vao_dk) - timeToSeconds(b.tg_vao_dk);
        });
        setData(sortedData);
      } else {
        setData([]);
      }
    } catch (error) {
      console.error(error);
      toast.error("Lỗi khi lấy dữ liệu!");
    }
  };

  useEffect(() => {
    fetchData(selectedDate);
  }, [selectedDate]);

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
  };

  const normalizeTime = (t) => {
    if (!t) return null;
    let parts = t.split(":");
    if (parts.length < 3) return null;
    if (parts[0].length === 1) parts[0] = "0" + parts[0]; // thêm số 0
    return parts.join(":");
  };

  const getLogMessage = (item) => {
    let logs = [];

    const name = item.noi_giao_nhan?.toLowerCase() || "";
    if (!item.tg_ra || !item.gio_giao_hang) return "";

    const tgRaClean = normalizeTime(item.tg_ra?.split(".")[0]);
    const gioClean = normalizeTime(item.gio_giao_hang?.split(".")[0]);

    if (!tgRaClean || !gioClean) return "";

    const tgRa = new Date(`${selectedDate}T${tgRaClean}`);
    const gioGiao = new Date(`${selectedDate}T${gioClean}`);

    if (isNaN(tgRa.getTime()) || isNaN(gioGiao.getTime())) return "";

    const diffMinutes = (gioGiao - tgRa) / 60000;

    if (name.includes("quế võ")) {
      const limit = 90;
      if (diffMinutes < limit)
        logs.push(`Giao chậm ${Math.round(limit - diffMinutes)} phút`);
    }

    if (name.includes("thăng long")) {
      const limit = 30;
      if (diffMinutes < limit)
        logs.push(`Giao chậm ${Math.round(limit - diffMinutes)} phút`);
    }

    return logs.join(" | ");
  };

  const filteredData = data.filter((item) => {
    const matchNoiGiaoNhan =
      filterNoiGiaoNhan === "" ||
      item.noi_giao_nhan
        ?.toLowerCase()
        .includes(filterNoiGiaoNhan.toLowerCase());

    return matchNoiGiaoNhan;
  });

  const splitNoiGiaoNhan = (text) => {
    if (!text) return { place: "", lot: "" };

    const upper = text.toUpperCase();
    const index = upper.indexOf("LOT");

    if (index === -1) {
      return { place: text.trim(), lot: "" };
    }

    const place = text.slice(0, index).trim();
    const lot = text.slice(index).trim(); // LOT 12, LOT 13

    return { place, lot };
  };

  const getNguyenNhan = (item) => {
    if (!item.tg_vao || !item.tg_vao_dk) return "";

    const cleanDK = normalizeTime(item.tg_vao_dk.split(".")[0]);
    const cleanTT = normalizeTime(item.tg_vao.split(".")[0]);
    if (!cleanDK || !cleanTT) return "";

    const dk = new Date(`${selectedDate}T${cleanDK}`);
    const tt = new Date(`${selectedDate}T${cleanTT}`);

    if (isNaN(dk.getTime()) || isNaN(tt.getTime())) return "";

    const diff = (tt - dk) / 60000; // phút

    if (diff > 0) {
      return `Xe vào chậm ${Math.round(diff)} phút`;
    }

    return "";
  };

  return (
    <div>
      {/* FILTER */}
      <div className="mb-4 flex flex-wrap items-end gap-4">
        <div>
          <label className="font-semibold">Chọn ngày</label>
          <DatePicker
            value={dayjs(selectedDate)}
            onChange={(d) => handleDateChange(d.format("YYYY-MM-DD"))}
          />
        </div>

        <div>
          <label className="font-semibold">Nơi giao/nhận</label>
          <Input
            value={filterNoiGiaoNhan}
            onChange={(e) => setFilterNoiGiaoNhan(e.target.value)}
            placeholder="Lọc nơi giao/nhận"
            style={{ width: 200 }}
          />
        </div>

        <Tag color="blue">Tổng: {filteredData.length}</Tag>
      </div>

      {/* TABLE */}
      <Table
        className="compact-antd-table"
        rowKey={(record, index) => index}
        dataSource={filteredData}
        pagination={false}
        scroll={{ y: "75vh",}}
        columns={[
          {
            title: "STT",
            render: (_, __, index) => index + 1,
            align: "center",
            width: "5%",
          },
          {
            title: "Nơi giao/nhận",
            render: (_, record) => splitNoiGiaoNhan(record.noi_giao_nhan).place,
          },
          {
            title: "LOT",
            render: (_, record) => splitNoiGiaoNhan(record.noi_giao_nhan).lot,
          },
          { title: "TG vào dự kiến", dataIndex: "tg_vao_dk" },
          { title: "TG vào thực tế", dataIndex: "tg_vao" },
          { title: "SL dự kiến", dataIndex: "sl_dk" },
          { title: "SL thực tế", dataIndex: "so_luong_ra" },
          { title: "TG ra", dataIndex: "tg_ra" },
          { title: "Giờ giao", dataIndex: "gio_giao_hang" },
          {
            title: "Ghi chú",
            render: (_, record) => (
              <span style={{ color: "red" }}>{getLogMessage(record)}</span>
            ),
          },
          {
            title: "Nguyên nhân",
            render: (_, record) => (
              <span style={{ color: "#1677ff" }}>{getNguyenNhan(record)}</span>
            ),
          },
        ]}
      />
    </div>
  );
};

export default DaGiao;
