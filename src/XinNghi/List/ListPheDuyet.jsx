import React, { useEffect, useState } from "react";
import Select from "react-select";
import { toast } from "react-toastify";
import { cheDoOptions } from "../CheDo";
import { phongBanOptions } from "../CheDo";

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

  const employee = JSON.parse(localStorage.getItem("employee") || "{}");
  const phongBan = employee?.phong_ban || "";
  const chucDanh = (employee?.chuc_danh || "").toLowerCase();

  const FLOW = ["QL trực tiếp", "QL bộ phận", "QL phòng", "Đã duyệt"];

  const getAllowedTrangThai = () => {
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

  useEffect(() => {
    if (phongBan) {
      setSelectedPhongBan({ value: phongBan, label: phongBan });
    }
  }, [phongBan]);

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

      const filters = encodeURIComponent(
        JSON.stringify([
          ["trang_thai", "in", allowedTrangThai],
          ["phong_ban", "=", pb || phongBan],
        ])
      );

      const url = `http://apps.htmp.vn:8000/api/resource/Don xin nghi/?limit=1000&fields=["name","ho_ten","ma_nv","bo_phan","chuc_danh","che_do","ly_do","ban_giao","chuc_vu","tong_ngay_nghi","tg_bd","trang_thai"]&filters=${filters}`;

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
    if (selectedPhongBan) {
      fetchData(selectedPhongBan.value);
    }
  }, [selectedPhongBan]);

  useEffect(() => {
    let filtered = [...data];
    if (selectedBoPhan)
      filtered = filtered.filter((i) => i.bo_phan === selectedBoPhan.value);
    if (maNV.trim() !== "")
      filtered = filtered.filter((i) =>
        i.ma_nv.toLowerCase().includes(maNV.toLowerCase())
      );
    setFilteredData(filtered);
  }, [selectedBoPhan, maNV, data]);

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
    const isBp = bpRoles.some((r) => cd.includes(r));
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
        `http://apps.htmp.vn:8000/api/resource/Don xin nghi/${item.name}`,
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
        `http://apps.htmp.vn:8000/api/resource/Don xin nghi/${item.name}`,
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
    <div className="p-5">
      <h2 className="text-lg font-semibold mb-3">Danh sách đơn xin nghỉ</h2>

      <div className="flex gap-3 mb-4 items-end">
        <div className="w-56">
          <label className="block text-sm font-medium mb-1">Phòng ban</label>
          <Select
            options={phongBanOptions.map((pb) => ({ value: pb, label: pb }))}
            value={selectedPhongBan}
            onChange={(value) => setSelectedPhongBan(value)}
            placeholder="Chọn ..."
            isClearable
          />
        </div>
        <div className="w-64">
          <label className="block text-sm font-medium mb-1">Bộ phận</label>
          <Select
            options={boPhanOptions}
            value={selectedBoPhan}
            onChange={setSelectedBoPhan}
            placeholder="Chọn ..."
            isClearable
          />
        </div>
        <div className="w-48">
          <label className="block text-sm font-medium mb-1">Trạng thái</label>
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
        <div>
          <label className="block text-sm font-medium mb-1">Mã nhân viên</label>
          <input
            type="text"
            placeholder="Nhập mã NV..."
            className="border px-2 py-1 rounded w-40"
            value={maNV}
            onChange={(e) => setMaNV(e.target.value)}
          />
        </div>

        {/* ✅ Nút duyệt hàng loạt */}
        <button
          onClick={handleApproveSelected}
          disabled={selectedRows.length === 0}
          className={`px-4 py-2 rounded text-white
    ${
      selectedRows.length === 0
        ? "bg-gray-400 cursor-not-allowed"
        : "bg-green-600 hover:bg-green-700"
    }
  `}
        >
          Duyệt nhiều đơn
        </button>
      </div>

      {loading ? (
        <p>Đang tải dữ liệu...</p>
      ) : (
        <table className="w-full border-collapse border text-sm">
          <thead>
            <tr className="bg-gray-200 text-left">
              <th className="border p-2 text-center">
                <input
                  type="checkbox"
                  checked={
                    selectedRows.length === data.length && data.length > 0
                  }
                  onChange={toggleSelectAll}
                />
              </th>
              <th className="border p-2">Mã NV</th>
              <th className="border p-2">Họ tên</th>
              <th className="border p-2">Chức danh</th>
              <th className="border p-2">Bộ phận</th>
              <th className="border p-2">Chế độ</th>
              <th className="border p-2">Lý do</th>
              <th className="border p-2">Tổng ngày nghỉ</th>
              <th className="border p-2">Từ ngày</th>
              <th className="border p-2">Trạng thái</th>
              <th className="border p-2 text-center">QL trực tiếp</th>
              <th className="border p-2 text-center">QL bộ phận</th>
              <th className="border p-2 text-center">QL phòng</th>
              <th className="border p-2 text-center">Từ chối</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center text-gray-500 py-3">
                  Không có đơn nào hiển thị
                </td>
              </tr>
            ) : (
              filteredData.map((item) => (
                <tr key={item.name} className="hover:bg-gray-50">
                  <td className="border p-2 text-center">
                    <input
                      type="checkbox"
                      checked={selectedRows.includes(item.name)}
                      onChange={() => toggleSelect(item.name)}
                    />
                  </td>
                  <td className="border p-2">{item.ma_nv}</td>
                  <td className="border p-2">{item.ho_ten}</td>
                  <td className="border p-2">{item.chuc_danh}</td>
                  <td className="border p-2">{item.bo_phan}</td>
                  <td className="border p-2">
                    {cheDoOptions.find((opt) => opt.value === item.che_do)
                      ?.label || item.che_do}
                  </td>
                  <td className="border p-2">{item.ly_do}</td>
                  <td className="border p-2">{item.tong_ngay_nghi}</td>

                  <td className="border p-2">{item.tg_bd}</td>
                  <td className="border p-2 font-medium">{item.trang_thai}</td>
                  {["QL trực tiếp", "QL bộ phận", "QL phòng"].map((status) => (
                    <td key={status} className="border p-2 text-center">
                      <button
                        onClick={() => handleApprove(item)}
                        disabled={
                          item.trang_thai !== status || !canApprove(item)
                        }
                        className={`px-3 py-1 rounded ${
                          item.trang_thai === status && canApprove(item)
                            ? "bg-blue-600 text-white hover:bg-blue-700"
                            : "bg-gray-300 text-gray-500 cursor-not-allowed"
                        }`}
                      >
                        Duyệt
                      </button>
                    </td>
                  ))}
                  <td className="border p-2 text-center">
                    <button
                      onClick={() => handleReject(item)}
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                    >
                      Từ chối
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ListPheDuyet;
