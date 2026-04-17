import React, { useEffect, useState } from "react";
import ChitietKz from "../Crud/ChitietKz";
import * as XLSX from "xlsx";
import { toast } from "react-toastify";

const CheckAll = () => {
  const [originalData, setOriginalData] = useState([]);
  const [data, setData] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [checkedItems, setCheckedItems] = useState({});
  const [selectedName, setSelectedName] = useState(null);

  const [filterMaNv, setFilterMaNv] = useState("");
  const [filterBoPhan, setFilterBoPhan] = useState("");
  const [filterRank, setFilterRank] = useState("");
  const [filterPhongBan, setFilterPhongBan] = useState("");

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

  useEffect(() => {
    const filtered = originalData
      .filter((item) => {
        const matchMaNv = item.ma_nv
          ?.toLowerCase()
          .includes(filterMaNv.toLowerCase());
        const matchBoPhan = item.bo_phan
          ?.toLowerCase()
          .includes(filterBoPhan.toLowerCase());
        const matchRank = item.rank
          ?.toLowerCase()
          .includes(filterRank.toLowerCase());
        const matchPhongBan = item.phong_ban
          ?.toLowerCase()
          .includes(filterPhongBan.toLowerCase());
        return matchMaNv && matchBoPhan && matchRank && matchPhongBan;
      })
      .sort((a, b) => {
        // Trả lại lên trước
        if (a.kz_duyet === "Trả lại" && b.kz_duyet !== "Trả lại") return -1;
        if (a.kz_duyet !== "Trả lại" && b.kz_duyet === "Trả lại") return 1;
        return 0;
      });

    setData(filtered);
  }, [originalData, filterMaNv, filterBoPhan, filterRank]);

  const fetchData = async () => {
    const filters = JSON.stringify([
      ["ngay", ">=", fromDate],
      ["ngay", "<=", toDate],
      // ["kz_duyet", "in", ["Duyệt", "Trả lại"]],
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
      "giam_nhan_su",
      "giam_chi_phi",
      "giam_time",
      "giam_dien_tich",
      "loi_ich",
      "kz_duyet",
      "check",
      "reason",
      "kz_duyet",
      "kz_date",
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
    const allData = Array.isArray(result.data) ? result.data : [];

    setOriginalData(allData);
  };

  const handleCheckAllToggle = (checked) => {
    const newChecked = {};
    data.forEach((item) => {
      newChecked[item.name] = checked;
    });
    setCheckedItems(newChecked);
  };

  const handleAction = async (value) => {
    const selected = Object.entries(checkedItems).filter(([_, v]) => v);
    if (selected.length === 0) {
      toast.warn("Chưa chọn dòng nào");
      return;
    }

    let reason = "";

    if (value === "NG") {
      reason = window.prompt("Nhập lý do (reason) cho NG:", "");
      if (reason === null) return;
    }

    for (const [name] of selected) {
      const body =
        value === "NG"
          ? { check: value, tp_duyet: "Trả lại", reason: reason }
          : { check: value };

      await fetch(`https://apps.htmp.vn:444/api/resource/Kaizen/${name}`, {
        method: "PUT",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
    }

    toast.success(`Đã cập nhật !`);
    fetchData();
  };

  const exportToExcel = () => {
    if (!data || data.length === 0) {
      toast.warn("Không có dữ liệu để xuất Excel!");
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

      "Giảm nhân sự (người)": item.giam_nhan_su || 0,
      "Giảm chi phí (vnđ)": item.giam_chi_phi || 0,
      "Giảm thời gian (h)": item.giam_time || 0,
      "Giảm diện tích (m2)": item.giam_dien_tich || 0,
      "Lợi ích khác": item.loi_ich || "",

      Check: item.check || "",
      "Lý do trả lại": item.reason || "",
      "Trạng thái": item.kz_duyet || "",
      "Ngày-giờ kiểm tra": item.kz_date || "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Kaizen");

    // Ghi file trực tiếp (không cần file-saver)
    XLSX.writeFile(workbook, `Kaizen_${fromDate}_to_${toDate}.xlsx`);
  };

  const allChecked =
    data.length > 0 && data.every((item) => checkedItems[item.name]);
  const someChecked = data.some((item) => checkedItems[item.name]);

  const mapTrangThai = (status) => {
    if (status === "Chờ duyệt") return "Chờ kiểm tra";
    if (status === "Duyệt") return "Đã kiểm tra";
    return status || "";
  };

  return (
    <div>
      <div className="mb-4 flex gap-4 flex-wrap items-center">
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
          value={filterMaNv}
          onChange={(e) => setFilterMaNv(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        {/* <input
          type="text"
          placeholder="Bộ phận"
          value={filterBoPhan}
          onChange={(e) => setFilterBoPhan(e.target.value)}
          className="border px-2 py-1 rounded"
        /> */}
        <input
          type="text"
          placeholder="Phòng ban"
          value={filterPhongBan}
          onChange={(e) => setFilterPhongBan(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <input
          type="text"
          placeholder="Rank"
          value={filterRank}
          onChange={(e) => setFilterRank(e.target.value)}
          className="border px-2 py-1 rounded"
        />

        <button
          onClick={exportToExcel}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Xuất Excel
        </button>

        <button
          onClick={() => handleAction("OK")}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          OK
        </button>
        <button
          onClick={() => handleAction("NG")}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          NG
        </button>
        <div className="font-semibold">Tổng: {data.length}</div>
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-200">
            <th className="border border-black p-2 text-center">
              <input
                type="checkbox"
                checked={allChecked}
                ref={(el) => {
                  if (el) el.indeterminate = someChecked && !allChecked;
                }}
                onChange={(e) => handleCheckAllToggle(e.target.checked)}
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
            <th className="border border-black p-2">Ngày-giờ kiểm tra</th>
            <th className="border border-black p-2">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={item.name}>
              <td className="border border-black p-2 text-center">
                <input
                  type="checkbox"
                  checked={!!checkedItems[item.name]}
                  onChange={() =>
                    setCheckedItems((prev) => ({
                      ...prev,
                      [item.name]: !prev[item.name],
                    }))
                  }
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
              <td className="border border-black p-2">
                {item.giam_chi_phi.toLocaleString()}
              </td>
              <td className="border border-black p-2">{item.giam_time}</td>
              <td className="border border-black p-2">{item.giam_dien_tich}</td>
              <td className="border border-black p-2">{item.loi_ich}</td>
              <td className="border border-black p-2 text-red-600">
                {item.reason || ""}
              </td>
              <td
                className={`border border-black p-2 font-semibold
                  ${item.kz_duyet === "Trả lại" ? "text-red-600" : ""}
                  ${item.kz_duyet === "Duyệt" ? "text-green-600" : ""}
                  ${item.kz_duyet === "Chờ duyệt" ? "text-yellow-600" : ""}
                `}
              >
                {mapTrangThai(item.kz_duyet)}
              </td>
              <td className="border border-black p-2">{item.kz_date}</td>

              <td className="border border-black p-2 text-center">
                <button
                  onClick={() => setSelectedName(item.name)}
                  className="bg-blue-500 text-white px-2 py-1 rounded"
                >
                  Xem
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedName && (
        <ChitietKz name={selectedName} onClose={() => setSelectedName(null)} />
      )}
    </div>
  );
};

export default CheckAll;
