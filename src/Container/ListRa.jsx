import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

const ListRa = ({ setCount }) => {
  const [data, setData] = useState([]);
  const [filterDonVi, setFilterDonVi] = useState("");
  const [filterNoiGiaoNhan, setFilterNoiGiaoNhan] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
      .toISOString()
      .split("T")[0];
  });

  const fetchData = async (date) => {
    const apiUrl = `https://apps.htmp.vn:444/api/resource/Dang Ky Xe/?limit=1000&fields=["name","lot_cvn","tg_vao_dk","don_vi_chu_quan","noi_giao_nhan","tai_trong","bien_so_xe","ho_ten_lai_xe","muc_dich","tg_vao","tg_ra","so_phieu","so_luong_vao","so_luong_ra","loai_hang_vao","loai_hang_ra"]&filters=[["ngay_vao","=","${date}"],["trang_thai","=","Đã ra"]]`;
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

  const handleExportExcel = () => {
    if (!data || data.length === 0) {
      toast.warn("Không có dữ liệu để tải");
      return;
    }

    // Lọc theo điều kiện đang nhập
    const exportData = data
      .filter(
        (item) =>
          item.don_vi_chu_quan
            ?.toLowerCase()
            .includes(filterDonVi.toLowerCase()) &&
          item.noi_giao_nhan
            ?.toLowerCase()
            .includes(filterNoiGiaoNhan.toLowerCase())
      )
      .map((item, index) => ({
        STT: index + 1,
        "Đơn vị vận chuyển": item.don_vi_chu_quan || "",
        "Nơi giao/nhận": item.noi_giao_nhan || "",
        "TG vào dự kiến": item.tg_vao_dk || "",
        "Số phiếu": item.so_phieu || "",
        "Tải trọng": item.tai_trong || "",
        "Biển số": item.bien_so_xe || "",
        "Họ tên lái xe": item.ho_ten_lai_xe || "",
        "Mục đích": item.muc_dich || "",
        "TG vào": item.tg_vao || "",
        "Loại hàng (vào)": item.loai_hang_vao || "",
        "Số lượng (vào)": item.so_luong_vao || "",
        "TG ra": item.tg_ra || "",
        "Loại hàng (ra)": item.loai_hang_ra || "",
        "Số lượng (ra)": item.so_luong_ra || "",
      }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Danh sách xe ra");

    XLSX.writeFile(workbook, `Danh_sach_xe_ra_${selectedDate}.xlsx`);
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
        <button
          onClick={handleExportExcel}
          className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
        >
          Tải Excel
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300 text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-2 py-1">Đơn vị vận chuyển</th>
              <th className="border px-2 py-1">Nơi giao/nhận</th>
              <th className="border px-2 py-1">Lot giờ CVN</th>
              <th className="border px-2 py-1">TG vào dự kiến</th>
              <th className="border px-2 py-1">Số phiếu</th>
              <th className="border px-2 py-1">Tải trọng</th>
              <th className="border px-2 py-1">Biển số</th>
              <th className="border px-2 py-1">Họ tên lái xe</th>
              <th className="border px-2 py-1">Mục đích</th>
              <th className="border px-2 py-1">TG vào</th>
              <th className="border px-2 py-1">Loại hàng (vào)</th>
              <th className="border px-2 py-1">Số lượng (vào)</th>
              <th className="border px-2 py-1">TG ra</th>
              <th className="border px-2 py-1">Loại hàng (ra)</th>
              <th className="border px-2 py-1">Số lượng (ra)</th>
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
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="border px-2 py-1">
                      {item.don_vi_chu_quan || ""}
                    </td>
                    
                    <td className="border px-2 py-1">
                      {item.noi_giao_nhan || ""}
                    </td>
                    <td className="border px-2 py-1">
                      {item.lot_cvn || ""}
                    </td>
                    <td className="border px-2 py-1">
                      {item.tg_vao_dk || ""}
                    </td>
                    <td className="border px-2 py-1">{item.so_phieu || ""}</td>
                    <td className="border px-2 py-1">{item.tai_trong || ""}</td>
                    <td className="border px-2 py-1">
                      {item.bien_so_xe || ""}
                    </td>
                    <td className="border px-2 py-1">
                      {item.ho_ten_lai_xe || ""}
                    </td>
                    <td className="border px-2 py-1">{item.muc_dich || ""}</td>
                    <td className="border px-2 py-1">{item.tg_vao || ""}</td>
                    <td className="border px-2 py-1">
                      {item.loai_hang_vao || ""}
                    </td>
                    <td className="border px-2 py-1">
                      {item.so_luong_vao || ""}
                    </td>
                    <td className="border px-2 py-1">{item.tg_ra || ""}</td>
                    <td className="border px-2 py-1">
                      {item.loai_hang_ra || ""}
                    </td>
                    <td className="border px-2 py-1">
                      {item.so_luong_ra || ""}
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

export default ListRa;
