import React, { useEffect, useState } from "react";
import ChitietKz from "../Crud/ChitietKz";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

const RankS = () => {
  const [data, setData] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedName, setSelectedName] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});
  const [user, setUser] = useState("");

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

  const handleCheck = (name) => {
    setCheckedItems((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const fetchData = async () => {
    if (!fromDate || !toDate) return;

    const filters = JSON.stringify([
      ["ngay", ">=", fromDate],
      ["ngay", "<=", toDate],
      ["rs_duyet", "=", "Chờ duyệt"],
    ]);
    const fields = JSON.stringify([
      "name",
      "ngay",
      "chu_de",
      "total",
      "rank",
      "hieu_qua",
      "ho_ten",
      "ma_nv",
      "phong_ban",
      "bo_phan",
      "approver",
      "tp_duyet",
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

  useEffect(() => {
    fetchData();
  }, [fromDate, toDate]);

  const handleApprove = async (name, value, reason = "") => {
    if (
      value === "Duyệt" &&
      (!user?.chuc_danh || user.chuc_danh.toUpperCase() !== "PHÓ GIÁM ĐỐC")
    ) {
      toast.error("Chỉ Phó Giám Đốc mới được duyệt!");
      return;
    }

    const bodyData = {
      rs: user.ho_va_ten,
    };

    if (value === "Duyệt") {
      bodyData["rs_duyet"] = "Duyệt";
      bodyData["kz_duyet"] = "Chờ duyệt";
    } else if (value === "Trả lại") {
      if (!reason || reason.trim() === "") {
        toast.warn("Không có lý do, hủy trả lại.");
        return;
      }
      bodyData["reason"] = reason;
      bodyData["rs_duyet"] = "";
      bodyData["tp_duyet"] = "Trả lại";
    }

    const postData = await fetch(
      `https://apps.htmp.vn:444/api/resource/Kaizen/${name}`,
      {
        method: "PUT",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bodyData),
      }
    );
    
    if (postData.ok) {
      if (value === "Duyệt") {
        toast.success("Phê duyệt thành công!");
      } else if (value === "Trả lại") {
        toast.success("Trả lại thành công!");
      }
      await fetchData();
    }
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
        return 2000000;
      default:
        return 0;
    }
  };

  const handleExportExcel = () => {
    if (!data || data.length === 0) {
      toast.warn("Không có dữ liệu để xuất");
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
      "Lý do trả lại": item.reason,
      "Trạng thái": item.tp_duyet,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "RankS");

    XLSX.writeFile(workbook, `RankS_${fromDate}_to_${toDate}.xlsx`);
  };

  return (
    <div>
      <div className="mb-4 flex items-center gap-4">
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
          onClick={handleExportExcel}
          className="px-4 py-2 rounded bg-blue-500 text-white ml-2"
        >
          Xuất Excel
        </button>
        <button
          disabled={Object.values(checkedItems).filter(Boolean).length === 0}
          onClick={() => {
            Object.entries(checkedItems).forEach(([name, isChecked]) => {
              if (isChecked) {
                const item = data.find((i) => i.name === name); // ✅ Tìm item
                if (item) handleApprove(name, "Duyệt");
              }
            });
          }}
          className={`px-4 py-2 rounded ${
            Object.values(checkedItems).filter(Boolean).length > 0
              ? "bg-green-500 text-white"
              : "bg-gray-300 text-gray-600 cursor-not-allowed"
          }`}
        >
          Duyệt
        </button>

        <button
          disabled={Object.values(checkedItems).filter(Boolean).length === 0}
          onClick={async () => {
            const selected = Object.entries(checkedItems).filter(([_, v]) => v);
            if (selected.length === 0) return;

            const reason = prompt("Nhập lý do trả lại:");
            if (!reason || reason.trim() === "") {
              toast.warn("Không có lý do, hủy thao tác.");
              return;
            }

            for (let [name, isChecked] of selected) {
              const item = data.find((i) => i.name === name);
              await handleApprove(name, "Trả lại", reason);
            }
          }}
          className={`px-4 py-2 rounded ml-2 ${
            Object.values(checkedItems).filter(Boolean).length > 0
              ? "bg-red-500 text-white"
              : "bg-gray-300 text-gray-600 cursor-not-allowed"
          }`}
        >
          Trả lại
        </button>
        <div className="font-semibold mb-2 ">Tổng: {data.length}</div>
      </div>

      <table className="w-full border-collapse">
        <thead className="bg-gray-200">
          <tr>
            <th className="border p-2 border-black text-center">
              <input
                type="checkbox"
                onChange={(e) => {
                  const checked = e.target.checked;
                  const allChecked = {};
                  data.forEach((item) => {
                    allChecked[item.name] = checked;
                  });
                  setCheckedItems(allChecked);
                }}
                checked={
                  data.length > 0 &&
                  data.every((item) => checkedItems[item.name])
                }
              />
            </th>
            {[
              "STT",
              "Ngày",
              "Mã NV",
              "Họ tên",
              "Bộ phận",
              "Phòng ban",
              "Chủ đề",
              "Total",
              "Rank",
              "Tiền thưởng",
              "Phân loại",
            ].map((label) => (
              <th key={label} className="border p-2 border-black">
                {label}
              </th>
            ))}
            <th className="border p-2 border-black">Lý do trả lại</th>
            <th className="border p-2 border-black">Trạng thái</th>
            <th className="border p-2 border-black">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((item, index) => (
              <tr key={item.name}>
                <td className="border p-2 border-black text-center">
                  <input
                    type="checkbox"
                    checked={!!checkedItems[item.name]}
                    onChange={() => handleCheck(item.name)}
                  />
                </td>
                <td className="border p-2 border-black">{index + 1}</td>
                <td className="border p-2 border-black">{item.ngay}</td>
                <td className="border p-2 border-black">{item.ma_nv}</td>
                <td className="border p-2 border-black">{item.ho_ten}</td>
                <td className="border border-black p-2">{item.bo_phan}</td>
                <td className="border border-black p-2">{item.phong_ban}</td>
                <td className="border p-2 border-black">{item.chu_de}</td>
                <td className="border p-2 border-black">{item.total}</td>
                <td className="border p-2 border-black">{item.rank}</td>
                <td className="border p-2 border-black">
                  {getTienThuong(item.rank).toLocaleString("vi-VN")}
                </td>
                <td className="border p-2 border-black">{item.hieu_qua}</td>
                <td className="border p-2 border-black">{item.reason}</td>
                <td className="border p-2 border-black text-center">
                  {item.tp_duyet}
                </td>
                <td className="border p-2 border-black">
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
              <td colSpan="10" className="text-center p-4 text-gray-500">
                Không có dữ liệu
              </td>
            </tr>
          )}
        </tbody>
      </table>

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

export default RankS;
