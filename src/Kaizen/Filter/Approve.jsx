import React, { useEffect, useState } from "react";
import ChitietKz from "../Crud/ChitietKz";
import { toast } from "react-toastify";
import EditKz from "../Crud/EditKz";

const Approve = () => {
  const [data, setData] = useState([]);
  const [user, setUser] = useState(null);
  const [selectedName, setSelectedName] = useState(null);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [maNvFilter, setMaNvFilter] = useState("");
  const [bpFilter, setBpFilter] = useState("");
  const [rankFilter, setRankFilter] = useState("");
  const [filterPhongBan, setFilterPhongBan] = useState("");
  const [checkedItems, setCheckedItems] = useState({});
  const [mode, setMode] = useState("");

  const handleCheck = (name) => {
    setCheckedItems((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const handleReject = async () => {
    const selectedNames = Object.keys(checkedItems).filter(
      (key) => checkedItems[key]
    );

    const reason = prompt("Nhập lý do trả lại:");
    if (!reason || reason.trim() === "") {
      alert("Không có lý do, hủy thao tác.");
      return;
    }

    for (let name of selectedNames) {
      let updatePayload = {};

      const pb = getPhongBan();
      const cd = getChucDanh();

      if (pb === "CẢI TIẾN") {
        updatePayload = {
          tp_duyet: "Trả lại",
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

  const getPhongBan = () => user?.phong_ban?.toUpperCase();
  const getChucDanh = () => user?.chuc_danh?.toUpperCase();

  const fetchData = async () => {
    const filter = [
      ["ngay", ">=", fromDate],
      ["ngay", "<=", toDate],
    ];

    const pb = getPhongBan();
    const cd = getChucDanh();

    if (pb === "CẢI TIẾN") {
      filter.push(["kz_duyet", "in", ["Duyệt", "Trả lại"]]);
    } else if (pb === "CÔNG TY CỔ PHẦN HTMP") {
      if (cd === "PHÓ GIÁM ĐỐC") {
        filter.push(["pgd_duyet", "=", "Duyệt"]);
      } else if (cd === "GIÁM ĐỐC") {
        filter.push(["gd_duyet", "=", "Duyệt"]);
      }
    }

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
      "pgd",
      "pgd_duyet",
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

  const getDuyetStatus = (item) => {
    const pb = getPhongBan();
    const cd = getChucDanh();
    if (pb === "CẢI TIẾN") return item.kz_duyet;
    if (cd === "TRƯỞNG PHÒNG") return item.tp_duyet;
    if (cd === "PHÓ GIÁM ĐỐC") return item.pgd_duyet;
    if (cd === "GIÁM ĐỐC") return item.gd_duyet;
    if (pb === "KẾ TOÁN-XNK" && cd === "TRƯỞNG PHÒNG CẤP CAO")
      return item.ke_toan_duyet;
    if (pb === "HCNS" && cd === "TRƯỞNG PHÒNG") return item.ke_toan_duyet;
    return "-";
  };

  const filteredData = data.filter((item) => {
    const matchMaNv =
      maNvFilter.trim() === "" ||
      item.ma_nv?.toLowerCase().includes(maNvFilter.toLowerCase());
    const matchBp =
      bpFilter.trim() === "" ||
      item.bo_phan?.toLowerCase().includes(bpFilter.toLowerCase());
    const matchRank =
      rankFilter.trim() === "" ||
      item.rank?.toLowerCase().includes(rankFilter.toLowerCase());
    const matchPhongBan =
      filterPhongBan.trim() === "" ||
      item.phong_ban?.toLowerCase().includes(filterPhongBan.toLowerCase());
    return matchMaNv && matchBp && matchRank && matchPhongBan;
  });

  return (
    <div>
      <div className="mb-4 flex flex-wrap justify-between items-center gap-2">
        <div className="flex flex-wrap items-center gap-2">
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
            placeholder="Lọc mã NV"
            value={maNvFilter}
            onChange={(e) => setMaNvFilter(e.target.value)}
            className="border border-black rounded px-2 py-1"
          />
          <input
            type="text"
            placeholder="Lọc bộ phận"
            value={bpFilter}
            onChange={(e) => setBpFilter(e.target.value)}
            className="border border-black rounded px-2 py-1"
          />
          <input
            type="text"
            placeholder="Phòng ban"
            value={filterPhongBan}
            onChange={(e) => setFilterPhongBan(e.target.value)}
            className="border px-2 py-1 rounded"
          />
          <input
            type="text"
            placeholder="Lọc rank"
            value={rankFilter}
            onChange={(e) => setRankFilter(e.target.value)}
            className="border border-black rounded px-2 py-1"
          />
          <button
            disabled={Object.values(checkedItems).filter(Boolean).length === 0}
            onClick={handleReject}
            className={`px-4 py-2 rounded ml-2 ${
              Object.values(checkedItems).filter(Boolean).length > 0
                ? "bg-red-500 text-white"
                : "bg-gray-300 text-gray-600 cursor-not-allowed"
            }`}
          >
            Trả lại
          </button>
        </div>
        <div className="font-semibold">Tổng: {filteredData.length}</div>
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
            <th className="border border-black p-2">Trạng thái</th>
            <th className="border border-black p-2" colSpan={2}>Hành động</th>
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
                <td className="border border-black p-2">
                  {item.giam_chi_phi.toLocaleString()}
                </td>
                <td className="border border-black p-2">{item.giam_time}</td>
                <td className="border border-black p-2">
                  {item.giam_dien_tich}
                </td>
                <td className="border border-black p-2">{item.loi_ich}</td>
                <td className="border font-bold text-green-500 border-black p-2">
                  {getDuyetStatus(item)}
                </td>
                <td className="border border-black p-2">
                  <button
                    onClick={() => {
                      setSelectedName(item.name);
                      setMode("view");
                    }}
                    className="text-blue-600 underline"
                  >
                    Xem
                  </button>
                </td>
                <td className="border border-black p-2">
                  <button
                    onClick={() => {
                      setSelectedName(item.name);
                      setMode("edit");
                    }}
                    className="text-green-600 underline"
                  >
                    Sửa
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

      {selectedName && mode === "view" && (
        <ChitietKz name={selectedName} onClose={() => {
          setSelectedName(null);
          setMode("");
        }} />
      )}

      {selectedName && mode === "edit" && (
        <EditKz
          name={selectedName} 
          onClose={() => {
            setSelectedName(null);
            setMode("");
          }} 
          fetchData={fetchData}
        />
      )}
    </div>
  );
};

export default Approve;
