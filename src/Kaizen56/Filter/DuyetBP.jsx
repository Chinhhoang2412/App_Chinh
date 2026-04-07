import React, { useEffect, useState } from "react";
import ChitietKz from "../Crud/ChitietKz";
import { toast } from "react-toastify";
import EditKz from "../Crud/EditKz";

const DuyetBP = () => {
  const [data, setData] = useState([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedName, setSelectedName] = useState(null);
  const [mode, setMode] = useState("");
  const [checkedItems, setCheckedItems] = useState({});
  const [duyetRole, setDuyetRole] = useState("all");
  const [user, setUser] = useState("");
  const [boPhanFilter, setBoPhanFilter] = useState("");
  const [maNvFilter, setMaNvFilter] = useState("");
  const [rankFilter, setRankFilter] = useState("");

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
    const phongBan = user.phong_ban
      ?.replace(/^Phòng\s*/i, "")
      ?.toUpperCase()
      ?.trim();

    const boPhan = user.bo_phan?.toLowerCase().trim();

    let queryFilters = [
      ["ngay", ">=", fromDate],
      ["ngay", "<=", toDate],
      ["tp_duyet", "in", ["Chờ duyệt", "Trả lại"]],
    ];

    // 👇 chỉ can thiệp khi là SẢN XUẤT
    if (phongBan === "SẢN XUẤT") {
      if (boPhan === "khuôn" || boPhan === "kỹ thuật") {
        queryFilters.push(["phong_ban", "=", boPhan.toUpperCase()]);
      } else {
        queryFilters.push(["phong_ban", "=", phongBan]);
      }
    }else {
      queryFilters.push(["phong_ban", "=", phongBan]);
    }

    const fields = JSON.stringify([
      "name",
      "ngay",
      "chu_de",
      "total",
      "rank",
      "hieu_qua",
      "giam_nhan_su",
      "giam_chi_phi",
      "giam_time",
      "giam_dien_tich",
      "loi_ich",
      "ho_ten",
      "ma_nv",
      "phong_ban",
      "bo_phan",
      "approver",
      "tp_duyet",
      "reason",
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
    setData(Array.isArray(result.data) ? result.data : []);
  };
  useEffect(() => {
    fetchData();
  }, [fromDate, toDate]);

  // const handleApprove = async (name, value, total, reason = "", rank = "") => {
  //   const chucVu = user?.chuc_danh?.toLowerCase();
  //   const phongBan = user?.phong_ban?.toLowerCase();

  //   const notAllowRanks = ["C", "D", "E", "SD", "SE", "SA", "SB", "SC"];
  //   const allowAB = [
  //     "nhân viên cấp cao",
  //     "giám sát",
  //     "giám sát cấp cao",
  //     "trưởng phòng",
  //     "phó phòng",
  //     "trưởng phòng cấp cao",
  //   ];
  //   const allowChucVu = ["trưởng phòng", "phó phòng", "trưởng phòng cấp cao"];

  //   if (value === "Duyệt" && ["A", "B"].includes(rank?.toUpperCase())) {
  //     if (
  //       phongBan === "pc & logistics" &&
  //       chucVu?.includes("nhân viên cấp cao")
  //     ) {
  //     } else if (!allowAB.some((v) => chucVu?.includes(v))) {
  //       toast.warning("Bạn không đủ chức vụ để duyệt rank A,B");
  //       return;
  //     }
  //   }

  //   if (
  //     value === "Duyệt" &&
  //     notAllowRanks.includes(rank?.toUpperCase()) &&
  //     !allowChucVu.some((v) => chucVu?.includes(v))
  //   ) {
  //     toast.warning("Bạn không đủ chức vụ để duyệt hạng mục này");
  //     return;
  //   }
  //   try {
  //     const bodyData = {
  //       tp_duyet: value,
  //       approver: user.ho_va_ten,
  //       reason: "",
  //     };
  //     if (value === "Duyệt") {
  //       if (total > 22) {
  //         bodyData["rs_duyet"] = "Chờ duyệt";
  //       } else {
  //         bodyData["kz_duyet"] = "Chờ duyệt";
  //       }
  //     } else if (value === "Trả lại") {
  //       if (!reason || reason.trim() === "") {
  //         toast.warn("Không có lý do, hủy trả lại.");
  //         return;
  //       }
  //       bodyData["reason"] = reason;
  //     }
  //     const postData = await fetch(
  //       `https://apps.htmp.vn:444/api/resource/Kaizen/${name}`,
  //       {
  //         method: "PUT",
  //         headers: {
  //           Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify(bodyData),
  //       }
  //     );
  //     if (postData.ok) {
  //       toast.success(`Phê duyệt thành công !`);
  //       await fetchData();
  //     } else {
  //       toast.error(`Có lỗi khi phê duyệt`);
  //     }
  //   } catch (error) {
  //     toast.error(`Lỗi kết nối: ${error.message}`);
  //   }
  // };

  const handleApprove = async (name, value, total, reason = "", rank = "") => {
    const chucVu = user?.chuc_danh?.toLowerCase() || "";
    const normalizedRank = rank?.toUpperCase();

    const allowAB = [
      "nhân viên cấp cao",
      "giám sát",
      "giám sát cấp cao",
      "trưởng phòng",
      "phó phòng",
      "trưởng phòng cấp cao",
    ];

    const allowChucVu = ["trưởng phòng", "phó phòng", "trưởng phòng cấp cao"];

    // ✅ check quyền (đã bỏ PC&Log)
    if (value === "Duyệt") {
      if (["A", "B"].includes(normalizedRank)) {
        if (!allowAB.some((v) => chucVu.includes(v))) {
          toast.warning("Bạn không đủ chức vụ để duyệt rank A,B");
          return;
        }
      } else {
        if (!allowChucVu.some((v) => chucVu.includes(v))) {
          toast.warning("Bạn không đủ chức vụ để duyệt hạng mục này");
          return;
        }
      }
    }

    try {
      const bodyData = {
        tp_duyet: value,
        approver: user?.ho_va_ten,
      };

      // ✅ duyệt
      if (value === "Duyệt") {
        bodyData.tbp_date = new Date().toISOString();
        bodyData[total > 22 ? "rs_duyet" : "kz_duyet"] = "Chờ duyệt";
      }

      // ✅ trả lại
      if (value === "Trả lại") {
        if (!reason.trim()) {
          toast.warn("Không có lý do, hủy trả lại.");
          return;
        }
        bodyData.reason = reason;
      }

      const res = await fetch(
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

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Có lỗi khi phê duyệt");
      }

      toast.success("Phê duyệt thành công!");
      await fetchData();
    } catch (error) {
      toast.error(`Lỗi: ${error.message}`);
    }
  };

  const filterByRole = (item) => {
    let roleOk = true;
    let bpOk = true;
    let maNvOk = true;
    let rankOk = true;

    if (duyetRole === "gs") {
      return ["A", "B"].includes(item.rank);
    } else if (duyetRole === "tp") {
      return ["C", "D", "E"].includes(item.rank);
    } else if (duyetRole === "ranks") {
      return ["SA", "SB", "SC", "SD", "SE"].includes(item.rank);
    }

    if (boPhanFilter.trim() !== "") {
      bpOk = item.bo_phan?.toLowerCase().includes(boPhanFilter.toLowerCase());
    }
    if (maNvFilter.trim() !== "") {
      maNvOk = item.ma_nv?.toLowerCase().includes(maNvFilter.toLowerCase());
    }

    if (rankFilter.trim() !== "") {
      rankOk = item.rank?.toLowerCase().includes(rankFilter.toLowerCase());
    }
    return roleOk && bpOk && maNvOk && rankOk;
  };

  const filteredData = data.filter(filterByRole);

  return (
    <div>
      <div className="mb-4 flex items-center gap-4">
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
        </div>
        <input
          type="text"
          placeholder="Lọc bộ phận"
          value={boPhanFilter}
          onChange={(e) => setBoPhanFilter(e.target.value)}
          className="border border-black rounded px-2 py-1"
        />
        <input
          type="text"
          placeholder="Lọc mã nv"
          value={maNvFilter}
          onChange={(e) => setMaNvFilter(e.target.value)}
          className="border border-black rounded px-2 py-1"
        />

        <input
          type="text"
          placeholder="Lọc rank"
          value={rankFilter}
          onChange={(e) => setRankFilter(e.target.value)}
          className="border border-black rounded px-2 py-1"
        />
        <select
          value={duyetRole}
          onChange={(e) => setDuyetRole(e.target.value)}
          className="border border-black rounded px-2 py-1"
        >
          <option value="all">Tất cả</option>
          <option value="gs">Giám sát</option>
          <option value="tp">Trưởng phòng</option>
          <option value="ranks">Rank S</option>
        </select>

        <button
          disabled={Object.values(checkedItems).filter(Boolean).length === 0}
          onClick={() => {
            Object.entries(checkedItems).forEach(([name, isChecked]) => {
              if (isChecked) {
                const item = data.find((i) => i.name === name);
                handleApprove(name, "Duyệt", item.total, "", item.rank);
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
              await handleApprove(
                name,
                "Trả lại",
                item?.total,
                reason,
                item?.rank
              );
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
        <div className="font-semibold mb-2 ">Tổng: {filteredData.length}</div>
      </div>

      <table className="w-full border border-black-collapse">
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
            <th className="border border-black p-2" colSpan={2}>
              Hành động
            </th>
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
                    item.tp_duyet === "Trả lại"
                      ? "text-red-600 font-semibold"
                      : item.tp_duyet === "Chờ duyệt"
                      ? "text-yellow-400 font-semibold"
                      : ""
                  }`}
                >
                  {item.tp_duyet}
                </td>
                <td className="border border-black p-2">
                  <button
                    className="text-blue-600 underline"
                    onClick={() => {
                      setSelectedName(item.name);
                      setMode("view");
                    }}
                  >
                    Xem
                  </button>
                </td>
                <td className="border border-black p-2">
                  <button
                    className="text-green-600 underline"
                    onClick={() => {
                      setSelectedName(item.name);
                      setMode("edit");
                    }}
                  >
                    Sửa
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

      {/* Hiển thị chi tiết */}
      {selectedName && mode === "view" && (
        <ChitietKz
          name={selectedName}
          onClose={() => setSelectedName(null)}
          handleApprove={handleApprove}
        />
      )}

      {selectedName && mode === "edit" && (
        <EditKz name={selectedName} onClose={() => setSelectedName(null)} />
      )}
    </div>
  );
};

export default DuyetBP;
