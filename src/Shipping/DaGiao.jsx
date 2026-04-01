import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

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
    <div className="">
      <div className="mb-4 flex items-center p-2 justify-between gap-2">
        <div className="flex items-center gap-2">
          <label className="font-semibold">Chọn ngày:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={handleDateChange}
            className="border p-1 rounded"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="font-semibold">Nơi giao/nhận:</label>
          <input
            type="text"
            value={filterNoiGiaoNhan}
            onChange={(e) => setFilterNoiGiaoNhan(e.target.value)}
            className="border p-1 w-1/2 rounded"
            placeholder="Lọc nơi giao/nhận"
          />
        </div>
        <div className="text-blue-600 font-semibold">
          Tổng: {filteredData.length}
        </div>
      </div>

      <div className="overflow-x-auto max-h-[100vh]">
        <table className="min-w-full border text-xl border-gray-300">
          <thead className="bg-gray-100 sticky top-0 z-10">
            <tr>
              <th className="border border-gray-300 px-2 py-1">
                Nơi giao/nhận
              </th>
              <th className="border border-gray-300 px-2 py-1">LOT</th>
              <th className="border border-gray-300 px-2 py-1">
                TG vào dự kiến
              </th>
              <th className="border border-gray-300 px-2 py-1">
                TG vào thực tế
              </th>
              <th className="border border-gray-300 px-2 py-1">
                Số lượng dự kiến
              </th>
              <th className="border border-gray-300 px-2 py-1">
                Số lượng thực tế
              </th>
              <th className="border border-gray-300 px-2 py-1">TG ra</th>
              <th className="border border-gray-300 px-2 py-1">Giờ giao</th>
              <th className="border border-gray-300 px-2 py-1">Ghi chú</th>
              <th className="border border-gray-300 px-2 py-1">Nguyên nhân</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  {(() => {
                    const { place, lot } = splitNoiGiaoNhan(item.noi_giao_nhan);
                    return (
                      <>
                        <td className="border px-2 py-1">{place}</td>
                        <td className="border px-2 py-1">{lot}</td>
                      </>
                    );
                  })()}
                  <td className="border border-gray-300 px-2 py-1">
                    {item.tg_vao_dk || ""}
                  </td>
                  <td className="border border-gray-300 px-2 py-1">
                    {item.tg_vao || ""}
                  </td>
                  <td className="border border-gray-300 px-2 py-1">
                    {item.sl_dk || ""}
                  </td>
                  <td className="border border-gray-300 px-2 py-1">
                    {item.so_luong_ra || ""}
                  </td>
                  <td className="border border-gray-300 px-2 py-1">
                    {item.tg_ra || ""}
                  </td>
                  <td className="border border-gray-300 px-2 py-1">
                    {item.gio_giao_hang || ""}
                  </td>
                  <td className="border border-gray-300 text-red-600 px-2 py-1">
                    {getLogMessage(item)}
                  </td>
                  <td className="border border-gray-300 text-blue-600 px-2 py-1">
                    {getNguyenNhan(item)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="border px-2 py-2 text-center" colSpan="6">
                  Không có dữ liệu
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DaGiao;
