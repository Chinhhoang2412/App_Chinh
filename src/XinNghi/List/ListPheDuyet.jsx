import React, { useEffect, useState } from "react";
import Select from "react-select";
import { toast } from "react-toastify";
import { cheDoOptions } from "../CheDo";
import { phongBanOptions } from "../CheDo";
import View from "../Crud/View";
import { khuVucOptions } from "../Crud/data";

const ListPheDuyet = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [boPhanOptions, setBoPhanOptions] = useState([]);

  const [selectedBoPhan, setSelectedBoPhan] = useState(null);
  const [selectedPhongBan, setSelectedPhongBan] = useState(null);

  const [maNV, setMaNV] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectedTrangThai, setSelectedTrangThai] = useState(null);
  const [viewName, setViewName] = useState(null);
  const [selectedKhuVuc, setSelectedKhuVuc] = useState(null);

  const employee = JSON.parse(localStorage.getItem("employee") || "{}");
  const phongBan = (employee?.phong_ban || "")
    .replace(/^(phòng|pb)\s*/i, "")
    .trim()
    .toUpperCase();
  const chucDanh = (employee?.chuc_danh || "").toLowerCase();
  const boPhan = (employee?.bo_phan || "").toLowerCase().trim();
  const isTruongCaNguyenVatLieu =
    chucDanh.includes("trưởng ca") && boPhan === "nguyên vật liệu sản xuất";

  const FLOW = ["QL trực tiếp", "QL bộ phận", "QL phòng", "Đã duyệt"];

  const getAllowedTrangThai = () => {
    if (isTruongCaNguyenVatLieu) {
      return ["QL trực tiếp", "QL bộ phận"];
    }

    if (
      chucDanh.includes("tổ trưởng") ||
      chucDanh.includes("tổ phó") ||
      chucDanh.includes("trưởng ca") ||
      chucDanh.includes("nhân viên hỗ trợ quản lý") ||
      chucDanh.includes("nhân viên cấp cao")
    ) {
      return ["QL trực tiếp"];
    }

    if (
      chucDanh.includes("giám sát") ||
      chucDanh.includes("giám sát cấp cao")
    ) {
      return ["QL trực tiếp", "QL bộ phận"];
    }

    if (
      chucDanh.includes("phó phòng") ||
      chucDanh.includes("trưởng phòng") ||
      chucDanh.includes("trưởng phòng cấp cao")
    ) {
      return ["QL trực tiếp", "QL bộ phận", "QL phòng"];
    }

    return [];
  };

  const getNextTrangThai = (current) => {
    const idx = FLOW.indexOf(current);
    if (idx === -1 || idx === FLOW.length - 1) return "Đã duyệt";
    return FLOW[idx + 1];
  };

  const fetchData = async (pb) => {
    setLoading(true);
    try {
      const allowedTrangThai = getAllowedTrangThai();

      if (allowedTrangThai.length === 0) {
        setData([]);
        setFilteredData([]);
        setLoading(false);
        return;
      }

      const phongBanUser = employee.phong_ban
        ?.replace(/^Phòng\s*/i, "")
        ?.toUpperCase()
        ?.trim();

      const boPhanUser = employee.bo_phan?.toLowerCase().trim();

      let phongBanFilter = pb || phongBanUser;

      if (!pb) {
        if (phongBanUser === "SẢN XUẤT") {
          if (boPhanUser === "khuôn" || boPhanUser === "kỹ thuật") {
            phongBanFilter = boPhanUser.toUpperCase();
          } else {
            phongBanFilter = phongBanUser;
          }
        } else {
          if (boPhanUser === "bod office & nmd") {
            phongBanFilter = "NEW MODEL";
          } else {
            phongBanFilter = phongBanUser;
          }
        }
      }
      const queryFilters = [
        ["trang_thai", "in", allowedTrangThai],
        ["phong_ban", "=", phongBanFilter],
      ];

      if (isTruongCaNguyenVatLieu) {
        queryFilters.push(["bo_phan", "=", employee.bo_phan]);
      }

      const filters = encodeURIComponent(JSON.stringify(queryFilters));

      const url = `https://apps.htmp.vn:444/api/resource/Don xin nghi/?limit=1000&fields=["name","ho_ten","ma_nv","bo_phan","chuc_danh","che_do","ly_do","ban_giao","chuc_vu","tong_ngay_nghi","tg_bd","trang_thai","khu_vuc"]&filters=${filters}`;

      const res = await fetch(url, {
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        },
      });

      const result = await res.json();
      if (result.data) {
        setData(result.data);
        setFilteredData(result.data);

        const uniqueBoPhan = [
          ...new Set(result.data.map((i) => i.bo_phan).filter(Boolean)),
        ];
        setBoPhanOptions(uniqueBoPhan.map((bp) => ({ value: bp, label: bp })));
      }
    } catch (err) {
      console.error("Lỗi fetch danh sách:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const phongBanUser = employee.phong_ban
      ?.replace(/^Phòng\s*/i, "")
      ?.toUpperCase()
      ?.trim();

    const boPhanUser = employee.bo_phan?.toLowerCase().trim();

    let defaultPhongBan = phongBanUser;

    if (phongBanUser === "SẢN XUẤT") {
      if (boPhanUser === "khuôn" || boPhanUser === "kỹ thuật") {
        defaultPhongBan = boPhanUser.toUpperCase();
      }
    } else if (boPhanUser === "bod office & nmd") {
      defaultPhongBan = "NEW MODEL";
    }

    if (defaultPhongBan) {
      setSelectedPhongBan({
        value: defaultPhongBan,
        label: defaultPhongBan,
      });
    }
  }, []);

  useEffect(() => {
    let filtered = [...data];

    if (selectedBoPhan) {
      filtered = filtered.filter((i) => i.bo_phan === selectedBoPhan.value);
    }

    if (selectedKhuVuc) {
      filtered = filtered.filter((i) => i.khu_vuc === selectedKhuVuc.value);
    }

    if (selectedTrangThai) {
      filtered = filtered.filter(
        (i) => i.trang_thai === selectedTrangThai.value
      );
    }

    if (maNV.trim() !== "") {
      filtered = filtered.filter((i) =>
        i.ma_nv?.toLowerCase().includes(maNV.toLowerCase())
      );
    }

    setFilteredData(filtered);
  }, [selectedBoPhan, selectedKhuVuc, selectedTrangThai, maNV, data]);

  useEffect(() => {
    if (selectedPhongBan?.value) {
      fetchData(selectedPhongBan.value);
    }
  }, [selectedPhongBan]);

  const canApprove = (item) => {
    const cd = employee?.chuc_danh?.toLowerCase() || "";

    const directRoles = [
      "nhân viên hỗ trợ quản lý",
      "nhân viên cấp cao",
      "tổ trưởng",
      "tổ phó",
      "trưởng ca",
    ];
    const bpRoles = ["giám sát", "giám sát cấp cao"];
    const phongRoles = ["phó phòng", "trưởng phòng", "trưởng phòng cấp cao"];

    const isDirect = directRoles.some((r) => cd.includes(r));
    const isBp = bpRoles.some((r) => cd.includes(r)) || isTruongCaNguyenVatLieu;
    const isPhong = phongRoles.some((r) => cd.includes(r));

    if (item.trang_thai === "QL trực tiếp") return isDirect || isBp || isPhong;
    if (item.trang_thai === "QL bộ phận") return isBp || isPhong;
    if (item.trang_thai === "QL phòng") return isPhong;

    return false;
  };

  const handleApprove = async (item) => {
    const next = getNextTrangThai(item.trang_thai);
    const hoVaTen = employee?.ho_va_ten || "";

    if (!hoVaTen) {
      toast.error("Không tìm thấy tên người duyệt (ho_va_ten).");
      return false;
    }

    if (!canApprove(item)) {
      toast.error("Bạn không có quyền duyệt đơn này!");
      return false;
    }

    if (item.creation) {
      const created = new Date(item.creation);
      const now = new Date();

      const diffMs = now - created;
      const diffDays = diffMs / (1000 * 60 * 60 * 24);

      if (diffDays > 3) {
        toast.error("Liên hệ HCNS để được duyệt (Đơn quá hạn 3 ngày).");
        return false;
      }
    }

    let field = "";
    switch (item.trang_thai) {
      case "QL trực tiếp":
        field = "ql_truc_tiep";
        break;
      case "QL bộ phận":
        field = "ql_bp";
        break;
      case "QL phòng":
        field = "ql_phong";
        break;
      default:
        toast.error("Không xác định được cấp duyệt.");
        return false;
    }

    const payload = {
      trang_thai: next,
      [field]: hoVaTen,
    };

    if (item.trang_thai === "QL phòng") {
      const today = new Date().toISOString().split("T")[0]; // yyyy-MM-dd
      payload.ngay_duyet = today;
    }

    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/Don xin nghi/${item.name}`,
        {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await res.json();

      if (result.data) {
        toast.success(" Duyệt thành công !");
        await fetchData();
        return true;
      } else {
        console.error("PUT lỗi:", result);
        toast.error(`Lỗi khi duyệt đơn ${item.name}`);
        return false;
      }
    } catch (err) {
      console.error("Lỗi PUT:", err);
      toast.error(`Lỗi kết nối khi duyệt đơn ${item.name}`);
      return false;
    }
  };

  const handleApproveSelected = async () => {
    if (selectedRows.length === 0) {
      toast.warning("Chưa chọn đơn nào để duyệt!");
      return;
    }

    if (!window.confirm(`Duyệt ${selectedRows.length} đơn đã chọn?`)) return;

    for (const name of selectedRows) {
      const item = filteredData.find((i) => i.name === name);
      if (item && canApprove(item)) {
        await handleApprove(item);
      }
    }

    toast.success("✅ Đã duyệt xong các đơn được chọn.");
    setSelectedRows([]);
    await fetchData();
  };

  const toggleSelect = (name) => {
    setSelectedRows((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const toggleSelectAll = () => {
    if (selectedRows.length === data.length) setSelectedRows([]);
    else setSelectedRows(data.map((d) => d.name));
  };

  const handleReject = async (item) => {
    // hỏi lý do từ chối
    const lyDo = window.prompt(`Nhập lý do từ chối đơn của ${item.ho_ten}:`);

    if (lyDo === null || lyDo.trim() === "") {
      toast.info("Bạn chưa nhập lý do → Hủy từ chối.");
      return;
    }

    const payload = {
      trang_thai: "Từ chối",
      reason: lyDo.trim(),
      tu_choi: employee?.ho_va_ten,
    };

    try {
      const res = await fetch(
        `https://apps.htmp.vn:444/api/resource/Don xin nghi/${item.name}`,
        {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await res.json();

      if (result.data) {
        toast.success("Đã từ chối đơn!");
        await fetchData();
      } else {
        toast.error("Lỗi khi từ chối đơn.");
      }
    } catch (err) {
      toast.error("Không thể kết nối server!");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-50 p-2">
      <div className="mx-auto">
        {/* HEADER */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-4">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
            {/* LEFT */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-500 text-white flex items-center justify-center text-3xl shadow-lg">
                ✅
              </div>

              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                  Danh sách phê duyệt
                </h2>

                <p className="text-gray-500 mt-1">
                  Quản lý và duyệt đơn xin nghỉ nhân viên
                </p>
              </div>
            </div>

            {/* BUTTON */}
          </div>

          {/* FILTER */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4 mt-6">
            {/* PHONG BAN */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Phòng ban
              </label>

              <Select
                options={phongBanOptions.map((pb) => ({
                  value: pb,
                  label: pb,
                }))}
                value={selectedPhongBan}
                onChange={(value) => setSelectedPhongBan(value)}
                placeholder="Chọn ..."
                isClearable
              />
            </div>

            {/* BO PHAN */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Bộ phận
              </label>

              <Select
                options={boPhanOptions}
                value={selectedBoPhan}
                onChange={setSelectedBoPhan}
                placeholder="Chọn ..."
                isClearable
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Khu vực
              </label>

              <Select
                options={khuVucOptions}
                value={selectedKhuVuc}
                onChange={setSelectedKhuVuc}
                placeholder="Chọn ..."
                isClearable
              />
            </div>

            {/* TRANG THAI */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Trạng thái
              </label>

              <Select
                options={[
                  { value: "QL trực tiếp", label: "QL trực tiếp" },
                  { value: "QL bộ phận", label: "QL bộ phận" },
                  { value: "QL phòng", label: "QL phòng" },
                ]}
                value={selectedTrangThai}
                onChange={setSelectedTrangThai}
                placeholder="Chọn ..."
                isClearable
              />
            </div>

            {/* MA NV */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">
                Mã nhân viên
              </label>

              <input
                type="text"
                placeholder="Nhập mã NV..."
                className="w-full border border-gray-300 px-3 py-2.5 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={maNV}
                onChange={(e) => setMaNV(e.target.value)}
              />
            </div>
            <div className="flex items-end gap-3">
              <button
                onClick={handleApproveSelected}
                disabled={selectedRows.length === 0}
                className={`px-5 py-3 rounded-2xl text-white font-medium shadow transition-all
              ${
                selectedRows.length === 0
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-green-600 to-emerald-500 hover:shadow-lg hover:scale-[1.02]"
              }`}
              >
                ✅ Duyệt nhiều đơn ({selectedRows.length})
              </button>
            </div>
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-2xl shadow-sm">
            ⏳ Đang tải dữ liệu...
          </div>
        ) : (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-gradient-to-r from-slate-100 to-slate-50">
                  <tr className="text-gray-700">
                    <th className="p-2 text-center">
                      <input
                        type="checkbox"
                        checked={
                          selectedRows.length === data.length && data.length > 0
                        }
                        onChange={toggleSelectAll}
                      />
                    </th>

                    <th className="p-2 text-left font-semibold">Mã NV</th>

                    <th className="p-2 text-left font-semibold">Họ tên</th>

                    <th className="p-2 text-left font-semibold">Chức danh</th>

                    <th className="p-2 text-left font-semibold">Bộ phận</th>

                    <th className="p-2 text-left font-semibold">Chế độ</th>

                    <th className="p-2 text-left font-semibold">Lý do</th>

                    <th className="p-2 text-center font-semibold">Tổng nghỉ</th>

                    <th className="p-2 text-center font-semibold">Từ ngày</th>

                    <th className="p-2 text-center font-semibold">Khu vực</th>

                    <th className="p-2 text-center font-semibold">
                      Trạng thái
                    </th>

                    <th className="p-2 text-center font-semibold">
                      QL trực tiếp
                    </th>

                    <th className="p-2 text-center font-semibold">
                      QL bộ phận
                    </th>

                    <th className="p-2 text-center font-semibold">QL phòng</th>

                    <th className="p-2 text-center font-semibold">Từ chối</th>

                    <th className="p-2 text-center font-semibold">Xem</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredData.length === 0 ? (
                    <tr>
                      <td
                        colSpan={15}
                        className="py-12 text-center text-gray-400"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div className="text-5xl">📭</div>

                          <p className="text-base font-medium">
                            Không có đơn nào hiển thị
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredData.map((item) => (
                      <tr
                        key={item.name}
                        className="border-t hover:bg-blue-50/40 transition-all"
                      >
                        {/* CHECKBOX */}
                        <td className="py-2 px-1 text-center">
                          <input
                            type="checkbox"
                            checked={selectedRows.includes(item.name)}
                            onChange={() => toggleSelect(item.name)}
                          />
                        </td>

                        {/* MA NV */}
                        <td className="py-2 px-1 text-gray-700">
                          {item.ma_nv}
                        </td>

                        {/* HO TEN */}
                        <td className="py-2 px-1 font-medium text-gray-800">
                          {item.ho_ten}
                        </td>

                        {/* CHUC DANH */}
                        <td className="py-2 px-1 text-gray-700">
                          {item.chuc_danh}
                        </td>

                        {/* BO PHAN */}
                        <td className="py-2 px-1">
                          <span className="bg-slate-100 text-slate-700 p-1 rounded-full text-xs font-medium">
                            {item.bo_phan}
                          </span>
                        </td>

                        {/* CHE DO */}
                        <td className="py-2 px-1 text-gray-700">
                          {cheDoOptions.find((opt) => opt.value === item.che_do)
                            ?.label || item.che_do}
                        </td>

                        {/* LY DO */}
                        <td className="py-2 px-1 w-[100px]">
                          <div className="whitespace-normal break-words text-gray-700">
                            {item.ly_do}
                          </div>
                        </td>

                        {/* TONG NGHI */}
                        <td className="py-2 px-1 text-center font-semibold text-blue-700">
                          {item.tong_ngay_nghi}
                        </td>

                        {/* TG */}
                        <td className="py-2 px-1 text-center text-gray-700">
                          {item.tg_bd
                            ? new Date(item.tg_bd).toLocaleDateString("vi-VN")
                            : ""}
                        </td>

                        {/* KHU VUC */}
                        <td className="py-2 px-1 text-center text-gray-700">
                          {item.khu_vuc}
                        </td>

                        {/* TRANG THAI */}
                        <td className="py-2 px-4 text-center">
                          <span
                            className={`inline-block whitespace-nowrap p-1 rounded-full text-xs font-semibold
                            ${
                              item.trang_thai === "QL trực tiếp"
                                ? "bg-yellow-100 text-yellow-700"
                                : item.trang_thai === "QL bộ phận"
                                ? "bg-blue-100 text-blue-700"
                                : item.trang_thai === "QL phòng"
                                ? "bg-indigo-100 text-indigo-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {item.trang_thai}
                          </span>
                        </td>

                        {/* QL TRUC TIEP */}
                        {["QL trực tiếp", "QL bộ phận", "QL phòng"].map(
                          (status) => (
                            <td key={status} className="py-2 px-1 text-center">
                              <button
                                onClick={() => handleApprove(item)}
                                disabled={
                                  item.trang_thai !== status ||
                                  !canApprove(item)
                                }
                                className={`py-2 px-1 rounded-xl text-xs font-medium transition
                              ${
                                item.trang_thai === status && canApprove(item)
                                  ? "bg-blue-600 text-white hover:bg-blue-700"
                                  : "bg-gray-200 text-gray-500 cursor-not-allowed"
                              }`}
                              >
                                Duyệt
                              </button>
                            </td>
                          )
                        )}

                        {/* TU CHOI */}
                        <td className="py-2 px-1 text-center">
                          <button
                            onClick={() => handleReject(item)}
                            className="bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                          >
                            ❌ Từ chối
                          </button>
                        </td>

                        {/* VIEW */}
                        <td className="py-2 px-1 text-center">
                          <button
                            onClick={() => setViewName(item.name)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                          >
                            👁️ Xem
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW */}
        {viewName && <View name={viewName} onClose={() => setViewName(null)} />}
      </div>
    </div>
  );
};

export default ListPheDuyet;
