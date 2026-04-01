import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const gioiHanThoiGian = {
  "Xe đến trả vỏ và lấy hàng": [
    { min: 0, max: 3.5, limit: 30 },
    { min: 3.5, max: 5, limit: 40 },
    { min: 5, max: 7, limit: 50 },
    { min: 7, max: 10, limit: 60 },
  ],
  "Xe đến lấy hàng": [
    { min: 0, max: 3.5, limit: 20 },
    { min: 3.5, max: 5, limit: 23 },
    { min: 5, max: 7, limit: 30 },
    { min: 7, max: 10, limit: 37 },
  ],
  "Xe đến giao hàng": [
    { min: 0, max: 3.5, limit: 19 },
    { min: 3.5, max: 5, limit: 21 },
    { min: 5, max: 7, limit: 25 },
    { min: 7, max: 10, limit: 29 },
  ],
  "Xe giao nhựa": [
    { min: 0, max: 3.5, limit: 33 },
    { min: 3.5, max: 5, limit: 41 },
    { min: 5, max: 7, limit: 57 },
    { min: 7, max: 10, limit: 72 },
  ],
  "Xe gia công": [
    { min: 0, max: 3.5, limit: 34 },
    { min: 3.5, max: 5, limit: 39 },
    { min: 5, max: 7, limit: 50 },
    { min: 7, max: 10, limit: 61 },
  ],
};

const ListVao = ({ setCount }) => {
  const [data, setData] = useState([]);
  const [filterDonVi, setFilterDonVi] = useState("");
  const [filterNoiGiaoNhan, setFilterNoiGiaoNhan] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
      .toISOString()
      .split("T")[0];
  });
  const navigate = useNavigate();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick((prev) => prev + 1);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const fetchData = async (date) => {
    const apiUrl = `https://apps.htmp.vn:444/api/resource/Dang Ky Xe/?limit=1000&fields=["name","don_vi_chu_quan","noi_giao_nhan","tai_trong","bien_so_xe","ho_ten_lai_xe","tg_vao","tg_vao_dk","so_luong_vao","loai_hang_vao","muc_dich"]&filters=[["ngay_vao","=","${date}"],["trang_thai","=","Đã vào"]]`;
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

        return timeToSeconds(a.tg_vao) - timeToSeconds(b.tg_vao);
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

  const getRowColor = (item) => {
    const { tg_vao, tai_trong, muc_dich } = item;
    if (!tg_vao || !tai_trong || !muc_dich) return "";

    const taiTrong = parseFloat(tai_trong);
    const quyDinh = gioiHanThoiGian[muc_dich.trim()];
    if (!quyDinh) return "";

    const muc = quyDinh.find((q) => taiTrong > q.min && taiTrong <= q.max);
    if (!muc) return "";

    const [h, m] = tg_vao.split(":").map(Number);
    const vao = new Date();
    vao.setHours(h, m, 0, 0);

    const now = new Date();
    const diffMin = Math.floor((now - vao) / 60000);

    if (diffMin > muc.limit) return "bg-red-500";
    if (diffMin >= muc.limit - 5) return "bg-yellow-200";
    return "";
  };

  const getThoiGianDaO = (tg_vao) => {
    if (!tg_vao) return "";
    const [hours, minutes, seconds = 0] = tg_vao.split(":").map(Number);
    const now = new Date();
    const vaoDate = new Date(now);
    vaoDate.setHours(hours, minutes, seconds, 0);

    const diffMs = now - vaoDate;
    if (diffMs < 0) return "Chưa vào";

    const totalSeconds = Math.floor(diffMs / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);

    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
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
              <th className="border px-2 py-1">Mục đích</th>

              <th className="border px-2 py-1">Biển số</th>
              <th className="border px-2 py-1">Họ tên lái xe</th>
              <th className="border px-2 py-1">TG vào dự kiến</th>
              <th className="border px-2 py-1">TG vào</th>
              <th className="border px-2 py-1">TG đã ở</th>
              <th className="border px-2 py-1">Loại hàng vào</th>
              <th className="border px-2 py-1">Số lượng</th>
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
                .map((item, index) => (
                  <tr key={index} className={`${getRowColor(item)}`}>
                    <td className="border px-2 py-1">
                      {item.don_vi_chu_quan || ""}
                    </td>
                    <td className="border px-2 py-1">
                      {item.noi_giao_nhan || ""}
                    </td>
                    <td className="border px-2 py-1">{item.tai_trong || ""}</td>
                    <td className="border px-2 py-1">{item.muc_dich || ""}</td>

                    <td className="border px-2 py-1">
                      {item.bien_so_xe || ""}
                    </td>
                    <td className="border px-2 py-1">
                      {item.ho_ten_lai_xe || ""}
                    </td>
                    <td className="border px-2 py-1">{item.tg_vao_dk || ""}</td>
                    <td className="border px-2 py-1">{item.tg_vao || ""}</td>
                    <td className="border px-2 py-1">
                      {getThoiGianDaO(item.tg_vao)}
                    </td>
                    <td className="border px-2 py-1">
                      {item.loai_hang_vao || ""}
                    </td>
                    <td className="border px-2 py-1">
                      {item.so_luong_vao || ""}
                    </td>

                    <td className="border p-2">
                      <button
                        onClick={() => navigate(`/xe-ra/${item.name}`)}
                        className="bg-green-500 text-white p-2 rounded w-full"
                      >
                        Cho ra
                      </button>
                    </td>
                  </tr>
                ))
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

export default ListVao;
