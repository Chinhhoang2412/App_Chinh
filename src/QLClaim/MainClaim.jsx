import React, { useState, useEffect } from 'react';
import ModelThemMoi from './ModelThemMoi'; 
import * as XLSX from 'xlsx'; // Import thư viện xuất file Excel

const ADMIN_ID = "MASTER_ADMIN_CODE"; 
const FRAPPE_TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
const BASE_FRAPPE_URL = "https://apps.htmp.vn:444";
const UPLOAD_TEMP_URL = "https://apps.htmp.vn:445/api/upload-temp-kaizen";
const COMMIT_IMAGE_URL = "https://apps.htmp.vn:445/api/commit-kaizen-image";
const DOCTYPE_AUTH = "QL tai khoan claim san pham";
const DOCTYPE_HISTORY = "QL Lich su tra cuu claim san pham"; // Doctype lưu lịch sử tra cứu

// --- COMPONENT HIỂN THỊ ẢNH BẢO MẬT ---
const SecureImage = ({ path, token, label, heightClass = "h-full", mode = "cover" }) => {
  const [imgSrc, setImgSrc] = useState(null);
  
  useEffect(() => {
    if (!path) { setImgSrc(null); return; }
    const fetchImg = async () => {
      try {
        const fileBaseUrl = "https://apps.htmp.vn:445";
        let fullUrl = path.startsWith('http') ? path : `${fileBaseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
        const res = await fetch(fullUrl, { headers: { 'Authorization': token } });
        if (res.ok) {
          const blob = await res.blob();
          setImgSrc(URL.createObjectURL(blob));
        }
      } catch (e) { console.error("Lỗi tải ảnh", e); }
    };
    fetchImg();
    return () => { if (imgSrc) URL.revokeObjectURL(imgSrc); };
  }, [path, token]);

  const imgClass = mode === "contain" 
    ? "max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl" 
    : `w-full object-cover rounded-lg border border-slate-200 shadow-sm ${heightClass} cursor-zoom-in hover:scale-105 transition-transform duration-300`;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      {label && <p className="text-[10px] font-bold text-slate-500 uppercase px-1 mb-1 w-full text-left">{label}</p>}
      {path ? (
        imgSrc ? <img src={imgSrc} className={imgClass} alt={label} /> 
        : <div className={`animate-pulse bg-slate-100 rounded-lg w-full ${heightClass}`}></div>
      ) : (
        <div className={`flex flex-col items-center justify-center bg-slate-50 rounded-lg border border-dashed border-slate-300 w-full ${heightClass}`}>
          <i className="fa-regular fa-image text-slate-300 text-2xl mb-2"></i>
          <span className="text-[10px] text-slate-400 italic">Không có ảnh</span>
        </div>
      )}
    </div>
  );
};

export default function MainClaim() {
  const [currentUserMaNv, setCurrentUserMaNv] = useState('');
  const [currentUserFullName, setCurrentUserFullName] = useState('Đang tải...');
  const [currentDept, setCurrentDept] = useState('');
  const [canCreateClaim, setCanCreateClaim] = useState(false); 
  const [isAdmin, setIsAdmin] = useState(false);

  const [searchKey, setSearchKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [noData, setNoData] = useState(false);
  const [globalData, setGlobalData] = useState([]); 
  const [filteredData, setFilteredData] = useState([]); 
  const [currentFilter, setCurrentFilter] = useState(null); 
  const [qcCount, setQcCount] = useState(0);
  const [khCount, setKhCount] = useState(0);

  const [showFormModal, setShowFormModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('Cập Nhật Bản Ghi Lỗi Mới');
  const [isSavingForm, setIsSavingForm] = useState(false);
  
  const [previewImage, setPreviewImage] = useState(null);
  
  // STATE CHO LỊCH SỬ TRA CỨU
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyData, setHistoryData] = useState([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  const [showWhitelistModal, setShowWhitelistModal] = useState(false);
  const [whitelistData, setWhitelistData] = useState([]); 
  const [isWhitelistLoading, setIsWhitelistLoading] = useState(false);
  const [allNvFromApi, setAllNvFromApi] = useState([]); 
  const [searchNvKeyword, setSearchNvKeyword] = useState('');
  const [suggestedNvList, setSuggestedNvList] = useState([]);
  const [selectedNvToAdd, setSelectedNvToAdd] = useState(null);

  const initialFormState = {
    name: '', ma_sp: '', ngay: new Date().toISOString().slice(0, 10),
    loai_ng: 'QC CLAIM', loai: 'Inform', cong_doan: 'Ép Injection', van_de_ng: '',
    chi_tiet_ng: '', khach_hang: '', so_may: '', ca_lv: 'Ca X', anh_ng: null, raw_file_anh: null
  };
  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    let maNvToCheck = "";
    const storedEmployee = localStorage.getItem('employee');
    if (storedEmployee) {
      try {
        const parsed = JSON.parse(storedEmployee);
        maNvToCheck = parsed.ma_nv || parsed.manv || "";
        setCurrentUserMaNv(maNvToCheck);
        setCurrentUserFullName(parsed.ho_va_ten || "Người dùng");
        setCurrentDept(parsed.bo_phan || parsed.phong_ban || "");
      } catch (e) { console.error("Lỗi parse employee:", e); }
    }

    const verifyCreatePermission = async (maNv) => {
      if (!maNv) { setCanCreateClaim(false); return; }
      if (maNv === ADMIN_ID) {
        setCurrentDept("Cải tiến"); setIsAdmin(true); setCanCreateClaim(true);
        return;
      }
      try {
        const response = await fetch(`${BASE_FRAPPE_URL}/api/resource/${DOCTYPE_AUTH}?filters=[["ma_nv","=","${maNv}"]]&fields=["name"]`, {
          method: 'GET',
          headers: { 'Authorization': FRAPPE_TOKEN, 'Content-Type': 'application/json' }
        });
        const data = await response.json();
        if (data && data.data && data.data.length > 0) { setCanCreateClaim(true); } 
        else { setCanCreateClaim(false); }
      } catch (error) {
        console.error("Lỗi kiểm tra phân quyền Frappe:", error);
        setCanCreateClaim(false); 
      }
    };
    verifyCreatePermission(maNvToCheck);
  }, []);

  // --- LOGIC 1: GHI NHẬN LỊCH SỬ TRA CỨU ---
  const logSearchHistory = async (searchVal) => {
    try {
      // Định dạng ngày giờ chuẩn Frappe: YYYY-MM-DD HH:mm:ss
      const now = new Date();
      const timeStr = now.getFullYear() + '-' + 
          String(now.getMonth() + 1).padStart(2, '0') + '-' + 
          String(now.getDate()).padStart(2, '0') + ' ' + 
          String(now.getHours()).padStart(2, '0') + ':' + 
          String(now.getMinutes()).padStart(2, '0') + ':' + 
          String(now.getSeconds()).padStart(2, '0');
      
      const payload = {
        time: timeStr,
        ma_nv: currentUserMaNv,
        ten_nv: currentUserFullName,
        ma_tra_cuu: searchVal
      };

      await fetch(`${BASE_FRAPPE_URL}/api/resource/${encodeURIComponent(DOCTYPE_HISTORY)}`, {
        method: 'POST',
        headers: { 
          'Authorization': FRAPPE_TOKEN, 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });
    } catch (error) {
      console.error("Lỗi ghi log tra cứu:", error);
    }
  };

  const handleSearch = async () => { 
    if (!searchKey.trim()) { alert("Vui lòng nhập mã sản phẩm!"); return; }
    setIsLoading(true); setNoData(false); setCurrentFilter(null);

    // GỌI HÀM GHI NHẬN LỊCH SỬ TRA CỨU NGAY KHI TÌM KIẾM
    logSearchHistory(searchKey);

    try {
      const apiUrl = `${BASE_FRAPPE_URL}/api/method/ql_cong_viec_htmp.api.5s1.get_claim_summary?ma_sp=${encodeURIComponent(searchKey)}`;

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: { 
          'Authorization': FRAPPE_TOKEN,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error("Lỗi khi kết nối đến server lấy dữ liệu");
      
      const resData = await response.json();
      const result = resData.message || resData;

      if (result && result.data && result.data.length > 0) {
        setGlobalData(result.data); 
        setFilteredData(result.data);
        setQcCount(result.qc_count || 0); 
        setKhCount(result.kh_count || 0);
      } else { 
        setGlobalData([]); 
        setFilteredData([]); 
        setQcCount(0);
        setKhCount(0);
        setNoData(true); 
      }
    } catch (error) {
      console.error(error);
      alert("Đã xảy ra lỗi khi tìm kiếm: " + error.message);
      setNoData(true);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFilter = (type) => {
    if (currentFilter === type) {
      setCurrentFilter(null); setFilteredData(globalData);
    } else {
      setCurrentFilter(type);
      setFilteredData(globalData.filter(item => String(item.loai_ng).toUpperCase().includes(type.split(' ')[0])));
    }
  };

  const openAddModal = () => { setFormData(initialFormState); setModalTitle('Cập Nhật Bản Ghi Lỗi Mới'); setShowFormModal(true); };
  const openEditModal = (item) => { setFormData({ ...item, raw_file_anh: null }); setModalTitle('Hiệu Chỉnh Thông Tin Lỗi Sản Phẩm'); setShowFormModal(true); };
  const handleDelete = (name) => { if (window.confirm("XÓA VĨNH VIỄN bản ghi lỗi này?")) alert(`Đã xóa ${name}`); };
  
  const handleFormSubmit = async () => { 
    setIsSavingForm(true);
    try {
      let finalAnhNg = formData.anh_ng;

      if (formData.raw_file_anh) {
        const fd = new FormData(); 
        fd.append("image", formData.raw_file_anh); 
        
        const upRes = await fetch(UPLOAD_TEMP_URL, { method: "POST", body: fd });
        if (!upRes.ok) throw new Error("Lỗi tải ảnh lên thư mục tạm (445)");
        const temp = await upRes.json();
        
        const cmRes = await fetch(COMMIT_IMAGE_URL, { 
          method: "POST", 
          headers: { 'Content-Type': 'application/json' }, 
          body: JSON.stringify({ fileName: temp.fileName }) 
        });
        if (!cmRes.ok) throw new Error("Lỗi xác nhận lưu ảnh (445)");
        const resImg = await cmRes.json(); 
        
        finalAnhNg = resImg.imagePath;
      }

      const payload = {
        ma_sp: formData.ma_sp,
        ngay: formData.ngay,
        loai_ng: formData.loai_ng,
        loai: formData.loai,
        cong_doan: formData.cong_doan,
        van_de_ng: formData.van_de_ng,
        chi_tiet_ng: formData.chi_tiet_ng,
        khach_hang: formData.khach_hang || null, 
        so_may: formData.so_may || null,
        ca_lv: formData.ca_lv,
        anh_ng: finalAnhNg, 
        ma_nv_tt: currentUserMaNv 
      };

      const docType = encodeURIComponent("QL Claim san pham");
      const method = formData.name ? 'PUT' : 'POST';
      const url = formData.name 
        ? `${BASE_FRAPPE_URL}/api/resource/${docType}/${formData.name}` 
        : `${BASE_FRAPPE_URL}/api/resource/${docType}`;

      const res = await fetch(url, {
        method: method,
        headers: { 
          'Authorization': FRAPPE_TOKEN, 
          'Content-Type': 'application/json',
          'Accept': 'application/json' 
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorDetail = await res.text();
        console.error("🔴 LỖI TỪ FRAPPE 444:", errorDetail);
        throw new Error("Bị từ chối lưu vào Database (Ấn F12 xem Console để biết chi tiết)");
      }
      
      alert("Lưu dữ liệu thành công!"); 
      setShowFormModal(false); 
      
      if (searchKey) {
        handleSearch();
      }
      
    } catch (error) {
      console.error(error);
      alert("Đã xảy ra lỗi: " + error.message);
    } finally {
      setIsSavingForm(false);
    }
  };

  const fetchWhitelistFromFrappe = async () => {
    setIsWhitelistLoading(true);
    try {
      const response = await fetch(`${BASE_FRAPPE_URL}/api/resource/${DOCTYPE_AUTH}?fields=["name","ma_nv","ten_nv"]&limit_page_length=1000`, {
        method: 'GET', headers: { 'Authorization': FRAPPE_TOKEN, 'Content-Type': 'application/json' }
      });
      const data = await response.json();
      if (data && data.data) { setWhitelistData(data.data); }
    } catch (error) { console.error("Lỗi kéo danh sách Whitelist:", error); } 
    finally { setIsWhitelistLoading(false); }
  };

  const openWhitelistModal = () => {
    setShowWhitelistModal(true);
    if (allNvFromApi.length === 0) {
      fetch('https://ungdung.htmp.vn/api/dsnvall').then(res => res.json()).then(data => setAllNvFromApi(data)).catch(err => console.error(err));
    }
    fetchWhitelistFromFrappe();
  };

  const handleSearchNvChange = (e) => {
    const val = e.target.value; setSearchNvKeyword(val); setSelectedNvToAdd(null);
    if (val.trim().length >= 2) {
      const filtered = allNvFromApi.filter(nv => (nv.manv && nv.manv.toLowerCase().includes(val.toLowerCase())) || (nv.hovaten && nv.hovaten.toLowerCase().includes(val.toLowerCase()))).slice(0, 10); 
      setSuggestedNvList(filtered);
    } else { setSuggestedNvList([]); }
  };

  const handleSelectSuggestedNv = (nv) => {
    setSearchNvKeyword(`${nv.manv} - ${nv.hovaten}`); setSelectedNvToAdd(nv); setSuggestedNvList([]); 
  };

  const handleAddNvToWhitelist = async () => {
    if (!selectedNvToAdd) { alert("Vui lòng chọn một nhân viên từ danh sách gợi ý!"); return; }
    if (whitelistData.some(item => item.ma_nv === selectedNvToAdd.manv)) { alert("Đã có trong danh sách quyền!"); return; }
    try {
      const response = await fetch(`${BASE_FRAPPE_URL}/api/resource/${DOCTYPE_AUTH}`, {
        method: 'POST', headers: { 'Authorization': FRAPPE_TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ma_nv: selectedNvToAdd.manv, ten_nv: selectedNvToAdd.hovaten })
      });
      const resData = await response.json();
      if (resData && resData.data) {
        setWhitelistData([resData.data, ...whitelistData]); setSearchNvKeyword(''); setSelectedNvToAdd(null);
        alert(`Đã cấp quyền cho ${selectedNvToAdd.hovaten}`);
      } else { alert("Lỗi lưu lên Frappe!"); }
    } catch (error) { alert("Mất kết nối máy chủ!"); }
  };

  const handleRemoveNvFromWhitelist = async (name, ma_nv, ten_nv) => {
    if (!window.confirm(`THU HỒI quyền của ${ten_nv} (${ma_nv})?`)) return;
    try {
      const response = await fetch(`${BASE_FRAPPE_URL}/api/resource/${DOCTYPE_AUTH}/${name}`, {
        method: 'DELETE', headers: { 'Authorization': FRAPPE_TOKEN }
      });
      if (response.ok) { setWhitelistData(whitelistData.filter(item => item.name !== name)); } 
      else { alert("Lỗi xóa hệ thống!"); }
    } catch (error) { alert("Mất kết nối máy chủ!"); }
  };

  // --- LOGIC 2: LẤY DANH SÁCH LỊCH SỬ ---
  const fetchHistoryData = async () => {
    setIsHistoryLoading(true);
    try {
      const docType = encodeURIComponent(DOCTYPE_HISTORY);
      const res = await fetch(`${BASE_FRAPPE_URL}/api/resource/${docType}?fields=["time","ma_nv","ten_nv","ma_tra_cuu"]&order_by=time desc&limit_page_length=2000`, {
        method: 'GET',
        headers: { 'Authorization': FRAPPE_TOKEN, 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data && data.data) {
        setHistoryData(data.data);
      }
    } catch (error) {
      console.error("Lỗi kéo lịch sử tra cứu:", error);
    } finally {
      setIsHistoryLoading(false);
    }
  };

  // --- LOGIC 3: XUẤT EXCEL .XLSX DÙNG SHEETJS ---
  const exportHistoryToExcel = () => {
    if (historyData.length === 0) return alert("Không có dữ liệu để xuất!");
    
    // Định dạng dữ liệu cho thư viện XLSX
    const excelData = historyData.map((item, index) => ({
      "STT": index + 1,
      "Thời gian": item.time || '',
      "Mã nhân viên": item.ma_nv || '',
      "Tên nhân viên": item.ten_nv || '',
      "Mã tra cứu": item.ma_tra_cuu || ''
    }));

    // Tạo WorkBook và lưu file
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Lịch sử tra cứu");

    // Đặt tên file kèm ngày tháng hiện tại
    const dateStr = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `Lich_Su_Tra_Cuu_Claim_${dateStr}.xlsx`);
  };

  return (
    <div className="bg-[#f1f5f9] min-h-screen text-[#334155] font-sans flex flex-col items-center p-[40px_20px] box-border relative">
      
      <div className="w-full max-w-[850px] flex justify-between items-center mb-[30px]">
        <div className="text-[16px] text-[#1e293b] font-medium flex items-center gap-2">
          <i className="fa-regular fa-circle-user text-[#2563eb] text-[18px]"></i>
          Xin chào, <span className="font-bold bg-[#dbeafe] text-[#2563eb] p-[6px_16px] rounded-full text-[14px]">{currentUserFullName} ({currentUserMaNv})</span>
          {currentDept && <span className="text-[13px] text-[#64748b] bg-white border border-[#e2e8f0] px-3 py-1 rounded-full">{currentDept}</span>}
        </div>
        <div className="flex gap-3 items-center">
          {(currentUserMaNv === 'HP4128' || currentUserMaNv === 'HP3576') && (
            <button onClick={openWhitelistModal} className="bg-[#8b5cf6] hover:bg-[#7c3aed] hover:-translate-y-px text-white border-none p-[8px_20px] rounded-full cursor-pointer text-[14px] font-semibold flex items-center gap-1.5 shadow-[0_4px_6px_rgba(139,92,246,0.15)] transition-all">
              <i className="fa-solid fa-users-gear"></i> Quyền truy cập
            </button>
          )}
          {canCreateClaim && (
            <button onClick={openAddModal} className="bg-[#2563eb] hover:bg-[#1d4ed8] hover:-translate-y-px text-white border-none p-[8px_20px] rounded-full cursor-pointer text-[14px] font-semibold flex items-center gap-1.5 shadow-[0_4px_6px_rgba(37,99,235,0.15)] transition-all">
              <i className="fa-solid fa-square-plus"></i> Thêm lỗi mới
            </button>
          )}
          <button onClick={() => { setShowHistoryModal(true); fetchHistoryData(); }} className="bg-[#ef4444] hover:bg-[#dc2626] hover:-translate-y-px text-white border-none p-[8px_20px] rounded-full cursor-pointer text-[14px] font-semibold flex items-center gap-1.5 shadow-[0_4px_6px_rgba(239,68,68,0.15)] transition-all">
            <i className="fa-solid fa-clock-rotate-left"></i> Lịch sử
          </button>
        </div>
      </div>

      <div className="flex items-center bg-white p-[8px_10px_8px_24px] rounded-full shadow-[0_10px_25px_-5px_rgba(0,0,0,0.02)] w-full max-w-[850px] mb-[30px] box-border border border-[#e2e8f0]">
        <input type="text" className="flex-1 border-none outline-none text-[18px] p-[10px_0] text-[#1e293b] bg-transparent" placeholder="Nhập mã sản phẩm cần tra cứu..." value={searchKey} onChange={(e) => setSearchKey(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
        <button onClick={handleSearch} disabled={isLoading} className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white disabled:bg-slate-400 border-none p-[14px_40px] rounded-full text-[16px] cursor-pointer font-semibold transition-all">
          {isLoading ? <><i className="fa-solid fa-spinner fa-spin"></i> Đang tìm</> : "Tìm kiếm"}
        </button>
      </div>

      {globalData.length > 0 && (
        <div className="flex w-full max-w-[850px] gap-5 mb-[30px] box-border">
          <div onClick={() => toggleFilter('QC Claim')} className={`flex-1 bg-white p-5 rounded-[20px] text-center cursor-pointer border border-[#e2e8f0] border-l-6 border-l-[#eab308] transition-all hover:-translate-y-px hover:shadow-[0_12px_20px_-5px_rgba(0,0,0,0.05)] ${currentFilter === 'QC Claim' ? 'border-2 border-[#eab308] bg-[#fefce8]' : ''}`}>
            <div className="text-[14px] text-[#64748b] font-semibold mb-1.5">QC CLAIM</div><div className="text-[30px] font-bold text-[#0f172a]">{qcCount} lần</div>
          </div>
          <div onClick={() => toggleFilter('KH Claim')} className={`flex-1 bg-white p-5 rounded-[20px] text-center cursor-pointer border border-[#e2e8f0] border-l-6 border-l-[#22c55e] transition-all hover:-translate-y-px hover:shadow-[0_12px_20px_-5px_rgba(0,0,0,0.05)] ${currentFilter === 'KH Claim' ? 'border-2 border-[#22c55e] bg-[#f0fdf4]' : ''}`}>
            <div className="text-[14px] text-[#64748b] font-semibold mb-1.5">KH CLAIM</div><div className="text-[30px] font-bold text-[#0f172a]">{khCount} lần</div>
          </div>
        </div>
      )}

      {noData && <div className="text-[#ef4444] font-bold mt-[30px] bg-[#fee2e2] p-[14px_28px] rounded-full"><i className="fa-solid fa-triangle-exclamation"></i> Không tìm thấy lịch sử cho mã sản phẩm này!</div>}

      <div className="w-full max-w-[850px]">
        {filteredData.map((item, index) => (
          <div key={index} className="bg-white p-[35px] rounded-[24px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.01)] mb-[30px] flex gap-[35px] w-full box-border items-start border border-[#e2e8f0] relative">
            <div className="absolute top-[25px] right-[35px] flex gap-2">
              <button onClick={() => openEditModal(item)} className="border-none p-[6px_12px] rounded-[6px] text-[12px] font-semibold cursor-pointer bg-[#e0f2fe] text-[#0369a1] hover:bg-[#bae6fd] flex items-center gap-1 transition-all"><i className="fa-regular fa-pen-to-square"></i> Sửa</button>
              {isAdmin && <button onClick={() => handleDelete(item.name)} className="border-none p-[6px_12px] rounded-[6px] text-[12px] font-semibold cursor-pointer bg-[#fee2e2] text-[#b91c1c] hover:bg-[#fecaca] flex items-center gap-1 transition-all"><i className="fa-regular fa-trash-can"></i> Xóa</button>}
            </div>
            <div className="flex-1">
              <div className="text-[20px] font-bold mb-[20px] text-[#2563eb] flex items-center gap-2"><i className="fa-solid fa-triangle-exclamation text-[18px]"></i> Bản ghi lỗi #{index + 1}</div>
              <div className="text-[15px] leading-[1.8] text-[#475569] mb-2.5 border-b border-[#f1f5f9] pb-1.5 flex"><span className="font-bold text-[#0f172a] w-[140px] shrink-0 inline-block">Mã sản phẩm:</span><span className="flex-1 text-[#0f172a] font-bold">{item.ma_sp}</span></div>
              <div className="text-[15px] leading-[1.8] text-[#475569] mb-2.5 border-b border-[#f1f5f9] pb-1.5 flex"><span className="font-bold text-[#0f172a] w-[140px] shrink-0 inline-block">Ngày phát hiện:</span><span className="flex-1">{item.ngay}</span></div>
              <div className="text-[15px] leading-[1.8] text-[#475569] mb-2.5 border-b border-[#f1f5f9] pb-1.5 flex"><span className="font-bold text-[#0f172a] w-[140px] shrink-0 inline-block">Loại Claim:</span><span className="flex-1"><span className="bg-[#fef08a] text-[#854d0e] p-[3px_8px] rounded-[6px] font-semibold text-[13px]">{item.loai_ng}</span></span></div>
              <div className="text-[15px] leading-[1.8] text-[#475569] mb-2.5 border-b border-[#f1f5f9] pb-1.5 flex"><span className="font-bold text-[#0f172a] w-[140px] shrink-0 inline-block">Phân loại lỗi:</span><span className="flex-1">{item.loai}</span></div>
              <div className="text-[15px] leading-[1.8] text-[#475569] mb-2.5 border-b border-[#f1f5f9] pb-1.5 flex"><span className="font-bold text-[#0f172a] w-[140px] shrink-0 inline-block">Công đoạn:</span><span className="flex-1">{item.cong_doan}</span></div>
              <div className="text-[15px] leading-[1.8] text-[#475569] mb-2.5 border-b border-[#f1f5f9] pb-1.5 flex"><span className="font-bold text-[#0f172a] w-[140px] shrink-0 inline-block">Vấn đề:</span><span className="flex-1 text-[#1e293b] font-medium">{item.van_de_ng}</span></div>
              <div className="text-[15px] leading-[1.8] text-[#475569] mb-2.5 border-b border-[#f1f5f9] pb-1.5 flex"><span className="font-bold text-[#0f172a] w-[140px] shrink-0 inline-block">Chi tiết:</span><span className="flex-1">{item.chi_tiet_ng}</span></div>
              <div className="text-[15px] leading-[1.8] text-[#475569] mb-2.5 border-b border-[#f1f5f9] pb-1.5 flex"><span className="font-bold text-[#0f172a] w-[140px] shrink-0 inline-block">Khách hàng:</span><span className="flex-1">{item.khach_hang}</span></div>
              <div className="text-[15px] leading-[1.8] text-[#475569] mb-2.5 border-b border-[#f1f5f9] pb-1.5 flex"><span className="font-bold text-[#0f172a] w-[140px] shrink-0 inline-block">Số hiệu máy:</span><span className="flex-1">{item.so_may}</span></div>
              <div className="text-[15px] leading-[1.8] text-[#475569] mb-2.5 border-b border-[#f1f5f9] pb-1.5 flex"><span className="font-bold text-[#0f172a] w-[140px] shrink-0 inline-block">Ca làm việc:</span><span className="flex-1">{item.ca_lv}</span></div>
            </div>
            
            <div 
              className="w-[320px] h-[320px] border-2 border-[#ef4444] rounded-[16px] overflow-hidden bg-[#f8fafc] mt-[15px] cursor-pointer"
              onClick={() => { if(item.anh_ng) setPreviewImage(item.anh_ng) }}
            >
              <SecureImage path={item.anh_ng} token={FRAPPE_TOKEN} heightClass="h-full" />
            </div>

          </div>
        ))}
      </div>

      <ModelThemMoi
        isOpen={showFormModal}
        onClose={() => setShowFormModal(false)}
        modalTitle={modalTitle}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleFormSubmit}
        isSaving={isSavingForm}
        frappeToken={FRAPPE_TOKEN}
        baseFrappeUrl={BASE_FRAPPE_URL}
      />

      {/* --- MODAL LỊCH SỬ TRA CỨU ĐÃ ĐƯỢC TÍCH HỢP DATA VÀ XUẤT EXCEL --- */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-[99999] bg-[#0f172c]/60 flex items-center justify-center">
          <div className="bg-white w-[95%] max-w-[1000px] max-h-[85vh] rounded-[24px] p-[30px] box-border flex flex-col shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]">
            <div className="flex justify-between items-center mb-[15px] pb-[10px] border-b border-[#e2e8f0]">
              <div className="text-[20px] font-bold text-[#0f172a]">
                <i className="fa-solid fa-clock-rotate-left text-[#ef4444] mr-2"></i> Lịch Sử Tra Cứu Hệ Thống
              </div>
              <div className="flex items-center gap-4">
                <button 
                  onClick={exportHistoryToExcel} 
                  disabled={isHistoryLoading || historyData.length === 0}
                  className="bg-[#16a34a] hover:bg-[#15803d] disabled:bg-slate-300 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-all flex items-center gap-2"
                >
                  <i className="fa-solid fa-file-excel"></i> Xuất Excel
                </button>
                <span onClick={() => setShowHistoryModal(false)} className="text-[28px] cursor-pointer text-[#64748b] font-light hover:text-black">&times;</span>
              </div>
            </div>
            
            <div className="overflow-y-auto flex-1 rounded-[12px] border border-[#e2e8f0]">
              <table className="w-full border-collapse text-left text-[14px]">
                <thead>
                  <tr className="bg-[#f8fafc] text-[#0f172a] border-b border-[#e2e8f0] sticky top-0 shadow-sm z-10">
                    <th className="p-[14px] font-semibold text-center w-16">STT</th>
                    <th className="p-[14px] font-semibold w-48">Thời gian</th>
                    <th className="p-[14px] font-semibold w-32">Mã nhân viên</th>
                    <th className="p-[14px] font-semibold">Tên nhân viên</th>
                    <th className="p-[14px] font-semibold">Từ khóa / Mã tra cứu</th>
                  </tr>
                </thead>
                <tbody>
                  {isHistoryLoading ? (
                    <tr>
                      <td colSpan="5" className="text-center text-slate-500 p-10 animate-pulse font-medium">
                        <i className="fa-solid fa-spinner fa-spin mr-2"></i> Đang tải dữ liệu lịch sử...
                      </td>
                    </tr>
                  ) : historyData.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center text-[#94a3b8] p-[30px] italic">
                        Chưa ghi nhận lịch sử tra cứu nào từ hệ thống.
                      </td>
                    </tr>
                  ) : (
                    historyData.map((row, idx) => (
                      <tr key={idx} className="border-b border-[#e2e8f0] hover:bg-slate-50 transition-colors">
                        <td className="p-[14px] text-center font-medium text-slate-500">{idx + 1}</td>
                        <td className="p-[14px] font-medium text-slate-700">{row.time}</td>
                        <td className="p-[14px] font-bold text-[#2563eb]">{row.ma_nv}</td>
                        <td className="p-[14px] font-medium text-slate-800">{row.ten_nv}</td>
                        <td className="p-[14px] font-bold text-slate-700 bg-slate-50/50">{row.ma_tra_cuu}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="mt-3 text-right text-[12px] text-slate-400 font-medium">
              Đang hiển thị {historyData.length} lượt tra cứu gần nhất
            </div>
          </div>
        </div>
      )}

      {showWhitelistModal && (
        <div className="fixed inset-0 z-[99999] bg-[#0f172c]/60 flex items-center justify-center">
          <div className="bg-white w-[95%] max-w-[700px] max-h-[85vh] rounded-[24px] p-[30px] box-border flex flex-col shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]">
            <div className="flex justify-between items-center mb-[15px] pb-[10px] border-b border-[#e2e8f0]">
              <div className="text-[20px] font-bold text-[#8b5cf6]"><i className="fa-solid fa-users-gear"></i> Danh Sách Tài Khoản Được Phép Thêm Lỗi</div>
              <span onClick={() => setShowWhitelistModal(false)} className="text-[28px] cursor-pointer text-[#64748b] font-light hover:text-black">&times;</span>
            </div>

            <div className="bg-[#f8fafc] p-4 rounded-[12px] border border-[#e2e8f0] mb-5 flex gap-3 relative">
              <div className="flex-1 relative">
                <input type="text" className="w-full border-1.5 border-[#cbd5e1] p-[10px_12px] rounded-[8px] text-[14px] outline-none bg-white focus:border-[#8b5cf6]" placeholder="Nhập mã hoặc tên NV để tìm kiếm..." value={searchNvKeyword} onChange={handleSearchNvChange} />
                {suggestedNvList.length > 0 && (
                  <div className="absolute top-[100%] left-0 w-full bg-white border border-[#cbd5e1] rounded-[8px] mt-1 shadow-lg z-[100] max-h-[200px] overflow-y-auto">
                    {suggestedNvList.map((nv, idx) => (
                      <div key={idx} onClick={() => handleSelectSuggestedNv(nv)} className="p-3 border-b border-[#f1f5f9] cursor-pointer hover:bg-[#f3e8ff] flex flex-col">
                        <span className="font-bold text-[#334155]">{nv.manv} - {nv.hovaten}</span>
                        <span className="text-[12px] text-[#64748b]">{nv.chucdanh} | {nv.bophan}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={handleAddNvToWhitelist} className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white border-none p-[0_20px] rounded-[8px] font-semibold cursor-pointer whitespace-nowrap transition-all">Thêm quyền</button>
            </div>

            <div className="overflow-y-auto flex-1 rounded-[12px] border border-[#e2e8f0] relative">
              {isWhitelistLoading && <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10 font-medium text-[#475569]"><i className="fa-solid fa-spinner fa-spin mr-2"></i> Đang tải dữ liệu từ ERP...</div>}
              <table className="w-full border-collapse text-left text-[14px]">
                <thead><tr className="bg-[#f1f5f9] text-[#0f172a] border-b border-[#e2e8f0] sticky top-0"><th className="p-[12px] font-semibold">Mã NV</th><th className="p-[12px] font-semibold">Tên nhân viên</th><th className="p-[12px] font-semibold text-center w-[100px]">Thao tác</th></tr></thead>
                <tbody>
                  {!isWhitelistLoading && whitelistData.length === 0 ? (
                    <tr><td colSpan="3" className="text-center text-[#94a3b8] p-5">Chưa có ai được cấp quyền trên hệ thống.</td></tr>
                  ) : (
                    whitelistData.map((item, idx) => (
                      <tr key={item.name || idx} className="border-b border-[#f1f5f9] hover:bg-[#f8fafc]">
                        <td className="p-[12px] font-bold text-[#2563eb]">{item.ma_nv}</td>
                        <td className="p-[12px] font-medium text-[#334155]">{item.ten_nv}</td>
                        <td className="p-[12px] text-center">
                          <button onClick={() => handleRemoveNvFromWhitelist(item.name, item.ma_nv, item.ten_nv)} className="bg-[#fee2e2] text-[#b91c1c] hover:bg-[#fecaca] p-[6px_10px] rounded-[6px] text-[12px] font-semibold transition-all">Xóa</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL XEM ẢNH FULL MÀN HÌNH */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-[999999] bg-[#0f172c]/90 flex items-center justify-center p-4 backdrop-blur-sm cursor-zoom-out transition-opacity"
          onClick={() => setPreviewImage(null)}
        >
          <div 
            className="relative max-w-5xl max-h-[90vh] w-full h-full flex items-center justify-center cursor-default"
            onClick={(e) => e.stopPropagation()} 
          >
            <button 
              onClick={() => setPreviewImage(null)}
              className="absolute -top-4 -right-4 md:top-0 md:-right-14 w-10 h-10 bg-white text-slate-800 rounded-full flex items-center justify-center shadow-lg text-2xl font-light hover:bg-slate-200 z-10 transition-all cursor-pointer"
            >
              &times;
            </button>
            <SecureImage path={previewImage} token={FRAPPE_TOKEN} mode="contain" heightClass="" />
          </div>
        </div>
      )}

    </div>
  );
}