import React, { useEffect, useState } from "react";
import ChitietKz from "../Crud/ChitietKz";
import * as XLSX from "xlsx";

const ApproveBP = () => {
  const [originalData, setOriginalData] = useState([]);
  const [data, setData] = useState([]);
  const [user, setUser] = useState(null);
  const [selectedName, setSelectedName] = useState(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [filterMaNv, setFilterMaNv] = useState("");
  const [filterBoPhan, setFilterBoPhan] = useState("");
  const [filterRank, setFilterRank] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("employee");
    if (stored) {
      setUser(JSON.parse(stored));
    }

    const now = new Date();
    const firstDayDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstDay = firstDayDate.toLocaleDateString("en-CA");
    const today = now.toLocaleDateString("en-CA");

    setFromDate(firstDay);
    setToDate(today);
  }, []);

  useEffect(() => {
    if (user && fromDate && toDate) {
      fetchData();
    }
  }, [user, fromDate, toDate]);

  useEffect(() => {
    const filtered = originalData.filter((item) => {
      const matchMaNv = item.ma_nv
        ?.toLowerCase()
        .includes(filterMaNv.toLowerCase());
      const matchBoPhan = item.bo_phan
        ?.toLowerCase()
        .includes(filterBoPhan.toLowerCase());
      const matchRank = item.rank
        ?.toLowerCase()
        .includes(filterRank.toLowerCase());
      return matchMaNv && matchBoPhan && matchRank;
    });

    setData(filtered);
  }, [originalData, filterMaNv, filterBoPhan, filterRank]);

  const fetchData = async () => {
    const phongBan = user.phong_ban
      ?.replace(/^Phòng\s*/i, "")
      ?.toUpperCase()
      ?.trim();

    const boPhan = user.bo_phan?.toLowerCase().trim();
    let queryFilters = [
      ["ngay", ">=", fromDate],
      ["ngay", "<=", toDate],
      ["tp_duyet", "=", "Duyệt"],
    ];
    
    if (phongBan === "SẢN XUẤT") {
      if (boPhan === "khuôn" || boPhan === "kỹ thuật") {
        queryFilters.push(["phong_ban", "=", boPhan.toUpperCase()]);
      } else {
        queryFilters.push(["phong_ban", "=", phongBan]);
      }
    } else {
      if (boPhan === "bod office & nmd") {
        queryFilters.push(["phong_ban", "=", "NEW MODEL"]);
      } else {
        queryFilters.push(["phong_ban", "=", phongBan]);
      }
    }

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
      "giam_nhan_su",
      "giam_chi_phi",
      "giam_time",
      "giam_dien_tich",
      "loi_ich",
      "approver",
      "tp_duyet",
    ]);

    const response = await fetch(
      `https://apps.htmp.vn:444/api/resource/Kaizen?limit=1000&fields=${fields}&filters=${encodeURIComponent(
        JSON.stringify(queryFilters)
      )}`,
      {
        method: "GET",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
      }
    );

    const result = await response.json();
    const resultData = Array.isArray(result.data) ? result.data : [];
    setOriginalData(resultData);
  };

  const handleExportExcel = () => {
    if (data.length === 0) {
      alert("Không có dữ liệu để xuất");
      return;
    }

    const exportData = data.map((item, index) => ({
      STT: index + 1,
      Ngày: item.ngay,
      "Mã NV": item.ma_nv,
      "Họ tên": item.ho_ten,
      "Bộ phận": item.bo_phan,
      "Phòng ban": item.phong_ban,
      "Chủ đề": item.chu_de,
      Total: item.total,
      Rank: item.rank,
      "Phân loại": item.hieu_qua,
      "Giảm nhân sự": item.giam_nhan_su,
      "Giảm chi phí": item.giam_chi_phi,
      "Giảm thời gian": item.giam_time,
      "Giảm diện tích": item.giam_dien_tich,
      "Lợi ích khác": item.loi_ich,
      "Trạng thái": item.tp_duyet,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Kaizen_Da_Duyet_BP");

    const fileName = `Kaizen.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap justify-between gap-4 items-center">
        <div className="flex gap-2 items-center flex-wrap">
          <label>Từ:</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="border rounded px-2 py-1"
          />
          <label>Đến:</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="border rounded px-2 py-1"
          />

          <input
            type="text"
            placeholder="Mã NV"
            value={filterMaNv}
            onChange={(e) => setFilterMaNv(e.target.value)}
            className="border rounded px-2 py-1"
          />

          <input
            type="text"
            placeholder="Bộ phận"
            value={filterBoPhan}
            onChange={(e) => setFilterBoPhan(e.target.value)}
            className="border rounded px-2 py-1"
          />

          <input
            type="text"
            placeholder="Rank"
            value={filterRank}
            onChange={(e) => setFilterRank(e.target.value)}
            className="border rounded px-2 py-1"
          />
          <button
            onClick={handleExportExcel}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            Xuất Excel
          </button>
        </div>
        <div className="font-semibold">Tổng: {data.length}</div>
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
            <th className="border border-black p-2">Total</th>
            <th className="border border-black p-2">Rank</th>
            <th className="border border-black p-2">Phân loại</th>
            <th className="border border-black p-2">Giảm nhân sự(người)</th>
            <th className="border border-black p-2">Giảm chi phí(vnđ)</th>
            <th className="border border-black p-2">Giảm thời gian(h)</th>
            <th className="border border-black p-2">Giảm diện tích(m2)</th>
            <th className="border border-black p-2">Lợi ích khác</th>
            <th className="border border-black p-2">Trạng thái</th>
            <th className="border border-black p-2">Hành động</th>
          </tr>
        </thead>

        <tbody>
          {data.length > 0 ? (
            data.map((item, index) => (
              <tr key={item.name}>
                <td className="border border-black p-2">{index + 1}</td>
                <td className="border border-black p-2">{item.ngay}</td>
                <td className="border border-black p-2">{item.ma_nv}</td>
                <td className="border border-black p-2">{item.ho_ten}</td>
                <td className="border border-black p-2">{item.bo_phan}</td>
                <td className="border border-black p-2">{item.phong_ban}</td>
                <td className="border border-black p-2">{item.chu_de}</td>
                <td className="border border-black p-2">{item.total}</td>
                <td className="border border-black p-2">{item.rank}</td>
                <td className="border border-black p-2">{item.hieu_qua}</td>
                <td className="border border-black p-2">{item.giam_nhan_su}</td>
                <td className="border border-black p-2">{item.giam_chi_phi}</td>
                <td className="border border-black p-2">{item.giam_time}</td>
                <td className="border border-black p-2">
                  {item.giam_dien_tich}
                </td>
                <td className="border border-black p-2">{item.loi_ich}</td>
                <td className="border font-bold text-green-500 border-black p-2">
                  {item.tp_duyet}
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
              <td colSpan="17" className="text-center p-4">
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

export default ApproveBP;
