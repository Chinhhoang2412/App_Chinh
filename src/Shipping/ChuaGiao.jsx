import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

const ChuaGiao = () => {
  const [data, setData] = useState([]);
  const [filterDonVi, setFilterDonVi] = useState("");
  const [filterNoiGiaoNhan, setFilterNoiGiaoNhan] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
      .toISOString()
      .split("T")[0];
  });

  const fetchData = async (date) => {
    const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.dangkyxe.get_xe_vao?ngay_vao=${date}`;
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

  // Hàm PUT API
  const handleAction = async (itemName, actionType) => {
    const confirm = window.confirm(
      "Bạn có chắc chắn xác nhận đã chuẩn bị xong không?"
    );
    if (!confirm) return;

    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0]; // ISO format để lưu thời gian hiện tại
    const body = { prepare: 1, pre_actual: timeStr };

    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Dang Ky Xe/${itemName}`,
        {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const result = await response.json();
      if (result.data) {
        toast.success("Cập nhật thành công!");
        fetchData(selectedDate); // reload data
      } else {
        toast.error("Cập nhật thất bại!");
      }
    } catch (error) {
      console.error(error);
      toast.error("Lỗi khi cập nhật!");
    }
  };

  const getLogMessage = (item) => {
    const now = new Date();
    let logs = [];

    if (!item.prepare) {
      if (item.tg_vao_dk) {
        const prepareTime = new Date(`${selectedDate}T${item.tg_vao_dk}`);
        const diff = (prepareTime - now) / 60000;

        if (diff < 0) {
          logs.push(`⏳ Chuẩn bị muộn ${Math.abs(Math.round(diff))} phút`);
        }
      }
    }

    if (item.prepare) {
      let limit = 0;
      const name = item.noi_giao_nhan?.toLowerCase() || "";

      if (name.includes("quế võ")) limit = 90;
      if (name.includes("thăng long")) limit = 30;

      if (limit > 0 && item.gio_giao_hang) {
        const deliTime = new Date(`${selectedDate}T${item.gio_giao_hang}`);
        const diff = (deliTime - now) / 60000;

        if (diff < limit) {
          logs.push(`Chậm giao hàng ${Math.round(limit - diff)} phút`);
        }
      }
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

  return (
    <div className="">
      <div className="mb-4 flex justify-between items-center p-2 gap-2">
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
        <div className="font-semibold text-blue-600">
          Tổng: {filteredData.length}
        </div>
      </div>

      <div className="overflow-x-auto max-h-[100vh]">
        <table className="min-w-full border border-gray-300 text-xl">
          <thead className="sticky top-0 bg-gray-100 z-20">
            <tr>
              <th className="border border-gray-300 px-2 py-1 ">
                Nơi giao/nhận
              </th>
              <th className="border border-gray-300 px-2 py-1 ">LOT</th>
              <th className="border border-gray-300 px-2 py-1 ">TG vào</th>
              <th className="border border-gray-300 px-2 py-1 ">Số lượng</th>
              <th className="border border-gray-300 px-2 py-1 ">Giờ giao</th>
              <th className="border border-gray-300 px-2 py-1 ">Tình trạng</th>
              <th className="border border-gray-300 px-2 py-1 ">Ghi chú</th>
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
                    {item.sl_dk || ""}
                  </td>
                  <td className="border border-gray-300 px-2 py-1">
                    {item.gio_giao_hang || ""}
                  </td>
                  <td className="border justify-center border-gray-300 px-2 py-1 flex gap-2">
                    <button
                      className={`px-2 py-1 rounded text-white font-bold  ${
                        item.prepare ? "bg-green-500" : "bg-yellow-500"
                      }`}
                      onClick={() => handleAction(item.name, "prepare")}
                      disabled={item.prepare}
                    >
                      {item.prepare ? "OK" : "Pending"}
                    </button>
                  </td>
                  <td className="border text-red-600 border-gray-300 px-2 py-1">
                    {getLogMessage(item)}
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

export default ChuaGiao;
