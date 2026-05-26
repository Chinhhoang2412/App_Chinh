import React, { useState, useEffect, useRef, useMemo } from 'react';

// --- CẤU HÌNH API ---
const API_URL = "https://apps.htmp.vn:444/api/resource/CS Dao tao thay doi cai tien";
const HANG_MUC_API = "https://apps.htmp.vn:444/api/resource/QL hang muc";
const EMP_BY_CATEGORY_API = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_employees_by_dept_and_category";
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

// --- CẤU HÌNH QUYỀN ADMIN ---
const ADMIN_ID = "HP3804";
const ADMIN_DEPARTMENTS = [
  "Bảo Vệ", "Bếp Ăn", "Ca A", "Ca B", "Ca C", "Cải tiến", "Cơ Điện", "HCNS", 
  "In + Hot", "Iso", "IT", "Kế Toán - XNK", "Kho", "Kho - NVL", "Kho - Vật tư", 
  "Khuôn", "Kinh Doanh", "Kỹ thuật", "Mua Hàng", "Nguyên Vật Liệu Sản Xuất", 
  "PC", "QA", "QC", "Văn phòng sản xuất", "Sorting + Lắp Ráp", "Tạp Vụ", 
  "Tổ Xe", "Tự Động Hóa", "Văn Phòng Kho", "Kỹ thuật line", "Kỹ thuật sản xuất", 
  "Đào tạo", "Quản lý sản xuất", "Văn phòng QC", "BOD Office & NMD"
];

