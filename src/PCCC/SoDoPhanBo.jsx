import React, { useState, useEffect, useRef } from "react";

// Modal hiển thị chi tiết nhân viên trong khu vực (KHÔNG THAY ĐỔI)
const ZoneDetailModal = ({ isOpen, onClose, zone }) => {
  if (!isOpen || !zone) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[60] p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-3xl max-h-[80vh] overflow-auto">
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h3 className="text-2xl font-bold text-gray-800">
            Danh sách nhân viên khu vực: {zone.label}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 text-3xl font-bold"
          >
            &times;
          </button>
        </div>
        <table className="w-full table-auto text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-3 py-2 text-left">STT</th>
              <th className="border px-3 py-2 text-left">Tên nhân viên</th>
              <th className="border px-3 py-2 text-left">Mã NV</th>
              <th className="border px-3 py-2 text-left">SĐT</th>
            </tr>
          </thead>
          <tbody>
            {zone.staffList && zone.staffList.length > 0 ? (
              zone.staffList.map((staff, index) => (
                <tr key={staff.manv || index} className="hover:bg-gray-50">
                  <td className="border px-3 py-1">{index + 1}</td>
                  <td className="border px-3 py-1">{staff.hovaten}</td>
                  <td className="border px-3 py-1">{staff.manv}</td>
                  <td className="border px-3 py-1">{staff.sdt || "Chưa có"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center p-4">
                  Không có nhân viên nào trong khu vực này.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Component nút cho mỗi khu vực trên sơ đồ (KHÔNG THAY ĐỔI)
const ZoneButton = ({
  label,
  position,
  clipPath,
  status,
  current,
  required,
  textContainerStyle,
  onClick,
}) => {
  const mainButtonClasses = `group absolute flex justify-center items-center text-lg rounded-lg
                           bg-transparent opacity-90 cursor-pointer hover:opacity-100 hover:bg-black/10
                           transition-colors duration-200`;

  const lightImgSrc = status === "ok" ? "/den2.png" : "/den1.png";

  return (
    <div
      className={mainButtonClasses}
      onClick={onClick}
      style={{
        top: position.top,
        left: position.left,
        width: position.width,
        height: position.height,
        clipPath: clipPath || "none",
        ...textContainerStyle,
      }}
    >
      <div className="flex items-center gap-3">
        <div className={`relative w-10 h-10 rounded-full ${ status === "alert" ? "alert-ring-animation" : ""}`}>
          <img src={lightImgSrc} alt="Đèn báo" className="w-full h-full object-contain" />
        </div>
        <div className="flex flex-col">
          <span className="z-10 text-2xl font-bold text-black drop-shadow-lg">{label}</span>
          <span className="z-10 text-2xl text-center font-bold text-black drop-shadow-lg">{`(${current}/${required})`}</span>
        </div>
      </div>
    </div>
  );
};

// -----------------------------------------------------------------
// ----------------- HOOK useZoneData ĐÃ CẬP NHẬT -----------------
// -----------------------------------------------------------------
const useZoneData = () => {
  const [zoneData, setZoneData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Giữ lại TOKEN (API Python có thể vẫn cần nếu chưa đăng nhập qua cookie)
  const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
  // API Python mới
  const FRAPPE_API_METHOD = "ql_cong_viec_htmp.api.pccc.get_pccc_status";

  // Các cấu hình UI và Mapping giữ nguyên
  const UI_LAYOUT = useRef([
    { id: "kho_t1", label: "Kho", position: { top: "10%", left: "5.5%", width: "200px", height: "200px" }},
    { id: "khuon_t1", label: "Khuôn", position: { top: "10%", left: "19%", width: "300px", height: "200px" }},
    { id: "sx_t1", label: "Sản xuất", position: { top: "9%", left: "40%", width: "270px", height: "200px" }},
    { id: "vp_t1", label: "Văn phòng", position: { top: "9%", left: "58%", width: "190px", height: "200px" }},
    { id: "kho_t2", label: "Kho", isLShape: true, position: { top: "57%", left: "1%", width: "510px", height: "260px" }, clipPath: "polygon(0 0, 100% 0, 100% 62%, 48% 62%, 48% 100%, 0 100%)", textContainerStyle: { justifyContent: "flex-start", alignItems: "flex-start", padding: "80px" }},
    { id: "in_t2", label: "In hot sorting", position: { top: "82.5%", left: "18%", width: "250px", height: "90px" }},
    { id: "sx_t2", label: "Sản xuất", position: { top: "57%", left: "36%", width: "280px", height: "250px" }},
    { id: "vp_t2", label: "Văn phòng", position: { top: "57%", left: "55%", width: "270px", height: "250px" }},
  ]).current;
  const REQUIRED_PER_ID = useRef({ kho_t1: 4, kho_t2: 4, vp_t1: 2, vp_t2: 2, khuon_t1: 2, sx_t1: 4, sx_t2: 2, in_t2: 2 }).current;
  const ZONE_DEPT_MAP = useRef({
    kho_t1: [ "Nguyên Vật Liệu Sản Xuất", "Kho", "Kho - NVL", "Kho-nvl", "Văn phòng kho"],
    kho_t2: [ "Nguyên Vật Liệu Sản Xuất", "Kho", "Kho - NVL", "Kho-nvl", "Văn phòng kho"],
    vp_t1: ["Quản lý sản xuất", "QC", "HCNS", "Bảo vệ"],
    vp_t2: ["Quản lý sản xuất", "QC", "HCNS", "Bảo vệ"],
    khuon_t1: ["Khuôn", "Bảo dưỡng khuôn"],
    sx_t1: [ "Cải tiến", "Ca A", "Ca B", "Sản xuất", "Phòng sản xuất", "Kỹ thuật", "Cơ điện"],
    sx_t2: [ "Sản xuất", "Phòng sản xuất", "Kỹ thuật", "Cơ điện", "Cải tiến", "Ca A", "Ca B"],
    in_t2: ["In+ Hot", "Sorting + Lắp ráp"],
  }).current;

  // Hàm chuẩn hóa chuỗi giữ nguyên
  const norm = (s) => (s || "").toString().trim().toLowerCase();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // URL API Python mới
        const apiUrl = `https://apps.htmp.vn:444/api/method/${FRAPPE_API_METHOD}`;

        const staffRes = await fetch(apiUrl, {
          headers: {
            'Authorization': TOKEN, // Gửi token
            'Content-Type': 'application/json'
          }
        });

        if (!staffRes.ok) {
           const errorText = await staffRes.text();
           console.error("API Response Error Text (SoDoPhanBo):", errorText);
           throw new Error(`Lỗi API Frappe: ${staffRes.status} ${staffRes.statusText}`);
        }

        const staffData = await staffRes.json();
        // Dữ liệu từ API Python nằm trong 'message'
        const staffList = Array.isArray(staffData.message) ? staffData.message : [];

        // Tạo map bộ phận đã chuẩn hóa (giữ nguyên)
        const zoneDeptMapLower = {};
        Object.keys(ZONE_DEPT_MAP).forEach((zoneId) => {
          zoneDeptMapLower[zoneId] = ZONE_DEPT_MAP[zoneId].map((n) => norm(n));
        });

        // Xử lý dữ liệu cho từng khu vực (zone)
        const finalZoneData = UI_LAYOUT.map((zone) => {
          const deptListLower = zoneDeptMapLower[zone.id] || [];

          // Lọc nhân viên thuộc bộ phận VÀ có trạng thái "Yes"
          const assigned = staffList.filter((s) => {
            const pb = norm(s.phong_ban);
            // THAY ĐỔI: Kiểm tra s.trang_thai === "Yes"
            return pb && deptListLower.includes(pb) && s.trang_thai === "Yes";
          });

          const requiredForThisNode = REQUIRED_PER_ID[zone.id] ?? 0;
          const currentCount = assigned.length;
          const status = currentCount >= requiredForThisNode ? "ok" : "alert";

          return {
            ...zone,
            current: currentCount,
            required: requiredForThisNode,
            status,
            staffList: assigned, // Lưu danh sách nhân viên đã lọc cho modal
          };
        });

        setZoneData(finalZoneData);
        setError(null); // Xóa lỗi nếu thành công

      } catch (err) {
        console.error("Fetch Error in SoDoPhanBo:", err);
        setError(err.message || "Lỗi khi tải dữ liệu");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 3000000); // Giữ lại interval
    return () => clearInterval(interval);
  }, []); // Chỉ chạy 1 lần khi mount (các ref không thay đổi)

  return { zoneData, loading, error };
};

// Component chính cho trang Sơ Đồ (KHÔNG THAY ĐỔI)
function SoDoPhanBo() {
  const { zoneData, loading, error } = useZoneData();
  const [selectedZone, setSelectedZone] = useState(null);

  const handleOpenModal = (zone) => setSelectedZone(zone);
  const handleCloseModal = () => setSelectedZone(null);

  if (loading) {
    return <div className="p-8 text-center text-2xl">Đang tải dữ liệu sơ đồ...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-2xl text-red-500">Lỗi: {error}</div>;
  }

  return (
    <>
      <div className="flex flex-col items-center w-full pb-[50px] -mt-[32px]">
        <div className="flex flex-col items-center w-full">
          <div className="text-center w-full">
            <div
              className="relative w-[1540px] h-[640px] bg-cover bg-center"
              style={{ backgroundImage: `url(/sodo2.png)` }}
            >
              {zoneData.map((zone) => (
                <ZoneButton
                  key={zone.id}
                  {...zone}
                  onClick={() => handleOpenModal(zone)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <ZoneDetailModal
        isOpen={selectedZone !== null}
        onClose={handleCloseModal}
        zone={selectedZone}
      />
    </>
  );
}

export default SoDoPhanBo;