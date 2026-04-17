import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

const ListDangKy = ({ setCount }) => {
  const [data, setData] = useState([]);
  const [filterDonVi, setFilterDonVi] = useState("");
  const [filterNoiGiaoNhan, setFilterNoiGiaoNhan] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => {
  return new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];
});

  const fetchData = async (date) => {
    const apiUrl = `https://apps.htmp.vn:444/api/resource/Dang Ky Xe/?limit=1000&fields=["name","lot_cvn","chua_cho_vao","don_vi_chu_quan","noi_giao_nhan","tai_trong","bien_so_xe","ho_ten_lai_xe","tg_dk","tg_vao_dk","so_luong_vao","loai_hang_vao"]&filters=[["ngay_vao","=","${date}"],["trang_thai","=","Đã đăng ký"]]`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-Type": "application/json",
      },
    });
    const result = await response.json();
    if (result.data) {
      const sortedData = result.data.sort((a, b) => {
        const timeToSeconds = (timeStr) => {
          if (!timeStr) return Number.MAX_VALUE; // nếu null thì đẩy xuống cuối
          const [hh, mm, ss] = timeStr.split(":").map(Number);
          return hh * 3600 + mm * 60 + ss;
        };

        return timeToSeconds(a.tg_vao_dk) - timeToSeconds(b.tg_vao_dk);
      });
      setData(sortedData);
      setCount(sortedData.length);
    } else {
      setData([]);
      setCount(0);
    }
  };
  useEffect(() => {
    fetchData(selectedDate);
  }, [selectedDate]);

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
  };

  const handleToggleCheckbox = async (item) => {
    const newValue = item.chua_cho_vao === 1 ? 0 : 1;

    const response = await fetch(
      `https://apps.htmp.vn:444/api/resource/Dang Ky Xe/${item.name}`,
      {
        method: "PUT",
        headers: {
          Authorization: `token 422e900aa1fee43:d0cc88ed0f4c948`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          data: {
            chua_cho_vao: newValue,
          },
        }),
      }
    );

    if (response.ok) {
      fetchData(selectedDate);
    } else {
      toast.error("Không thể cập nhật checkbox, thử lại sau.");
    }
  };

  const handleVao = async (item) => {
    const now = new Date();
    const tg_vao = now.toTimeString().substring(0, 5);
    const tg_dk = item.tg_dk || "00:00";

    const [dkHours, dkMinutes] = tg_dk.split(":").map(Number);
    const [vaoHours, vaoMinutes] = tg_vao.split(":").map(Number);

    const dkTotal = dkHours * 60 + dkMinutes;
    const vaoTotal = vaoHours * 60 + vaoMinutes;
    const choPhut = vaoTotal - dkTotal;
    const tg_cho = `${Math.floor(choPhut / 60)
      .toString()
      .padStart(2, "0")}:${(choPhut % 60).toString().padStart(2, "0")}`;

    const employee = JSON.parse(localStorage.getItem("employee")) || {};
    const bv_vao = employee.ho_va_ten || "Chưa đăng nhập";

    const payload = {
      tg_vao: tg_vao,
      tg_cho: tg_cho,
      bv_vao: bv_vao,
      trang_thai: "Đã vào",
    };

    const response = await fetch(
      `https://apps.htmp.vn:444/api/resource/Dang Ky Xe/${item.name}`,
      {
        method: "PUT",
        headers: {
          Authorization: `token 422e900aa1fee43:d0cc88ed0f4c948`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ data: payload }),
      }
    );

    if (response.ok) {
      toast.success("Xe đã vào !");
      fetchData(selectedDate);
    } else {
      toast.error("Có lỗi xảy ra, vui lòng thử lại !");
    }
  };

  return (
    <div className="">
      <div className="mb-4 flex items-center gap-2">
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
          <label className="font-semibold">Đơn vị:</label>
          <input
            type="text"
            value={filterDonVi}
            onChange={(e) => setFilterDonVi(e.target.value)}
            className="border p-1 w-1/2 rounded"
            placeholder="Lọc đơn vị"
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
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300 text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-2 py-1">Đơn vị vận chuyển</th>
              <th className="border px-2 py-1">Nơi giao/nhận</th>

              <th className="border px-2 py-1">Tải trọng</th>
              <th className="border px-2 py-1">Biển số</th>
              <th className="border px-2 py-1">Tài xế</th>
              <th className="border px-2 py-1">Lot giờ CVN</th>
              <th className="border px-2 py-1">TG vào dự kiến</th>
              <th className="border px-2 py-1">TG đăng ký</th>
              <th className="border px-2 py-1">Loại hàng vào</th>
              <th className="border px-2 py-1">Số lượng</th>
              <th className="border px-2 py-1">Chưa cho vào</th>
              <th className="border px-2 py-1">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data
                .filter(
                  (item) =>
                    item.don_vi_chu_quan
                      ?.toLowerCase()
                      .includes(filterDonVi.toLowerCase()) &&
                    item.noi_giao_nhan
                      ?.toLowerCase()
                      .includes(filterNoiGiaoNhan.toLowerCase())
                )
                .map((item, index) => {
                  const isDisabled = item.chua_cho_vao === 1; // ✅ Tại đây được phép khai báo biến

                  return (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border px-2 py-1">
                        {item.don_vi_chu_quan || ""}
                      </td>
                      <td className="border px-2 py-1">
                        {item.noi_giao_nhan || ""}
                      </td>

                      <td className="border px-2 py-1">
                        {item.tai_trong || ""}
                      </td>
                      <td className="border px-2 py-1">
                        {item.bien_so_xe || ""}
                      </td>
                      <td className="border px-2 py-1">
                        {item.ho_ten_lai_xe || ""}
                      </td>
                      <td className="border px-2 py-1">{item.lot_cvn || ""}</td>
                      <td className="border px-2 py-1">{item.tg_vao_dk || ""}</td>
                      <td className="border px-2 py-1">{item.tg_dk || ""}</td>
                      <td className="border px-2 py-1">
                        {item.loai_hang_vao || ""}
                      </td>
                      <td className="border px-2 py-1">
                        {item.so_luong_vao || ""}
                      </td>
                      <td className="border px-2 py-1 text-center">
                        <input
                          type="checkbox"
                          checked={isDisabled}
                          onChange={() => handleToggleCheckbox(item)}
                        />
                      </td>
                      <td className="border p-2">
                        <button
                          onClick={() => handleVao(item)}
                          className={`${
                            isDisabled
                              ? "bg-gray-300 cursor-not-allowed"
                              : "bg-yellow-500 hover:bg-yellow-600"
                          } text-white p-2 rounded w-full`}
                          disabled={isDisabled}
                        >
                          Cho vào
                        </button>
                      </td>
                    </tr>
                  );
                })
            ) : (
              <tr>
                <td className="border px-2 py-2 text-center" colSpan="13">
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

export default ListDangKy;