const DaoTaoThayDoiCaiTien = () => {
  // ==========================================
  // 0. LẤY THÔNG TIN TỪ LOCAL STORAGE
  // ==========================================
  const [currentUserMaNv, setCurrentUserMaNv] = useState("");
  const [currentUserTen, setCurrentUserTen] = useState("");
  const [currentDeptView, setCurrentDeptView] = useState(""); // Thay currentUserBoPhan

  useEffect(() => {
    const stored = localStorage.getItem('employee');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const maNv = parsed.ma_nv || parsed.manv || "";
        setCurrentUserMaNv(maNv);
        setCurrentUserTen(parsed.ho_va_ten || parsed.tennv || "");

        if (maNv === ADMIN_ID) {
            setCurrentDeptView("Cải tiến"); // Admin mặc định Cải tiến
        } else {
            setCurrentDeptView(parsed.bo_phan || parsed.phong_ban || "");
        }
      } catch (e) {
        console.error("Lỗi parse JSON từ localStorage:", e);
      }
    }
  }, []);

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  
  const [selectedRecord, setSelectedRecord] = useState(null); 
  const [showCreateModal, setShowCreateModal] = useState(false); 

  const [createData, setCreateData] = useState({
    ngay: '', 
    time: '',
    ma_ld: '',
    ten_ld: '',
    bo_phan: '', 
    vi_tri: '',
    nd_dao_tao: '',
    bang_dk: []
  });
  
  const [hangMucOptions, setHangMucOptions] = useState([]);
  const [filteredHangMuc, setFilteredHangMuc] = useState([]);
  const [showHangMucDropdown, setShowHangMucDropdown] = useState(false);
  const [isFetchingEmps, setIsFetchingEmps] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const hmDropdownRef = useRef(null);

  // TỐI ƯU CỰC MẠNH: Bộ nhớ đệm (Cache)
  const trainingCache = useRef({});
  const hangMucCache = useRef([]);
  const empCategoryCache = useRef({});

  // --- 1. FETCH DANH SÁCH ĐÀO TẠO ---
  const fetchData = async () => {
    if (!currentDeptView) return; 

    const cacheKey = `${currentDeptView}_${selectedMonth}`;
    if (trainingCache.current[cacheKey]) {
        setData(trainingCache.current[cacheKey]);
        return;
    }

    setLoading(true);
    try {
      const year = new Date().getFullYear();
      const monthStr = String(selectedMonth).padStart(2, '0');
      const lastDay = new Date(year, selectedMonth, 0).getDate();
      
      const startDate = `${year}-${monthStr}-01`;
      const endDate = `${year}-${monthStr}-${lastDay}`;

      const filters = [
        ["ngay", "between", [startDate, endDate]],
        ["bo_phan", "=", currentDeptView] 
      ];

      const params = new URLSearchParams({
        filters: JSON.stringify(filters),
        fields: JSON.stringify(["name"]),
        limit_page_length: 0,
        order_by: "creation desc"
      });

      const urlList = `${API_URL}?${params.toString()}`;
      const resList = await fetch(urlList, { headers: { 'Authorization': TOKEN } });
      
      if (!resList.ok) throw new Error(`Lỗi HTTP ${resList.status}`);

      const jsonList = await resList.json();

      if (jsonList.data && jsonList.data.length > 0) {
        // N+1 Query nhưng song song bằng Promise.all
        const detailedRecords = await Promise.all(
          jsonList.data.map(async (item) => {
            const detailRes = await fetch(`${API_URL}/${item.name}`, { headers: { 'Authorization': TOKEN } });
            const detailJson = await detailRes.json();
            return detailJson.data;
          })
        );
        setData(detailedRecords);
        trainingCache.current[cacheKey] = detailedRecords; // Lưu đệm
      } else {
        setData([]);
        trainingCache.current[cacheKey] = [];
      }
    } catch (e) {
      console.error("Lỗi khi tải dữ liệu đào tạo:", e);
    } finally {
      setLoading(false);
    }
  };

  // Tái sử dụng để tải lại data và xóa cache khi có cập nhật mới
  const refreshData = () => {
    const cacheKey = `${currentDeptView}_${selectedMonth}`;
    delete trainingCache.current[cacheKey];
    fetchData();
  };

  useEffect(() => { 
    fetchData(); 
  }, [selectedMonth, currentDeptView]);

  // LOGIC SẮP XẾP: Lớp "Chưa hoàn thành" lên trước
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      const aIncomplete = a.trang_thai !== "Đã hoàn thành";
      const bIncomplete = b.trang_thai !== "Đã hoàn thành";
      
      if (aIncomplete && !bIncomplete) return -1;
      if (!aIncomplete && bIncomplete) return 1;
      return 0;
    });
  }, [data]);

  // --- 2. LOGIC MODAL TẠO MỚI ---
  useEffect(() => {
    if (showCreateModal) {
      const now = new Date();
      const currentHours = now.getHours().toString().padStart(2, '0');
      const currentMinutes = now.getMinutes().toString().padStart(2, '0');

      setCreateData({
        ngay: now.toISOString().split('T')[0], 
        time: `${currentHours}:${currentMinutes}`, 
        ma_ld: currentUserMaNv,
        ten_ld: currentUserTen,
        bo_phan: currentDeptView, // Admin mở ở bộ phận nào, tạo cho bộ phận đó
        vi_tri: '',
        nd_dao_tao: '',
        bang_dk: []
      });
      fetchHangMucList();
    }
  }, [showCreateModal, currentUserMaNv, currentUserTen, currentDeptView]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (hmDropdownRef.current && !hmDropdownRef.current.contains(e.target)) {
        setShowHangMucDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchHangMucList = async () => {
    if (hangMucCache.current.length > 0) {
        setHangMucOptions(hangMucCache.current);
        setFilteredHangMuc(hangMucCache.current);
        return;
    }
    try {
      const res = await fetch(`${HANG_MUC_API}?fields=["name"]&limit_page_length=none`, {
        headers: { 'Authorization': TOKEN }
      });
      const json = await res.json();
      if (json.data) {
        const options = json.data.map(item => item.name);
        setHangMucOptions(options);
        setFilteredHangMuc(options);
        hangMucCache.current = options; // Cache
      }
    } catch (e) { console.error("Lỗi lấy danh sách vị trí:", e); }
  };

  const handleViTriChange = (e) => {
    const val = e.target.value;
    setCreateData(prev => ({ ...prev, vi_tri: val }));
    setFilteredHangMuc(hangMucOptions.filter(hm => hm.toLowerCase().includes(val.toLowerCase())));
    setShowHangMucDropdown(true);
  };

  const handleSelectViTri = async (vi_tri_selected) => {
    setCreateData(prev => ({ ...prev, vi_tri: vi_tri_selected, bang_dk: [] }));
    setShowHangMucDropdown(false);

    if (!currentDeptView || !vi_tri_selected) return;

    const empCacheKey = `${currentDeptView}_${vi_tri_selected}`;
    
    // Rút nhân viên từ Cache nếu đã từng chọn vị trí này
    if (empCategoryCache.current[empCacheKey]) {
        setCreateData(prev => ({ ...prev, bang_dk: empCategoryCache.current[empCacheKey] }));
        return;
    }

    setIsFetchingEmps(true);
    try {
      const url = `${EMP_BY_CATEGORY_API}?bo_phan=${encodeURIComponent(currentDeptView)}&hang_muc=${encodeURIComponent(vi_tri_selected)}`;
      const res = await fetch(url, { headers: { 'Authorization': TOKEN } });
      const json = await res.json();
      
      let employees = [];
      if (Array.isArray(json.message)) employees = json.message;
      else if (Array.isArray(json.data)) employees = json.data;
      else if (Array.isArray(json)) employees = json;
      else if (json.message && typeof json.message === 'object') {
        const possibleArray = Object.values(json.message).find(val => Array.isArray(val));
        if (possibleArray) employees = possibleArray;
      }

      const bang_dk = employees.map(emp => ({
        ma_nv: emp.ma_nv || "N/A",
        ten_nv: emp.ten_nv || emp.ho_va_ten || "Chưa có tên",
        trang_thai: '' 
      }));

      setCreateData(prev => ({ ...prev, bang_dk }));
      empCategoryCache.current[empCacheKey] = bang_dk; // Lưu cache
    } catch (e) {
      console.error("Lỗi lấy danh sách nhân viên:", e);
      alert("Không thể tải danh sách nhân viên. Vui lòng thử lại!");
    } finally {
      setIsFetchingEmps(false);
    }
  };

  const removeEmployee = (indexToRemove) => {
    setCreateData(prev => ({
      ...prev,
      bang_dk: prev.bang_dk.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleSaveData = async () => {
    if (!createData.ngay || !createData.vi_tri) {
      return alert("Vui lòng nhập Ngày đào tạo và Vị trí!");
    }
    setIsSaving(true);
    try {
      const dataToSave = { 
        ...createData, 
        trang_thai: "Chưa hoàn thành" 
      };

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSave)
      });
      if (response.ok) {
        alert("Đã tạo kế hoạch đào tạo thành công!");
        setShowCreateModal(false);
        refreshData(); // Xóa cache và tải lại
      } else {
        const errorData = await response.json();
        alert("Lỗi từ máy chủ: " + (errorData.message || "Kiểm tra lại dữ liệu"));
      }
    } catch (e) {
      alert("Lỗi kết nối mạng: " + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAttendanceChange = (index, newStatus) => {
    if (selectedRecord.trang_thai === "Đã hoàn thành") return;

    const updatedBangDk = selectedRecord.bang_dk.map((nv, i) => 
      i === index ? { ...nv, trang_thai: newStatus } : nv
    );
    setSelectedRecord({ ...selectedRecord, bang_dk: updatedBangDk });
  };

  const handleSaveAttendance = async () => {
    setIsSaving(true);
    try {
      const response = await fetch(`${API_URL}/${selectedRecord.name}`, {
        method: 'PUT',
        headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ bang_dk: selectedRecord.bang_dk })
      });

      if (response.ok) {
        alert("Đã cập nhật điểm danh thành công!");
        refreshData(); // Xóa cache và tải lại
      } else {
        const errorData = await response.json();
        alert("Lỗi máy chủ khi cập nhật: " + (errorData.message || ""));
      }
    } catch (e) {
      alert("Lỗi kết nối mạng: " + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFinishClass = async () => {
    if (!window.confirm("Bạn có chắc chắn muốn xác nhận HOÀN THÀNH lớp học này? Hành động này sẽ khóa điểm danh.")) return;
    
    setIsSaving(true);
    try {
        const response = await fetch(`${API_URL}/${selectedRecord.name}`, {
            method: 'PUT',
            headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
            body: JSON.stringify({ trang_thai: "Đã hoàn thành" })
        });

        if (response.ok) {
            alert("Lớp học đã được đánh dấu Đã hoàn thành!");
            setSelectedRecord(null); 
            refreshData(); // Xóa cache và tải lại
        } else {
            alert("Lỗi khi cập nhật trạng thái lớp.");
        }
    } catch (e) {
        alert("Lỗi kết nối: " + e.message);
    } finally {
        setIsSaving(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "---";
    const parts = dateString.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateString;
  };

  const getAttendanceStats = (bang_dk) => {
    if (!bang_dk || !Array.isArray(bang_dk)) return { joined: 0, total: 0, percent: 0, canComplete: false };
    const total = bang_dk.length;
    const updatedCount = bang_dk.filter(nv => nv.trang_thai === 'Đã tham gia' || nv.trang_thai === 'Hủy').length;
    const joined = bang_dk.filter(nv => nv.trang_thai === 'Đã tham gia').length;
    const percent = total === 0 ? 0 : Math.round((joined / total) * 100);
    const canComplete = total > 0 && updatedCount === total;
    
    return { joined, total, percent, canComplete };
  };

  if (!currentDeptView) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-blue-600 font-bold animate-pulse text-lg">
          Đang tải thông tin người dùng...
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col font-sans text-slate-900 animate-in fade-in duration-300 h-full">
      
      {/* BỘ LỌC */}
      <div className="p-4 bg-white/80 backdrop-blur-md shadow-sm flex items-center justify-between sticky top-0 z-20 border-b border-blue-100 rounded-t-2xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
          <div>
             {/* THAY ĐỔI UI Ở ĐÂY: Hiển thị DROPDOWN nếu là Admin */}
             {currentUserMaNv === ADMIN_ID ? (
               <div className="flex flex-col mb-1">
                 <span className="text-[10px] font-black text-orange-500 uppercase leading-none mb-1">Admin Xem BP:</span>
                 <select 
                   value={currentDeptView} 
                   onChange={(e) => setCurrentDeptView(e.target.value)}
                   className="border border-orange-300 bg-orange-50 text-orange-700 rounded px-1 py-0.5 text-xs font-black uppercase outline-none cursor-pointer focus:ring-1 focus:ring-orange-400"
                 >
                   {ADMIN_DEPARTMENTS.map(dept => (
                     <option key={dept} value={dept}>{dept}</option>
                   ))}
                 </select>
               </div>
             ) : (
               <span className="text-[10px] font-black text-slate-400 uppercase block leading-none mb-1">
                 Kỳ báo cáo BP: <span className="text-blue-600">{currentDeptView}</span>
               </span>
             )}

             <select 
               className="font-black text-blue-700 outline-none bg-transparent text-sm cursor-pointer" 
               value={selectedMonth} 
               onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
             >
               {[...Array(12)].map((_, i) => <option key={i+1} value={i+1}>Tháng {i+1}</option>)}
             </select>
          </div>
        </div>

        <button 
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-xs font-black shadow-md hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-2 tracking-widest uppercase"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
          TẠO MỚI
        </button>
      </div>

      {/* DANH SÁCH MAIN */}
      <div className="flex-1 p-4 pb-10 overflow-auto">
        {loading ? (
          <div className="flex flex-col items-center py-20 gap-3">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-bold text-slate-400 uppercase">Đang tải dữ liệu...</p>
          </div>
        ) : sortedData.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-300">
            <svg className="w-16 h-16 opacity-20 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <p className="text-[10px] font-black uppercase tracking-widest text-center">Chưa có lịch đào tạo nào<br/>trong tháng {selectedMonth}.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse whitespace-nowrap">
                <thead className="bg-slate-50 text-slate-500 font-black text-[10px] uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="p-4 text-center w-12">STT</th>
                    <th className="p-4">Ngày & Thời gian</th>
                    <th className="p-4">Vị trí đào tạo</th>
                    <th className="p-4">Leader Đào tạo</th>
                    <th className="p-4 text-center">Tham gia / Tổng</th>
                    <th className="p-4 text-center">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortedData.map((record, index) => {
                    const stats = getAttendanceStats(record.bang_dk);
                    const isClassDone = record.trang_thai === "Đã hoàn thành";

                    return (
                      <tr 
                        key={record.name}
                        onClick={() => setSelectedRecord(record)}
                        className={`cursor-pointer transition-colors hover:shadow-inner ${
                          isClassDone 
                            ? 'bg-green-50/50 hover:bg-green-100' 
                            : 'bg-red-50 hover:bg-red-100'
                        }`}
                      >
                        <td className="p-4 text-center text-xs font-bold text-slate-400">{index + 1}</td>
                        <td className="p-4">
                          <div className={`font-black text-sm ${isClassDone ? 'text-green-800' : 'text-red-800'}`}>{formatDate(record.ngay)}</div>
                          <div className={`text-[10px] font-bold ${isClassDone ? 'text-green-600' : 'text-red-600'}`}>{record.time || '--:--'}</div>
                        </td>
                        <td className="p-4 font-bold text-slate-700">{record.vi_tri || '---'}</td>
                        <td className="p-4">
                          <div className="font-bold text-slate-800">{record.ten_ld || '---'}</div>
                          <div className="text-[10px] text-slate-500 font-medium">{record.ma_ld}</div>
                        </td>
                        <td className="p-4 text-center">
                          <span className={`text-sm font-black ${isClassDone ? 'text-green-600' : 'text-red-600'}`}>
                            {stats.joined} <span className="text-xs opacity-50">/ {stats.total}</span>
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <span className={`text-[9px] font-black px-2 py-1.5 rounded-md uppercase tracking-wider border ${
                            isClassDone 
                              ? 'bg-green-600 text-white border-green-700' 
                              : 'bg-red-500 text-white border-red-600 shadow-sm'
                          }`}>
                            {record.trang_thai || 'Chưa hoàn thành'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* MODAL CHI TIẾT & ĐIỂM DANH */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-[24px] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
            <div className={`text-white px-5 py-4 flex justify-between items-center shrink-0 ${selectedRecord.trang_thai === "Đã hoàn thành" ? "bg-green-600" : "bg-blue-600"}`}>
              <div>
                <h3 className="font-black text-base uppercase tracking-tight">Chi tiết & Điểm danh</h3>
                <p className="text-[10px] font-medium opacity-80 mt-0.5">{selectedRecord.name} - {selectedRecord.trang_thai}</p>
              </div>
              <button onClick={() => setSelectedRecord(null)} className="bg-white/20 hover:bg-white/40 text-white w-8 h-8 rounded-full flex items-center justify-center transition-colors text-xl font-bold">&times;</button>
            </div>
            
            <div className="p-5 overflow-y-auto space-y-5 bg-slate-50/50">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Ngày & Giờ đào tạo</p>
                  <p className="text-sm font-bold text-blue-600">
                    {formatDate(selectedRecord.ngay)} 
                    {selectedRecord.time ? ` - ${selectedRecord.time}` : ''} 
                  </p>
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Vị trí</p>
                  <p className="text-xs font-bold text-slate-700 truncate">{selectedRecord.vi_tri || '---'}</p>
                </div>
                <div className="col-span-2 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Người đào tạo (Leader)</p>
                  <p className="text-sm font-black text-slate-800 uppercase">{selectedRecord.ten_ld}</p>
                  <p className="text-[10px] font-bold text-slate-500">{selectedRecord.ma_ld}</p>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Nội dung đào tạo</p>
                <div className="text-sm text-slate-700 font-medium whitespace-pre-wrap italic">
                  {selectedRecord.nd_dao_tao || "Chưa có nội dung chi tiết."}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-end mb-2 px-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Danh sách nhân viên</p>
                  <span className="text-[10px] font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                    Tổng: {selectedRecord.bang_dk?.length || 0} NV
                  </span>
                </div>
                
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  {(!selectedRecord.bang_dk || selectedRecord.bang_dk.length === 0) ? (
                    <div className="p-6 text-center text-xs font-bold text-slate-400">Không có nhân viên nào đăng ký.</div>
                  ) : (
                    <div className="max-h-64 overflow-y-auto">
                      <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50 border-b border-slate-200 text-[9px] font-black uppercase text-slate-500 sticky top-0 z-10">
                          <tr>
                            <th className="p-3 text-center w-10">STT</th>
                            <th className="p-3">Mã NV</th>
                            <th className="p-3">Tên Nhân Viên</th>
                            <th className="p-3 text-center">Thao tác Điểm danh</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {selectedRecord.bang_dk.map((nv, idx) => (
                            <tr key={idx} className="hover:bg-slate-50 transition-colors">
                              <td className="p-3 text-center text-[10px] font-bold text-slate-400">{idx + 1}</td>
                              <td className="p-3 text-[10px] font-bold text-blue-600">{nv.ma_nv}</td>
                              <td className="p-3 font-bold text-slate-800">{nv.ten_nv}</td>
                              <td className="p-3">
                                <div className="flex gap-1 justify-center">
                                  <button 
                                    onClick={() => handleAttendanceChange(idx, 'Đã tham gia')}
                                    disabled={selectedRecord.trang_thai === "Đã hoàn thành"}
                                    className={`text-[9px] font-black px-3 py-1.5 rounded-md uppercase tracking-wider transition-all border ${
                                      nv.trang_thai === 'Đã tham gia' 
                                        ? 'bg-green-500 text-white border-green-600 shadow-inner' 
                                        : 'bg-white text-green-600 border-green-200 hover:bg-green-50'
                                    } ${selectedRecord.trang_thai === "Đã hoàn thành" ? "opacity-50 cursor-not-allowed" : ""}`}
                                  >
                                    Tham gia
                                  </button>
                                  <button 
                                    onClick={() => handleAttendanceChange(idx, 'Hủy')}
                                    disabled={selectedRecord.trang_thai === "Đã hoàn thành"}
                                    className={`text-[9px] font-black px-3 py-1.5 rounded-md uppercase tracking-wider transition-all border ${
                                      nv.trang_thai === 'Hủy' 
                                        ? 'bg-red-500 text-white border-red-600 shadow-inner' 
                                        : 'bg-white text-red-600 border-red-200 hover:bg-red-50'
                                    } ${selectedRecord.trang_thai === "Đã hoàn thành" ? "opacity-50 cursor-not-allowed" : ""}`}
                                  >
                                    Hủy
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-white border-t border-slate-100 flex flex-wrap gap-3 shrink-0">
              <button onClick={() => setSelectedRecord(null)} className="flex-1 py-3.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 active:scale-95 transition-all">ĐÓNG LẠI</button>
              
              {selectedRecord.trang_thai !== "Đã hoàn thành" && (
                <button onClick={handleSaveAttendance} disabled={isSaving} className="flex-1 py-3.5 bg-emerald-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-600 active:scale-95 transition-all shadow-md shadow-emerald-200 disabled:opacity-50">
                  LƯU ĐIỂM DANH
                </button>
              )}

              {selectedRecord.trang_thai !== "Đã hoàn thành" && (
                <button 
                    onClick={handleFinishClass} 
                    disabled={isSaving || !getAttendanceStats(selectedRecord.bang_dk).canComplete} 
                    className={`flex-[2] py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md 
                        ${getAttendanceStats(selectedRecord.bang_dk).canComplete 
                            ? "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200 active:scale-95" 
                            : "bg-slate-200 text-slate-400 cursor-not-allowed"}`}
                    title={!getAttendanceStats(selectedRecord.bang_dk).canComplete ? "Phải điểm danh hết nhân viên mới được hoàn thành" : ""}
                >
                    {isSaving ? "ĐANG XỬ LÝ..." : "XÁC NHẬN HOÀN THÀNH LỚP"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL TẠO MỚI */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-[24px] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
            <div className="bg-blue-600 text-white px-5 py-4 flex justify-between items-center shrink-0">
              <h3 className="font-black text-base uppercase tracking-tight">Tạo kế hoạch đào tạo</h3>
              <button onClick={() => setShowCreateModal(false)} className="bg-white/20 hover:bg-white/40 text-white w-8 h-8 rounded-full flex items-center justify-center transition-colors text-xl font-bold">&times;</button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4 bg-slate-50/50">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Ngày đào tạo <span className="text-red-500">*</span></label>
                  <input type="date" value={createData.ngay} onChange={(e) => setCreateData({...createData, ngay: e.target.value})} className="w-full border border-slate-300 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Thời gian</label>
                  <input type="time" value={createData.time} onChange={(e) => setCreateData({...createData, time: e.target.value})} className="w-full border border-slate-300 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Mã Leader</label>
                  <input type="text" value={createData.ma_ld} readOnly className="w-full border border-slate-200 bg-slate-100 rounded-xl p-3 text-sm font-bold text-slate-500 outline-none cursor-not-allowed" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Tên Leader</label>
                  <input type="text" value={createData.ten_ld} readOnly className="w-full border border-slate-200 bg-slate-100 rounded-xl p-3 text-sm font-bold text-slate-500 outline-none cursor-not-allowed" />
                </div>
              </div>
              <div className="relative" ref={hmDropdownRef}>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Vị trí đào tạo <span className="text-red-500">*</span></label>
                <input type="text" placeholder="Gõ để tìm vị trí..." value={createData.vi_tri} onChange={handleViTriChange} onFocus={() => { if(filteredHangMuc.length > 0) setShowHangMucDropdown(true); }} className="w-full border border-slate-300 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" />
                {showHangMucDropdown && filteredHangMuc.length > 0 && (
                  <ul className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto divide-y divide-slate-100">
                    {filteredHangMuc.map((hm, idx) => (
                      <li key={idx} onClick={() => handleSelectViTri(hm)} className="p-3 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer transition-colors">{hm}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Nội dung đào tạo</label>
                <textarea rows="3" placeholder="Mô tả nội dung cần đào tạo..." value={createData.nd_dao_tao} onChange={(e) => setCreateData({...createData, nd_dao_tao: e.target.value})} className="w-full border border-slate-300 rounded-xl p-3 text-sm font-medium outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all resize-none"></textarea>
              </div>
              {isFetchingEmps ? (
                <div className="p-6 border-2 border-dashed border-blue-200 rounded-xl bg-blue-50/50 flex flex-col items-center justify-center">
                  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-2"></div>
                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Đang kéo danh sách nhân viên...</p>
                </div>
              ) : createData.vi_tri && createData.bang_dk.length > 0 ? (
                <div>
                  <div className="flex justify-between items-end mb-2 px-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Nhân viên tham gia</label>
                    <span className="text-[10px] font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">Tổng: {createData.bang_dk.length}</span>
                  </div>
                  
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="max-h-60 overflow-y-auto">
                      <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50 border-b border-slate-200 text-[9px] font-black uppercase text-slate-500 sticky top-0 z-10">
                          <tr>
                            <th className="p-3 text-center w-10">STT</th>
                            <th className="p-3">Mã NV</th>
                            <th className="p-3">Tên Nhân Viên</th>
                            <th className="p-3 text-center w-16">Xóa</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {createData.bang_dk.map((nv, index) => (
                            <tr key={index} className="hover:bg-slate-50 transition-colors">
                              <td className="p-3 text-center text-[10px] font-bold text-slate-400">{index + 1}</td>
                              <td className="p-3 text-[10px] font-bold text-blue-600">{nv.ma_nv}</td>
                              <td className="p-3 font-bold text-slate-800">{nv.ten_nv}</td>
                              <td className="p-3 text-center">
                                <button 
                                  onClick={() => removeEmployee(index)} 
                                  className="w-7 h-7 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors mx-auto"
                                  title="Xóa khỏi danh sách"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : createData.vi_tri ? (
                <div className="p-4 border-2 border-dashed border-red-200 rounded-xl bg-red-50 text-center">
                  <p className="text-[10px] font-black text-red-600 uppercase tracking-widest">Không tìm thấy nhân viên nào ở vị trí này!</p>
                </div>
              ) : null}
            </div>
            <div className="p-4 bg-white border-t border-slate-100 flex gap-3 shrink-0">
              <button onClick={() => setShowCreateModal(false)} className="flex-1 py-3.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 active:scale-95 transition-all">HỦY</button>
              <button onClick={handleSaveData} disabled={isSaving || isFetchingEmps} className="flex-[2] py-3.5 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 active:scale-95 transition-all shadow-md shadow-blue-200 disabled:opacity-50">
                {isSaving ? "ĐANG LƯU..." : "TẠO KẾ HOẠCH ĐÀO TẠO"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DaoTaoThayDoiCaiTien;