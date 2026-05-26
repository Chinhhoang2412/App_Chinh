import React, { useEffect, useState } from "react";
import ChitietKz from "../Crud/ChitietKz";
import * as XLSX from "xlsx";

const TongHop = () => {
  const [data, setData] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedName, setSelectedName] = useState(null);
  const [boPhanFilter, setBoPhanFilter] = useState("");
  const [maNvFilter, setMaNvFilter] = useState("");
  const [phongBanFilter, setPhongBanFilter] = useState("");
  const [rankFilter, setRankFilter] = useState("");
  const [chuDeFilter, setChuDeFilter] = useState("");

  useEffect(() => {
    const now = new Date();
    const firstDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    ).toLocaleDateString("en-CA");
    const today = now.toLocaleDateString("en-CA");
    setFromDate(firstDay);
    setToDate(today);
  }, []);

  useEffect(() => {
    if (fromDate && toDate) {
      fetchData();
    }
  }, [fromDate, toDate]);

  const fetchData = async () => {
    const filters = JSON.stringify([
      ["ngay", ">=", fromDate],
      ["ngay", "<=", toDate],
      ["kz_duyet", "=", "Duyệt"],
    ]);

    const fields = JSON.stringify([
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
      "giam_chi_phi",
      "giam_time",
      "giam_nhan_su",
      "giam_dien_tich",
      "loi_ich",
      "ma_khuon",
      "ma_sp",
      "kz_duyet",
      "done",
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

  const getTienThuong = (rank) => {
    switch (rank?.toUpperCase()) {
      case "A":
        return 20000;
      case "B":
        return 40000;
      case "C":
        return 80000;
      case "D":
        return 150000;
      case "E":
        return 300000;
      case "SA":
        return 500000;
      case "SB":
        return 1000000;
      case "SC":
        return 1500000;
      case "SD":
        return 2000000;
      case "SE":
        return ">2000000";
      default:
        return 0;
    }
  };

  const exportToExcel = () => {
    if (filteredData.length === 0) return;

    const worksheetData = filteredData.map((item) => ({
      Ngày: item.ngay,
      "Mã NV": item.ma_nv,
      "Họ tên": item.ho_ten,
      "Bộ phận": item.bo_phan,
      "Phòng ban": item.phong_ban,
      "Chủ đề": item.chu_de,
      Done: item.done === 1 ? "Đã" : "Chưa",
      "Mã khuôn/Vị trí": item.ma_khuon,
      "Mã SP/Mã NVL": item.ma_sp,
      "Giảm nhân sự": item.giam_nhan_su,
      "Giảm chi phí (vnđ)": item.giam_chi_phi,
      "Giảm thời gian (h)": item.giam_time,
      "Giảm diện tích (m2)": item.giam_dien_tich,
      "Lợi ích khác": item.loi_ich,
      "Tổng điểm": item.total,
      Rank: item.rank,
      "Tiền thưởng (vnđ)": getTienThuong(item.rank),
      "Phân loại": item.hieu_qua,
      "Trạng thái": item.kz_duyet === "Duyệt" ? "Đã kiểm tra" : item.kz_duyet,
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Kaizen");
    XLSX.writeFile(workbook, `Kaizen_${fromDate}_to_${toDate}.xlsx`);
  };

  const filteredData = data.filter((item) => {
    const matchMaNv =
      maNvFilter.trim() === "" ||
      item.ma_nv?.toLowerCase().includes(maNvFilter.toLowerCase());
    const matchBoPhan =
      boPhanFilter.trim() === "" ||
      item.bo_phan?.toLowerCase().includes(boPhanFilter.toLowerCase());
    const matchPhongBan =
      phongBanFilter.trim() === "" ||
      item.phong_ban?.toLowerCase().includes(phongBanFilter.toLowerCase());
    const matchRank =
      rankFilter.trim() === "" ||
      item.rank?.toLowerCase().includes(rankFilter.toLowerCase());
    const matchChuDe =
      chuDeFilter.trim() === "" ||
      item.chu_de?.toLowerCase().includes(chuDeFilter.toLowerCase());
    return matchMaNv && matchBoPhan && matchPhongBan && matchRank && matchChuDe;
  });

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-4 items-center">
        <label>Từ:</label>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <label>Đến:</label>
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <input
          type="text"
          placeholder="Mã NV"
          value={maNvFilter}
          onChange={(e) => setMaNvFilter(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <input
          type="text"
          placeholder="Bộ phận"
          value={boPhanFilter}
          onChange={(e) => setBoPhanFilter(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <input
          type="text"
          placeholder="Phòng ban"
          value={phongBanFilter}
          onChange={(e) => setPhongBanFilter(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <input
          type="text"
          placeholder="Rank"
          value={rankFilter}
          onChange={(e) => setRankFilter(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <input
          type="text"
          placeholder="Chủ đề"
          value={chuDeFilter}
          onChange={(e) => setChuDeFilter(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <button
          onClick={exportToExcel}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
        >
          Xuất Excel
        </button>
        <div className="font-semibold">Tổng: {filteredData.length}</div>
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-black p-2">STT</th>
            <th className="border border-black p-2">Ngày</th>
            <th className="border border-black p-2">Mã NV</th>
            <th className="border border-black p-2">Họ tên</th>
            <th className="border border-black p-2">Bộ phận</th>
            <th className="border border-black p-2">Phòng ban</th>
            <th className="border border-black p-2">Chủ đề</th>
            <th className="border border-black p-2">Đã thực hiện</th>
            <th className="border border-black p-2">Mã khuôn/Vị trí</th>
            <th className="border border-black p-2">Mã SP/Mã NVL</th>
            <th className="border border-black p-2">Giảm nhân sự </th>
            <th className="border border-black p-2">Giảm chi phí (vnđ)</th>
            <th className="border border-black p-2">Giảm thời gian (h)</th>
            <th className="border border-black p-2">Giảm diện tích (m2)</th>
            <th className="border border-black p-2">Lợi ích khác</th>
            <th className="border border-black p-2">Tổng điểm</th>
            <th className="border border-black p-2">Rank</th>
            <th className="border border-black p-2">Tiền thưởng</th>
            <th className="border border-black p-2">Phân loại</th>
            <th className="border border-black p-2">Trạng thái</th>
            <th className="border border-black p-2">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.length > 0 ? (
            filteredData.map((item, index) => (
              <tr key={item.name}>
                <td className="border border-black p-2">{index + 1}</td>
                <td className="border border-black p-2">{item.ngay}</td>
                <td className="border border-black p-2">{item.ma_nv}</td>
                <td className="border border-black p-2">{item.ho_ten}</td>
                <td className="border border-black p-2">{item.bo_phan}</td>
                <td className="border border-black p-2">{item.phong_ban}</td>
                <td className="border border-black p-2">{item.chu_de}</td>
                <td className="border border-black p-2">
                  {item.done === 1 ? "Đã" : "Chưa"}
                </td>
                <td className="border border-black p-2">{item.ma_khuon}</td>
                <td className="border border-black p-2">{item.ma_sp}</td>
                <td className="border border-black p-2">{item.giam_nhan_su}</td>
                <td className="border border-black p-2">
                  {item.giam_chi_phi.toLocaleString()}
                </td>
                <td className="border border-black p-2">{item.giam_time}</td>
                <td className="border border-black p-2">
                  {item.giam_dien_tich}
                </td>
                <td className="border border-black p-2">{item.loi_ich}</td>
                <td className="border border-black p-2">{item.total}</td>
                <td className="border border-black p-2">{item.rank}</td>
                <td className="border border-black p-2">
                  {getTienThuong(item.rank).toLocaleString()}
                </td>
                <td className="border border-black p-2">{item.hieu_qua}</td>
                <td className="border border-black p-2">
                  {item.kz_duyet === "Duyệt" ? "Đã kiểm tra" : item.kz_duyet}
                </td>
                <td className="border border-black p-2">
                  <button
                    onClick={() => setSelectedName(item.name)}
                    className="text-blue-600 underline"
                  >
                    Xem
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="16" className="text-center p-4">
                Không có dữ liệu
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {selectedName && (
        <ChitietKz name={selectedName} onClose={() => setSelectedName(null)} />
      )}
    </div>
  );
};

export default TongHop;
