import React, { useState, useEffect } from "react";
import KhoiA from './KhoiA.jsx'; // Liên kết với khối A

// ==========================================================
// 1. MOCK HOOK DSNV (Lấy danh sách nhân viên)
// ==========================================================
function useEmployees() {
  const [allEmployees, setAllEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const fetchEmployees = async () => {
      try {
        const response = await fetch("https://ungdung.htmp.vn/api/dsnvall/");
        if (!response.ok) {
          throw new Error("Không thể tải danh sách nhân viên");
        }
        const data = await response.json();
        setAllEmployees(data);
      } catch (err) {
        setError(err.message);
        console.error("Lỗi fetch API DSNV:", err);
      }
      setLoading(false);
    };
    fetchEmployees();
  }, []);

  return { allEmployees, loading, error };
}

// ==========================================================
// 2. CẤU HÌNH DỮ LIỆU KHỞI TẠO
// ==========================================================

const initialKhoiAData = {
  // Hàng 1-3: An toàn
  at1: "", at2: "", at3: "", at4: "", at5: "", at6: "", at7: "", at8: "", at9: "OK",
  pc1: "", pc2: "", pc3: "", pc4: "", pc5: "", pc6: "", pc7: "", pc8: "", pc9: "OK",
  "5s1": "", "5s2": "", "5s3": "", "5s4": "", "5s5": "", "5s6": "", "5s7": "", "5s8": "", "5s9": "OK",
  // Hàng 5: Máy chạy
  m1: "", m2: "", m3: "", m4: "", m5: "", m6: "", m8: "", m9: "OK",
  // Hàng 7-8: Nhân sự
  kt1: "", kt2: "", kt3: "", kt4: "", kt5: "", kt6: "", kt7: "", kt8: "", kt9: "OK",
  sx1: "", sx2: "", sx3: "", sx4: "", sx5: "", sx6: "", sx7: "", sx8: "", sx9: "OK",
  // Hàng 10-13: Chất lượng
  qc1: "", qc2: "", qc3: "", qc4: "", qc5: "", qc6: "", qc7: "", qc8: "OK",
  cl1: "", cl2: "", cl3: "", cl4: "", cl5: "", cl6: "", cl7: "", cl8: "OK",
  ps1: "", ps2: "", ps3: "", ps4: "", ps5: "", ps6: "", ps7: "", ps8: "OK",
  ht1: "", ht2: "", ht3: "", ht4: "", ht5: "", ht6: "", ht7: "", ht8: "OK",
  ad1: "", ad2: "", ad3: "", ad4: "", ad5: "", ad6: "", ad7: "OK",
  ng1: "", ng2: "", ng3: "", ng4: "", ng5: "", ng6: "", ng7: "", ng8: "OK",
  // Hàng 18-19: Hiệu suất
  oe1: "", oe2: "", oe3: "", oe4: "", oe5: "", oe6: "", oe7: "OK",
  bt1: "", bt2: "", bt3: "", bt4: "", bt5: "", bt6: "", bt7: "OK",
  // Hàng 21: Nhựa hủy
  nh1: "", nh2: "", nh3: "", nh4: "OK",
  // Hàng 23: Thay khuôn
  tk1: "", tk2: "", tk3: "", tk4: "", tk5: "", tk6: "", tk7: "OK",
  // Hàng 25, 27, 29: Dừng máy
  oi1: "", oi2: "", oi3: "", oi4: "", oi5: "", oi6: "", oi7: "", oi8: "", oi9: "OK",
  xl1: "", xl2: "", xl3: "", xl4: "", xl5: "", xl6: "", xl7: "OK",
  dm1: "", dm2: "", dm3: "", dm4: "", dm5: "", dm6: "", dm8: "", dm7: "OK",
  // Hàng 31: Gia công phụ
  gc1: "", gc2: "", gc3: "", gc4: "", gc5: "", gc6: "OK",
  // Hàng 33: CVTC
  cv1: "", cv2: "", cv3: "", cv4: "", cv5: "OK",
  // Hàng 35: 4M
  "4m1": "", "4m2": "", "4m3": "", "4m4": "", "4m5": "", "4m6": "", "4m7": "OK",
  // Hàng 37: Cải tiến
  tc1: "", tc2: "", tc3: "", tc4: "", tc5: "OK",
};

