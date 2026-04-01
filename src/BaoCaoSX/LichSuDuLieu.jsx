import React, { useState, useEffect, useMemo } from "react"; 
import KhoiA from './KhoiA.jsx';

// ==========================================================
// 💡 CẤU HÌNH URL API GỐC (QUAN TRỌNG)
// ==========================================================
const API_BASE_URL = "https://apps.htmp.vn:444"; 
const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";

// --- (Giữ nguyên initialKhoiAData, getInitialLoiData) ---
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
  ng1: "", ng2: "", ng3: "", ng4: "", ng5: "", ng6: "", ng7: "", ng8: "OK",ng_9: "",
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

const getInitialLoiData = (numRows = 5) => {
  return Array.from({ length: numRows }, () => ({
    hang_muc: "", van_de: "", nguyen_nhan: "",
    giai_phap: "", pic: "", tinh_trang: "",
  }));
};

// --- Component Icon Lọc ---
const FilterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-funnel-fill inline-block ml-1 cursor-pointer text-gray-400 hover:text-gray-600" viewBox="0 0 16 16">
      <path d="M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.128.334L10 8.692V13.5a.5.5 0 0 1-.342.474l-3 1.5A.5.5 0 0 1 6 14.5V8.692L1.628 3.834A.5.5 0 0 1 1.5 3.5v-2z"/>
    </svg>
);

// ==========================================================
// 💡 HÀM CHUẨN HÓA NGÀY
// ==========================================================
const normalizeDate = (dateString) => {
    if (!dateString) return '';
    if (dateString.length >= 10 && dateString[4] === '-' && dateString[7] === '-') {
        return dateString.substring(0, 10);
    }
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return ''; 
        return date.toISOString().split('T')[0];
    } catch {
        return '';
    }
};

// --- COMPONENT LỊCH SỬ DỮ LIỆU ---

