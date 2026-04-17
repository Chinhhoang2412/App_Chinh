import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const ListKeHoach = ({ setCount }) => {
  const [data, setData] = useState([]);
  const [filterDonVi, setFilterDonVi] = useState("");
  const [filterNoiGiaoNhan, setFilterNoiGiaoNhan] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
      .toISOString()
      .split("T")[0];
  });
  const navigate = useNavigate();

  const fetchData = async (date) => {
    const apiUrl = `https://apps.htmp.vn:444/api/resource/Dang Ky Xe/?limit=1000&fields=["name","ngay_vao","lot_cvn","don_vi_chu_quan","noi_giao_nhan","sl_dk","tg_vao_dk","tg_ra_dk","tai_trong","bien_so_xe","ho_ten_lai_xe","tg_dk","trang_thai"]&filters=[["ngay_vao","=","${date}"],["trang_thai","=","Chưa đăng ký"]]`;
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
              {/* <th className="border px-2 py-1">Ngày vào</th> */}
              <th className="border px-2 py-1">Đơn vị vận chuyển</th>
              <th className="border px-2 py-1">Nơi giao/nhận</th>
              <th className="border px-2 py-1">Lot giờ CVN</th>
              <th className="border px-2 py-1">TG vào dự kiến</th>
              <th className="border px-2 py-1">Tải trọng</th>
              <th className="border px-2 py-1">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {(() => {
              const filtered = data.filter(
                (item) =>
                  item.don_vi_chu_quan
                    ?.toLowerCase()
                    .includes(filterDonVi.toLowerCase()) &&
                  item.noi_giao_nhan
                    ?.toLowerCase()
                    .includes(filterNoiGiaoNhan.toLowerCase())
              );

              if (filtered.length === 0) {
                return (
                  <tr>
                    <td className="border px-2 py-2 text-center" colSpan="13">
                      Không có dữ liệu
                    </td>
                  </tr>
                );
              }

              const extractLocationAndLot = (str) => {
                if (!str) return { location: "", lot: Number.MAX_VALUE };
                const match = str.match(/(.*?)\s+LOT\s*(\d+)/i);
                if (match) {
                  return {
                    location: match[1].trim().toUpperCase(),
                    lot: parseInt(match[2], 10),
                  };
                }
                return { location: str.toUpperCase(), lot: Number.MAX_VALUE };
              };

              const compareNoiGiaoNhan = (a, b) => {
                const aParsed = extractLocationAndLot(a);
                const bParsed = extractLocationAndLot(b);

                const locationCompare = aParsed.location.localeCompare(
                  bParsed.location
                );
                if (locationCompare !== 0) return locationCompare;

                return aParsed.lot - bParsed.lot;
              };

              const timeToSeconds = (timeStr) => {
                if (!timeStr) return Number.MAX_VALUE;
                const [hh, mm, ss] = timeStr.split(":").map(Number);
                return hh * 3600 + mm * 60 + ss;
              };

              const sorted = filtered.sort((a, b) => {
                const cmp1 = a.don_vi_chu_quan.localeCompare(b.don_vi_chu_quan);
                if (cmp1 !== 0) return cmp1;

                const cmp2 = compareNoiGiaoNhan(
                  a.noi_giao_nhan,
                  b.noi_giao_nhan
                );
                if (cmp2 !== 0) return cmp2;

                return timeToSeconds(a.tg_vao_dk) - timeToSeconds(b.tg_vao_dk);
              });

              return sorted.map((item) => (
                <tr key={item.name} className="hover:bg-gray-50">
                  <td className="border px-2 py-1">{item.don_vi_chu_quan}</td>
                  <td className="border px-2 py-1">{item.noi_giao_nhan}</td>
                  <td className="border px-2 py-1">{item.lot_cvn}</td>
                  <td className="border px-2 py-1">{item.tg_vao_dk}</td>
                  <td className="border px-2 py-1">{item.tai_trong}</td>
                  <td className="border p-2">
                    <button
                      onClick={() => navigate(`/dk-xe/${item.name}`)}
                      className="bg-blue-500 text-white p-2 rounded w-full"
                    >
                      Đăng ký
                    </button>
                  </td>
                </tr>
              ));
            })()}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ListKeHoach;