// Hàm lấy ngày hiện tại định dạng YYYY-MM-DD theo giờ VN để khởi tạo
const getInitialVNDate = () => {
  const vnTime = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" }));
  const yyyy = vnTime.getFullYear();
  const mm = String(vnTime.getMonth() + 1).padStart(2, '0');
  const dd = String(vnTime.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const initialFormData = {
  manv: "",
  tennv: "",
  bophan: "",
  chucdanh: "",
  ngay: getInitialVNDate(), // Cập nhật khởi tạo đúng giờ VN
  caLamViec: "Ca X",
  viTri: "Tầng 1",
};

const getInitialLoiData = (numRows = 5) => {
  return Array.from({ length: numRows }, () => ({
    hang_muc: "",
    van_de: "",
    nguyen_nhan: "",
    giai_phap: "",
    pic: "",
    tinh_trang: "",
  }));
};

// ==========================================================
// 3. COMPONENT CHÍNH
// ==========================================================

export default function NhapDuLieu() {
  // --- State Management ---
  const { allEmployees, loading, error } = useEmployees();
  
  const [formData, setFormData] = useState(initialFormData);
  const [suggestions, setSuggestions] = useState([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(null);

  const [khoiAData, setKhoiAData] = useState(initialKhoiAData);
  const [bangLoiData, setBangLoiData] = useState(getInitialLoiData(5));
  const [resetKey, setResetKey] = useState(0);

  // --- API Constants ---
  const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";
  const DOCTYPE_API_URL = "https://apps.htmp.vn:444/api/resource/Bao%20cao%20san%20xuat%20hang%20ngay";

  // --- Handlers ---
  const handleManvChange = (e) => {
    const value = e.target.value;
    setFormData((prev) => ({
      ...prev,
      manv: value,
      tennv: "",
      bophan: "",
      chucdanh: "",
    }));

    if (value.length > 0) {
      const filteredSuggestions = allEmployees
        .filter((emp) => emp.manv.toLowerCase().includes(value.toLowerCase()))
        .slice(0, 10);
      setSuggestions(filteredSuggestions);
    } else {
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (employee) => {
    setFormData((prev) => ({
      ...prev,
      manv: employee.manv,
      tennv: employee.hovaten,
      bophan: employee.bophan,
      chucdanh: employee.chucdanh,
    }));
    setSuggestions([]);
  };
  
  // ✅✅✅ HÀM ĐÃ SỬA LỖI LOGIC NGÀY ✅✅✅
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    setFormData((prev) => {
        let newFormData = { ...prev, [name]: value };

        // ⚡ LOGIC TỰ ĐỘNG DATE THEO CA VÀ THEO GIỜ VIỆT NAM (GMT+7)
        if (name === "caLamViec") {
            // 1. Lấy giờ chuẩn VN bất kể máy tính đang ở múi giờ nào
            // Sử dụng toLocaleString để ép về múi giờ VN, tránh lỗi offset thủ công
            const vnTimeStr = new Date().toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" });
            const vnTime = new Date(vnTimeStr);
            
            const currentHour = vnTime.getHours();
            
            // Hàm hỗ trợ format ra chuỗi yyyy-mm-dd thủ công (để tránh lỗi toISOString)
            const formatDate = (dateObj) => {
                const yyyy = dateObj.getFullYear();
                const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
                const dd = String(dateObj.getDate()).padStart(2, '0');
                return `${yyyy}-${mm}-${dd}`;
            };

            if (value === "Ca X") {
                // Ca X: Luôn lấy ngày hiện tại (theo giờ VN)
                newFormData.ngay = formatDate(vnTime);
            } 
            else if (value === "Ca Y") {
                // Ca Y: Nếu từ 0h - 9h sáng thì tính là ngày hôm qua
                if (currentHour >= 0 && currentHour < 9) {
                    const yesterday = new Date(vnTime);
                    yesterday.setDate(vnTime.getDate() - 1);
                    newFormData.ngay = formatDate(yesterday);
                } else {
                    // Còn lại là ngày hiện tại
                    newFormData.ngay = formatDate(vnTime);
                }
            }
        }

        return newFormData;
    });
  };

  const handleKhoiAChange = (fieldName, value) => {
    setKhoiAData(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  const handleBangLoiChange = (newBangLoiData) => {
    setBangLoiData(newBangLoiData);
  };
  
  const handleAddLoiRow = () => {
    const newRow = {
      hang_muc: "", van_de: "", nguyen_nhan: "",
      giai_phap: "", pic: "", tinh_trang: ""
    };
    setBangLoiData(prevData => [...prevData, newRow]);
  };

  // ==========================================================
  // ⚡ LOGIC GỬI BÁO CÁO
  // ==========================================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    if (!formData.tennv || formData.tennv.trim() === "") {
        setSubmitError("❌ Lỗi: Vui lòng chọn Mã Nhân Viên hợp lệ để hệ thống tự điền Tên.");
        setIsSubmitting(false);
        return;
    }

    try {
      // 🔴 CHECK TRÙNG
      const filters = [
        ["date", "=", formData.ngay],
        ["vi_tri", "=", formData.viTri],
        ["ca_sx", "=", formData.caLamViec]
      ];

      const checkParams = new URLSearchParams({
        filters: JSON.stringify(filters),
        fields: JSON.stringify(["name"])
      });

      const checkResponse = await fetch(`${DOCTYPE_API_URL}?${checkParams.toString()}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `token ${API_TOKEN}`,
        },
      });

      if (!checkResponse.ok) {
        throw new Error("Lỗi kết nối server khi kiểm tra dữ liệu trùng lặp.");
      }

      const checkResult = await checkResponse.json();

      if (checkResult.data && checkResult.data.length > 0) {
        const existingID = checkResult.data[0].name;
        throw new Error(`⛔ Đã tồn tại báo cáo: ${formData.viTri} - ${formData.caLamViec} ngày ${formData.ngay}. (ID: ${existingID})`);
      }

      // 🔴 GỬI DỮ LIỆU
      const docData = {
        ma_nv: formData.manv,
        ten_nv: formData.tennv,
        chuc_danh: formData.chucdanh,
        date: formData.ngay,
        ca_sx: formData.caLamViec,
        vi_tri: formData.viTri,
        
        ...khoiAData,

        ds_loi: bangLoiData.filter(
          row => Object.values(row).some(val => val !== "")
        )
      };

      const response = await fetch(DOCTYPE_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `token ${API_TOKEN}`,
        },
        body: JSON.stringify(docData),
      });

      const result = await response.json();
      
      if (!response.ok) {
        const serverMessages = result._server_messages
          ? JSON.parse(result._server_messages).join(", ")
          : null;
        throw new Error(
          result.exception ||
          serverMessages ||
          result.message ||
          "Lỗi không xác định từ server"
        );
      }

      setSubmitSuccess(
        `✅ Gửi thành công báo cáo cho ${result.data.ten_nv} (ID: ${result.data.name})`
      );

      setFormData((prev) => ({
        ...prev,
        manv: "",
        tennv: "",
        bophan: "",
        chucdanh: "",
      }));

      setKhoiAData(initialKhoiAData);
      setBangLoiData(getInitialLoiData(5));
      setResetKey(prevKey => prevKey + 1);

      setTimeout(() => setSubmitSuccess(null), 5000);

    } catch (err) {
      console.error("Lỗi quy trình gửi báo cáo:", err);
      setSubmitError(err.message);
      setTimeout(() => setSubmitError(null), 8000);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- CSS ---
  const inputBaseClass =
    "w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors";
  const readOnlyClass = "bg-gray-100 cursor-not-allowed";

  // --- RENDER ---
  return (
    <div className="py-4 md:py-6 bg-white rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold mb-5 text-gray-800 border-b pb-2 px-4 md:px-6">
        📝 Nhập Báo Cáo
      </h2>

      {loading && (
        <div className="text-center p-4 bg-blue-50 text-blue-700 rounded-lg mx-4 md:px-6">
          Đang tải danh sách nhân viên...
        </div>
      )}
      {error && (
        <div className="text-center p-4 bg-red-50 text-red-700 rounded-lg mx-4 md:px-6">
          Lỗi: {error}
        </div>
      )}

      {/* FORM NHẬP LIỆU */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col lg:flex-row lg:flex-wrap items-end gap-2 px-4 md:px-6"
      >
        {/* MÃ NHÂN VIÊN */}
        <div className="relative w-full lg:flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Mã Nhân Viên
          </label>
          <input
            type="text"
            id="manv"
            name="manv"
            className={inputBaseClass}
            value={formData.manv}
            onChange={handleManvChange}
            autoComplete="off"
            placeholder="Gõ để tìm..."
            disabled={loading}
          />
          {suggestions.length > 0 && (
            <ul className="absolute z-20 w-full bg-white border border-gray-300 rounded-md mt-1 shadow-lg max-h-60 overflow-y-auto">
              {suggestions.map((emp) => (
                <li
                  key={emp.manv}
                  className="p-2 hover:bg-gray-100 cursor-pointer"
                  onClick={() => handleSuggestionClick(emp)}
                >
                  <strong>{emp.manv}</strong> - {emp.hovaten}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* TÊN NHÂN VIÊN */}
        <div className="w-full lg:flex-[2]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tên Nhân Viên
          </label>
          <input
            type="text"
            name="tennv"
            className={`${inputBaseClass} ${readOnlyClass}`}
            value={formData.tennv}
            readOnly
            placeholder="Tự động điền"
          />
        </div>

        {/* BỘ PHẬN */}
        <div className="w-full lg:flex-[2]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Bộ Phận
          </label>
          <input
            type="text"
            name="bophan"
            className={`${inputBaseClass} ${readOnlyClass}`}
            value={formData.bophan}
            readOnly
            placeholder="Tự động điền"
          />
        </div>

        {/* CHỨC DANH */}
        <div className="w-full lg:flex-[2]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Chức Danh
          </label>
          <input
            type="text"
            name="chucdanh"
            className={`${inputBaseClass} ${readOnlyClass}`}
            value={formData.chucdanh}
            readOnly
            placeholder="Tự động điền"
          />
        </div>

        {/* 🟢 1. CA LÀM VIỆC (CHUYỂN SANG TRÁI) */}
        <div className="w-full lg:flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Ca Làm Việc
          </label>
          <select
            name="caLamViec"
            className={inputBaseClass}
            value={formData.caLamViec}
            onChange={handleInputChange}
          >
            <option value="Ca X">Ca X</option>
            <option value="Ca Y">Ca Y</option>
          </select>
        </div>

        {/* 🟢 2. NGÀY (CHUYỂN SANG PHẢI & KHÓA LẠI) */}
        <div className="w-full lg:flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Ngày (Tự động)
          </label>
          <input
            type="date"
            name="ngay"
            className={`${inputBaseClass} ${readOnlyClass}`} // Thêm style readonly
            value={formData.ngay}
            // readOnly // Khóa không cho sửa
            // onChange={handleInputChange} // Không cần onChange nữa vì đã readOnly
          />
        </div>

        {/* VỊ TRÍ */}
        <div className="w-full lg:flex-[2]">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Vị Trí
          </label>
          <select
            name="viTri"
            className={inputBaseClass}
            value={formData.viTri}
            onChange={handleInputChange}
          >
            <option value="Tầng 1">Tầng 1</option>
            {/* <option value="Tầng 1.1">Tầng 1.1</option> */}
            <option value="Tầng 2">Tầng 2</option>
            <option value="EERO">EERO</option>
            <option value="Phòng In">Phòng In</option>
            <option value="Kho NVL">Kho NVL</option>
          </select>
        </div>

        {/* NÚT GỬI */}
        <div className="w-full lg:w-auto">
          <button
            type="submit"
            className="w-full lg:w-auto px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transition-all disabled:opacity-50 disabled:cursor-wait"
            disabled={loading || isSubmitting}
          >
            {isSubmitting ? "Đang xử lý..." : "Gửi Báo Cáo"}
          </button>
        </div>
      </form>

      {/* THÔNG BÁO TRẠNG THÁI */}
      <div className="mt-4 px-4 md:px-6">
        {submitSuccess && (
          <div className="text-center p-3 bg-green-50 text-green-700 rounded-lg font-medium border border-green-200">
            {submitSuccess}
          </div>
        )}
        {submitError && (
          <div className="text-center p-3 bg-red-50 text-red-700 rounded-lg font-medium border border-red-200">
            {submitError}
          </div>
        )}
      </div>

      {/* COMPONENT KHỐI A & BẢNG LỖI */}
      <KhoiA
        viTri={formData.viTri}
        khoiAData={khoiAData}
        onKhoiAChange={handleKhoiAChange}
        bangLoiData={bangLoiData}
        onBangLoiChange={handleBangLoiChange}
        onAddLoiRow={handleAddLoiRow}
        resetKey={resetKey}
      />
    </div>
  );
}