export default function LichSuDuLieu() {
  // === STATE ===
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Lưu headers vào state
  const [myHeaders, setMyHeaders] = useState({
      "Authorization": `token ${API_TOKEN}`,
      "Content-Type": "application/json",
  });

  // === STATE MODAL ===
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState(null);
  const [currentDocName, setCurrentDocName] = useState(null);
  const [resetKey, setResetKey] = useState(0); 
  const [editedFormData, setEditedFormData] = useState({});
  const [editedKhoiAData, setEditedKhoiAData] = useState(initialKhoiAData);
  const [editedBangLoiData, setEditedBangLoiData] = useState([]);

  // --- STATE LỌC (ĐÃ SỬA: DEFAULT DATE = HÔM QUA) ---
  const [filters, setFilters] = useState({
    ma_nv: '',
    chuc_danh: '',
    ten_nv: '',
    // 🟢 SỬA TẠI ĐÂY: Lấy ngày hôm nay trừ 1 ngày
    date: (() => {
        const d = new Date();
        d.setDate(d.getDate() - 1);
        return d.toISOString().split('T')[0];
    })(),
    ca_sx: '',
    vi_tri: ''
  });
  
  const [showFilterInputs, setShowFilterInputs] = useState({
    date: true 
  });

  const handleFilterChange = (column, value) => {
    setFilters(prev => ({ ...prev, [column]: value }));
  };

  const toggleFilter = (column) => {
    setShowFilterInputs(prev => ({ ...prev, [column]: !prev[column] }));
  };

  const inputBaseClass = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500";
  const readOnlyClass = "bg-gray-100 cursor-not-allowed";

  // === TẢI DỮ LIỆU BAN ĐẦU ===
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      
      const doctype = "Bao%20cao%20san%20xuat%20hang%20ngay";
      const fields = JSON.stringify([
        "name", "ma_nv", "chuc_danh", "ten_nv",
        "date", "ca_sx", "vi_tri"
      ]);
      
      const API_URL = `${API_BASE_URL}/api/resource/${doctype}?fields=${encodeURIComponent(fields)}&limit_page_length=0`;
      
      try {
        const response = await fetch(API_URL, { headers: myHeaders }); 
        if (!response.ok) {
          throw new Error(`Lỗi API: ${response.status} ${response.statusText}`);
        }
        const result = await response.json();
        console.log("--- DỮ LIỆU BÁO CÁO THÔ TỪ API ---", result.data);
        setData(result.data || []);
      } catch (err) {
        setError(err.message); 
      } finally {
        setLoading(false); 
      }
    };

    fetchData();
  }, [myHeaders]); 

  // --- HÀM XỬ LÝ API ---

  const handleEditClick = (docName) => {
    setIsModalOpen(true);
    setModalLoading(true);
    setModalError(null);
    setCurrentDocName(docName);
    fetchFullDocument(docName);
  };

  const fetchFullDocument = async (docName) => {
    const doctype = "Bao%20cao%20san%20xuat%20hang%20ngay";
    const FETCH_URL = `${API_BASE_URL}/api/resource/${doctype}/${docName}`; 

    try {
      const response = await fetch(FETCH_URL, { headers: myHeaders });
      if (!response.ok) {
        throw new Error(`Không thể tải dữ liệu chi tiết: ${response.statusText}`);
      }
      const result = await response.json();
      const fullDoc = result.data;

      setEditedFormData({
        ma_nv: fullDoc.ma_nv,
        ten_nv: fullDoc.ten_nv,
        chuc_danh: fullDoc.chuc_danh,
        date: fullDoc.date,
        ca_sx: fullDoc.ca_sx,
        vi_tri: fullDoc.vi_tri,
      });

      const khoiADataFromDoc = { ...fullDoc };
      // Xóa các trường không thuộc Khối A để tránh trùng lặp
      delete khoiADataFromDoc.ma_nv;
      delete khoiADataFromDoc.ten_nv;
      delete khoiADataFromDoc.chuc_danh;
      delete khoiADataFromDoc.date;
      delete khoiADataFromDoc.ca_sx;
      delete khoiADataFromDoc.vi_tri;
      delete khoiADataFromDoc.name;
      delete khoiADataFromDoc.owner;
      delete khoiADataFromDoc.ds_loi; 
      
      setEditedKhoiAData({ ...initialKhoiAData, ...khoiADataFromDoc });
      setEditedBangLoiData(fullDoc.ds_loi || []); 
      setResetKey(prevKey => prevKey + 1);

    } catch (err) {
      setModalError(err.message);
    } finally {
      setModalLoading(false);
    }
  };

  const handleSaveChanges = async () => {
    if (!currentDocName) return;

    setModalLoading(true); 
    setModalError(null);

    const doctype = "Bao%20cao%20san%20xuat%20hang%20ngay";
    const UPDATE_URL = `${API_BASE_URL}/api/resource/${doctype}/${currentDocName}`;

    const bodyPayload = {
      ...editedFormData,    
      ...editedKhoiAData,   
      ds_loi: editedBangLoiData 
    };

    try {
      const response = await fetch(UPDATE_URL, {
        method: "PUT",
        headers: myHeaders,
        body: JSON.stringify(bodyPayload),
      });

      if (!response.ok) {
        const errorData = await response.json(); 
        throw new Error(`Lỗi khi cập nhật: ${errorData.message || response.statusText}`);
      }
      
      const result = await response.json(); 
      const updatedItemFromServer = result.data;

      setData(prevData => 
        prevData.map(item => 
          item.name === updatedItemFromServer.name 
          ? { 
              ...item, 
              ma_nv: updatedItemFromServer.ma_nv,
              ten_nv: updatedItemFromServer.ten_nv,
              chuc_danh: updatedItemFromServer.chuc_danh,
              date: updatedItemFromServer.date,
              ca_sx: updatedItemFromServer.ca_sx,
              vi_tri: updatedItemFromServer.vi_tri,
            }
          : item
        )
      );
      
      handleModalClose();

    } catch (err) {
      console.error("Lỗi khi lưu thay đổi:", err);
      setModalError(`Lỗi: ${err.message}`); 
    } finally {
      setModalLoading(false); 
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setCurrentDocName(null);
    setModalError(null);
    setModalLoading(false);
    setEditedFormData({});
    setEditedKhoiAData(initialKhoiAData);
    setEditedBangLoiData([]);
    setResetKey(prevKey => prevKey + 1); 
  };

  const handleDeleteClick = async (itemId) => {
    const isConfirmed = window.confirm("Bạn có chắc chắn muốn xóa hàng này?");
    if (!isConfirmed) return; 

    const doctype = "Bao%20cao%20san%20xuat%20hang%20ngay";
    const DELETE_URL = `${API_BASE_URL}/api/resource/${doctype}/${itemId}`;

    try {
      const response = await fetch(DELETE_URL, {
        method: "DELETE",
        headers: myHeaders, 
      });
      if (!response.ok) throw new Error(`Lỗi khi xóa: ${response.statusText}`);
      setData(prevData => prevData.filter(item => item.name !== itemId));
    } catch (err) {
      console.error("Lỗi khi xóa item:", err);
      setError(`Không thể xóa item: ${err.message}`); 
    }
  };

  // --- CÁC HÀM XỬ LÝ CHANGE INPUT CHO MODAL ---
  
  const handleModalFormChange = (e) => {
    const { name, value } = e.target;
    setEditedFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleModalKhoiAChange = (fieldName, value) => {
    setEditedKhoiAData(prev => ({ ...prev, [fieldName]: value }));
  };

  const handleModalBangLoiChange = (newBangLoiData) => {
    setEditedBangLoiData(newBangLoiData);
  };

  const handleModalAddLoiRow = () => {
    const newRow = { 
      hang_muc: "", van_de: "", nguyen_nhan: "", 
      giai_phap: "", pic: "", tinh_trang: "" 
    };
    setEditedBangLoiData(prevData => [...prevData, newRow]);
  };

  
  // ==========================================================
  // 💡 LOGIC LỌC CHÍNH ĐÃ SỬ DỤNG HÀM CHUẨN HÓA NGÀY
  // ==========================================================
  const filteredHistoryData = useMemo(() => {
    const filterDate = filters.date;
    const filterNormalizedDate = normalizeDate(filterDate);
    
    return data.filter((item, index) => {
      return Object.keys(filters).every(key => {
        const filterValue = filters[key];
        if (!filterValue) return true;  
        
        // --- Xử lý riêng cho trường ngày (date) ---
        if (key === 'date') {
            const itemOriginalDate = item.date;
            const itemNormalizedDate = normalizeDate(itemOriginalDate);
            const match = itemNormalizedDate === filterNormalizedDate;
            return match;
        }
        // --- Xử lý cho các trường text còn lại ---
        const itemValue = item[key] ? item[key].toString() : '';
        return itemValue.toLowerCase().includes(filterValue.toLowerCase());
      });
    });
  }, [data, filters]);

  // --- 🎨 RENDER GIAO DIỆN ---

  if (loading) {
    return (
      <div className="p-4 bg-white rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-2 text-gray-700">Đang tải...</h2>
        <div className="flex justify-center items-center h-64">
          <p className="text-gray-500">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-white rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-2 text-gray-700">Lỗi</h2>
        <div className="flex justify-center items-center h-64 flex-col">
          <p className="text-red-500 font-semibold">Không thể tải dữ liệu: {error}</p>
        </div>
        <p className="text-sm text-gray-500 mt-2">Vui lòng kiểm tra lại kết nối mạng hoặc đường dẫn API.</p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-white rounded-xl shadow relative">
      <h2 className="text-xl font-semibold mb-4 text-gray-700 border-b pb-2">
        Tổng số báo cáo: {filteredHistoryData.length}
      </h2>
      
      {/* Container Bảng Lịch sử */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase w-16">STT</th>
              
              {/* --- Cột Mã NV --- */}
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                <div className="flex items-center">
                  Mã NV
                  <span onClick={() => toggleFilter('ma_nv')}><FilterIcon /></span>
                </div>
                {showFilterInputs['ma_nv'] && (
                  <input type="text" placeholder="Lọc..." className="w-full mt-1 p-1 border rounded text-xs text-gray-900 font-normal" value={filters['ma_nv']} onChange={(e) => handleFilterChange('ma_nv', e.target.value)} onClick={(e) => e.stopPropagation()} />
                )}
              </th>
              {/* --- Cột Chức danh --- */}
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                <div className="flex items-center">
                  Chức danh
                  <span onClick={() => toggleFilter('chuc_danh')}><FilterIcon /></span>
                </div>
                {showFilterInputs['chuc_danh'] && (
                  <input type="text" placeholder="Lọc..." className="w-full mt-1 p-1 border rounded text-xs text-gray-900 font-normal" value={filters['chuc_danh']} onChange={(e) => handleFilterChange('chuc_danh', e.target.value)} onClick={(e) => e.stopPropagation()} />
                )}
              </th>
              {/* --- Cột Tên NV --- */}
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                <div className="flex items-center">
                  Tên NV
                  <span onClick={() => toggleFilter('ten_nv')}><FilterIcon /></span>
                </div>
                {showFilterInputs['ten_nv'] && (
                  <input type="text" placeholder="Lọc..." className="w-full mt-1 p-1 border rounded text-xs text-gray-900 font-normal" value={filters['ten_nv']} onChange={(e) => handleFilterChange('ten_nv', e.target.value)} onClick={(e) => e.stopPropagation()} />
                )}
              </th>
              
              {/* --- Cột Ngày --- */}
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                <div className="flex items-center">
                  Ngày
                  <span onClick={() => toggleFilter('date')}><FilterIcon /></span>
                </div>
                {showFilterInputs['date'] && (
                  <input 
                    type="date"
                    className="w-full mt-1 p-1 border rounded text-xs text-gray-900 font-normal" 
                    value={filters['date']} 
                    onChange={(e) => handleFilterChange('date', e.target.value)} 
                    onClick={(e) => e.stopPropagation()} 
                  />
                )}
              </th>
              
              {/* --- Cột Ca --- */}
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                <div className="flex items-center">
                  Ca
                  <span onClick={() => toggleFilter('ca_sx')}><FilterIcon /></span>
                </div>
                {showFilterInputs['ca_sx'] && (
                  <select 
                    className="w-full mt-1 p-1 border rounded text-xs text-gray-900 font-normal" 
                    value={filters['ca_sx']} 
                    onChange={(e) => handleFilterChange('ca_sx', e.target.value)} 
                    onClick={(e) => e.stopPropagation()}
                  >
                    <option value="">Tất cả</option>
                    <option value="Ca X">Ca X</option>
                    <option value="Ca Y">Ca Y</option>
                  </select>
                )}
              </th>
              
              {/* --- Cột Vị trí --- */}
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                <div className="flex items-center">
                  Vị trí
                  <span onClick={() => toggleFilter('vi_tri')}><FilterIcon /></span>
                </div>
                {showFilterInputs['vi_tri'] && (
                  <select 
                    className="w-full mt-1 p-1 border rounded text-xs text-gray-900 font-normal" 
                    value={filters['vi_tri']} 
                    onChange={(e) => handleFilterChange('vi_tri', e.target.value)} 
                    onClick={(e) => e.stopPropagation()}
                  >
                    <option value="">Tất cả</option>
                    <option value="Tầng 1">Tầng 1</option>
                    <option value="Tầng 2">Tầng 2</option>
                    <option value="EERO">EERO</option>
                    <option value="Phòng In">Phòng In</option>
                    <option value="Kho NVL">Kho NVL</option>
                  </select>
                )}
              </th>
              
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hành động</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredHistoryData.length > 0 ? (
              filteredHistoryData.map((item, index) => (
                <tr key={item.name} className="hover:bg-gray-50">
                  <td className="px-4 py-4 text-sm text-gray-500">{index + 1}</td>
                  <td className="px-4 py-4 text-sm text-blue-600 font-medium">{item.ma_nv}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{item.chuc_danh}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{item.ten_nv}</td>
                  <td className="px-4 py-4 text-sm text-gray-500">{item.date}</td>
                  <td className="px-4 py-4 text-sm text-gray-500">{item.ca_sx}</td>
                  <td className="px-4 py-4 text-sm text-gray-500">{item.vi_tri}</td>
                  <td className="px-4 py-4 text-sm font-medium">
                    <button
                      onClick={() => handleEditClick(item.name)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Sửa
                    </button>
                    <span className="mx-2 text-gray-300">|</span>
                    <button
                      onClick={() => handleDeleteClick(item.name)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="px-4 py-6 text-center text-gray-500">
                  Không tìm thấy dữ liệu phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* --- MODAL SỬA CHỮA --- */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
          onClick={handleModalClose} 
        >
          <div 
            className="bg-white rounded-lg shadow-xl w-full h-full flex flex-col"
            onClick={(e) => e.stopPropagation()} 
          >
            
            {/* 1. Tiêu đề Modal */}
            <div className="flex justify-between items-center border-b p-6 pb-3 sticky top-0 bg-white z-10">
              <h3 className="text-xl font-semibold text-gray-800">
                Chỉnh sửa Báo Cáo: {currentDocName}
              </h3>
              <button 
                onClick={handleModalClose}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                &times;
              </button>
            </div>
            
            {/* 2. Nội dung Modal */}
            <div className="flex-1 overflow-y-auto p-6">
              {modalLoading ? (
                <div className="flex justify-center items-center h-64">
                  <p className="text-gray-500 text-lg">Đang tải dữ liệu chi tiết...</p>
                </div>
              ) : modalError ? (
                <div className="text-center p-4 bg-red-50 text-red-700 rounded-lg">
                  <p className="font-semibold">Lỗi!</p>
                  <p>{modalError}</p>
                  <button
                    onClick={() => fetchFullDocument(currentDocName)}
                    className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md"
                  >
                    Thử lại
                  </button>
                </div>
              ) : (
                <>
                  {/* A. FORM 6 TRƯỜNG */}
                  <div className="flex flex-col lg:flex-row lg:flex-wrap gap-4 mb-6">
                    <div className="w-full lg:flex-1">
                      <label className="block text-sm font-medium text-gray-700">Mã nhân viên</label>
                      <input 
                        type="text" 
                        name="ma_nv"
                        value={editedFormData.ma_nv || ""}
                        readOnly 
                        className={`${inputBaseClass} ${readOnlyClass}`}
                      />
                    </div>
                    <div className="w-full lg:flex-[2]">
                      <label className="block text-sm font-medium text-gray-700">Tên nhân viên</label>
                      <input 
                        type="text" 
                        name="ten_nv"
                        value={editedFormData.ten_nv || ""}
                        onChange={handleModalFormChange}
                        className={inputBaseClass}
                      />
                    </div>
                    <div className="w-full lg:flex-[2]">
                      <label className="block text-sm font-medium text-gray-700">Chức danh</label>
                      <input 
                        type="text" 
                        name="chuc_danh"
                        value={editedFormData.chuc_danh || ""}
                        onChange={handleModalFormChange}
                        className={inputBaseClass}
                      />
                    </div>
                    <div className="w-full lg:flex-1">
                      <label className="block text-sm font-medium text-gray-700">Ngày báo cáo</label>
                      <input 
                        type="date" 
                        name="date"
                        value={editedFormData.date || ""}
                        // 1. Thêm thuộc tính readOnly để chặn nhập liệu
                        // readOnly 
                        // 2. Thêm class CSS màu xám để báo hiệu ô này bị khóa
                        className={`${inputBaseClass} ${readOnlyClass}`}
                        // Lưu ý: Không cần xóa onChange vì readOnly đã chặn tương tác, 
                        // nhưng để code sạch hơn bạn có thể bỏ onChange ở đây.
                      />
                    </div>
                    <div className="w-full lg:flex-1">
                      <label className="block text-sm font-medium text-gray-700">Ca sản xuất</label>
                      <select
                        name="ca_sx"
                        value={editedFormData.ca_sx || "Ca X"}
                        onChange={handleModalFormChange}
                        className={inputBaseClass}
                      >
                        <option value="Ca X">Ca X</option>
                        <option value="Ca Y">Ca Y</option>
                      </select>
                    </div>
                    <div className="w-full lg:flex-[2]">
                      <label className="block text-sm font-medium text-gray-700">Vị trí</label>
                      <select 
                        name="vi_tri"
                        value={editedFormData.vi_tri || "Tầng 1"}
                        onChange={handleModalFormChange}
                        className={inputBaseClass}
                      >
                        <option value="Tầng 1">Tầng 1</option>
                        <option value="Tầng 2">Tầng 2</option>
                        <option value="EERO">EERO</option>
                        <option value="Phòng In">Phòng In</option>
                        <option value="Kho NVL">Kho NVL</option>
                      </select>
                    </div>
                  </div>

                  {/* B. COMPONENT <KhoiA /> */}
                  <KhoiA 
                  viTri={editedFormData.vi_tri}
                    khoiAData={editedKhoiAData} 
                    onKhoiAChange={handleModalKhoiAChange}
                    bangLoiData={editedBangLoiData}
                    onBangLoiChange={handleModalBangLoiChange}
                    onAddLoiRow={handleModalAddLoiRow}
                    resetKey={resetKey}
                    isReadOnly={false}
                  />
                </>
              )}
            </div>

            {/* 3. Chân Modal */}
            <div className="flex justify-end space-x-3 sticky bottom-0 bg-white z-10 p-6 pt-4 border-t">
              <button
                onClick={handleModalClose}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                disabled={modalLoading}
              >
                Hủy
              </button>
              <button
                onClick={handleSaveChanges}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                disabled={modalLoading}
              >
                {modalLoading ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}