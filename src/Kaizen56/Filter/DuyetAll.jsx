import React, { useEffect, useState } from "react";
import ChitietKz from "../Crud/ChitietKz";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

const DuyetAll = () => {
  const [data, setData] = useState([]);
  const [user, setUser] = useState(null);
  const [selectedName, setSelectedName] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [maNvFilter, setMaNvFilter] = useState("");
  const [bpFilter, setBpFilter] = useState("");
  const [rankFilter, setRankFilter] = useState("");
  const [pbFilterFull, setPbFilterFull] = useState("");
  const [chuDeFilter, setChuDeFilter] = useState("");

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
    if (user && user.phong_ban && fromDate && toDate) {
      fetchData();
    }
  }, [fromDate, toDate, user]);

  const getPhongBan = () => user?.phong_ban?.toUpperCase();
  const getChucDanh = () => user?.chuc_danh?.toUpperCase();
  const fullName = user?.ho_va_ten;

  const fetchData = async () => {
    let filter = [
      ["ngay", ">=", fromDate],
      ["ngay", "<=", toDate],
      ["kz_duyet", "=", "Chờ duyệt"],
    ];

    const filters = JSON.stringify(filter);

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
      "kaizen",
      "kz_duyet",
      "reason",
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

  const handleCheck = (name) => {
    setCheckedItems((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const handleApprove = async () => {
    const selectedNames = Object.keys(checkedItems).filter(
      (key) => checkedItems[key]
    );
    const pb = getPhongBan();

    for (let name of selectedNames) {
      let updatePayload = {};

      if (pb.includes("CẢI TIẾN")) {
        updatePayload = {
          kaizen: fullName,
          kz_duyet: "Duyệt",
          pgd_duyet: "Chờ duyệt",
          reason: "",
        };
      }

      await fetch(`https://apps.htmp.vn:444/api/resource/Kaizen/${name}`, {
        method: "PUT",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatePayload),
      });
    }

    toast.success("Duyệt thành công!");
    setCheckedItems({});
    fetchData();
  };

  const handleReject = async () => {
    const selectedNames = Object.keys(checkedItems).filter(
      (key) => checkedItems[key]
    );
    const pb = getPhongBan();
    const cd = getChucDanh();

    const reason = prompt("Nhập lý do trả lại:");
    if (!reason || reason.trim() === "") {
      toast.warn("Không có lý do, hủy thao tác.");
      return;
    }

    for (let name of selectedNames) {
      let updatePayload = {};

      if (pb.includes("CẢI TIẾN")) {
        updatePayload = {
          Approver: "",
          tp_duyet: "Trả lại",
          rs_duyet: "",
          kz_duyet: "",
          reason,
        };
      }

      await fetch(`https://apps.htmp.vn:444/api/resource/Kaizen/${name}`, {
        method: "PUT",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatePayload),
      });
    }

    toast.success("Trả lại thành công!");
    setCheckedItems({});
    fetchData();
  };

  const getDuyetField = () => {
    const pb = getPhongBan();
    const cd = getChucDanh();

    if (pb.includes("CẢI TIẾN")) return "kz_duyet";
    if (cd === "TRƯỞNG PHÒNG") return "tp_duyet";
    return null;
  };

  const getDuyetStatus = (item) => {
    const field = getDuyetField();
    return field ? item[field] : "-";
  };

  const filteredData = (data || []).filter((item) => {
    const field = getDuyetField();
    const trangThaiOk = field && ["Chờ duyệt", "Trả lại"].includes(item[field]);

    const maNvOk =
      maNvFilter.trim() === "" ||
      item.ma_nv?.toLowerCase().includes(maNvFilter.toLowerCase());

    const bpOk =
      bpFilter.trim() === "" ||
      item.bo_phan?.toLowerCase().includes(bpFilter.toLowerCase());

    const pbFullOk =
      pbFilterFull.trim() === "" ||
      item.phong_ban?.toLowerCase().includes(pbFilterFull.toLowerCase());

    const rankOk =
      rankFilter.trim() === "" ||
      item.rank?.toLowerCase().includes(rankFilter.toLowerCase());

    const chuDeOk =
      chuDeFilter.trim() === "" ||
      item.chu_de?.toLowerCase().includes(chuDeFilter.toLowerCase());

    return trangThaiOk && maNvOk && bpOk && pbFullOk && rankOk && chuDeOk;
  });

  const exportToExcel = () => {
    if (filteredData.length === 0) {
      toast.warning("Không có dữ liệu để xuất");
      return;
    }

    const worksheetData = filteredData.map((item) => ({
      Ngày: item.ngay,
      "Mã NV": item.ma_nv,
      "Họ tên": item.ho_ten,
      "Bộ phận": item.bo_phan,
      "Phòng ban": item.phong_ban,
      "Chủ đề": item.chu_de,
      Done: item.done === 1 ? "Đã" : "Chưa",
      "Mã khuôn": item.ma_khuon,
      "Mã SP/Mã NVL": item.ma_sp,
      "Giảm nhân sự": item.giam_nhan_su,
      "Giảm chi phí (vnđ)": item.giam_chi_phi,
      "Giảm thời gian (h)": item.giam_time,
      "Giảm diện tích (m2)": item.giam_dien_tich,
      "Lợi ích khác": item.loi_ich,
      "Tổng điểm": item.total,
      Rank: item.rank,
      "Phân loại": item.hieu_qua,
      "Trạng thái": item.kz_duyet,
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Kaizen");
    XLSX.writeFile(workbook, `DuyetAll_${fromDate}_to_${toDate}.xlsx`);
  };

  const mapTrangThai = (status) => {
    if (status === "Chờ duyệt") return "Chờ kiểm tra";
    return status;
  };

  return (
    <div>
      <div className="mb-2 flex gap-2 items-center">
        <div className="flex items-center gap-2">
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
          <button
            onClick={exportToExcel}
            className="bg-green-500 text-white px-4 py-2 rounded"
          >
            Xuất Excel
          </button>
        </div>
        <input
          type="text"
          placeholder="Lọc mã nv"
          value={maNvFilter}
          onChange={(e) => setMaNvFilter(e.target.value)}
          className="border w-1/2 border-black rounded px-2 py-1"
        />

        <input
          type="text"
          placeholder="Lọc bộ phận"
          value={bpFilter}
          onChange={(e) => setBpFilter(e.target.value)}
          className="border w-1/2 border-black rounded px-2 py-1"
        />

        <input
          type="text"
          placeholder="Lọc phòng ban"
          value={pbFilterFull}
          onChange={(e) => setPbFilterFull(e.target.value)}
          className="border w-1/2 border-black rounded px-2 py-1"
        />

        <input
          type="text"
          placeholder="Lọc rank"
          value={rankFilter}
          onChange={(e) => setRankFilter(e.target.value)}
          className="border w-1/2 border-black rounded px-2 py-1"
        />

        <input
          type="text"
          placeholder="Lọc chủ đề"
          value={chuDeFilter}
          onChange={(e) => setChuDeFilter(e.target.value)}
          className="border w-1/2 border-black rounded px-2 py-1"
        />

        <button
          disabled={Object.values(checkedItems).filter(Boolean).length === 0}
          onClick={handleApprove}
          className={`px-4 py-2 rounded ${
            Object.values(checkedItems).filter(Boolean).length > 0
              ? "bg-green-500 text-white"
              : "bg-gray-300 text-gray-600 cursor-not-allowed"
          }`}
        >
          Kiểm tra
        </button>

        <button
          disabled={Object.values(checkedItems).filter(Boolean).length === 0}
          onClick={handleReject}
          className={`px-4 py-2 rounded  ${
            Object.values(checkedItems).filter(Boolean).length > 0
              ? "bg-red-500 text-white"
              : "bg-gray-300 text-gray-600 cursor-not-allowed"
          }`}
        >
          Trả lại
        </button>
        <div className="font-semibold ">Tổng:{filteredData.length}</div>
      </div>
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-black p-2 text-center">
              <input
                type="checkbox"
                onChange={(e) => {
                  const checked = e.target.checked;
                  const allChecked = {};
                  filteredData.forEach((item) => {
                    allChecked[item.name] = checked;
                  });
                  setCheckedItems(allChecked);
                }}
                checked={
                  filteredData.length > 0 &&
                  filteredData.every((item) => checkedItems[item.name])
                }
              />
            </th>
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
            <th className="border border-black p-2">Lý do trả lại</th>
            <th className="border border-black p-2">Trạng thái</th>
            <th className="border border-black p-2">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.length > 0 ? (
            filteredData.map((item, index) => (
              <tr key={item.name}>
                <td className="border border-black p-2 text-center">
                  <input
                    type="checkbox"
                    checked={!!checkedItems[item.name]}
                    onChange={() => handleCheck(item.name)}
                  />
                </td>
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
                <td className="border border-black p-2">{item.reason}</td>

                <td
                  className={`border font-bold border-black p-2 text-center ${
                    getDuyetStatus(item) === "Trả lại"
                      ? "text-red-600 font-semibold"
                      : getDuyetStatus(item) === "Chờ duyệt"
                      ? "text-yellow-400 font-semibold"
                      : ""
                  }`}
                >
                  {mapTrangThai(getDuyetStatus(item))}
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
              <td colSpan="9" className="text-center p-4">
                Không có dữ liệu
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Hiển thị chi tiết Kaizen */}
      {selectedName && (
        <ChitietKz
          name={selectedName}
          onClose={() => {
            setSelectedName(null);
            fetchData();
          }}
        />
      )}
    </div>
  );
};

export default DuyetAll;
