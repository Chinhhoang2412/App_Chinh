import React, { useState, useEffect, useRef } from 'react';

// --- CẤU HÌNH API ---
const API_URL = "https://apps.htmp.vn:444/api/resource/CS Dao tao thay doi cai tien";
const HANG_MUC_API = "https://apps.htmp.vn:444/api/resource/QL hang muc";
const EMP_BY_CATEGORY_API = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_employees_by_dept_and_category";
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

const DaoTaoThayDoiCaiTien = () => {
  // ==========================================
  // 0. LẤY THÔNG TIN TỪ LOCAL STORAGE
  // ==========================================
  const [currentUserMaNv, setCurrentUserMaNv] = useState("");
  const [currentUserTen, setCurrentUserTen] = useState("");
  const [currentUserBoPhan, setCurrentUserBoPhan] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem('employee');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setCurrentUserMaNv(parsed.ma_nv || parsed.manv || "");
        setCurrentUserTen(parsed.ho_va_ten || parsed.tennv || "");
        setCurrentUserBoPhan(parsed.bo_phan || parsed.phong_ban || "");
      } catch (e) {
        console.error("Lỗi parse JSON từ localStorage:", e);
      }
    }
  }, []);

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  
  // --- STATES MODAL ---
  const [selectedRecord, setSelectedRecord] = useState(null); 
  const [showCreateModal, setShowCreateModal] = useState(false); 

  // --- STATES FORM TẠO MỚI ---
  // 🟢 ĐÃ THÊM bo_phan ĐỂ MAP VỚI DOCTYPE KHI LƯU
  const [createData, setCreateData] = useState({
    ngay: '', 
    ma_ld: '',
    ten_ld: '',
    bo_phan: '', 
    vi_tri: '',
    nd_dao_tao: '',
    bang_dk: []
  });
  
  // Dropdown Hạng Mục (Vị trí)
  const [hangMucOptions, setHangMucOptions] = useState([]);
  const [filteredHangMuc, setFilteredHangMuc] = useState([]);
  const [showHangMucDropdown, setShowHangMucDropdown] = useState(false);
  const [isFetchingEmps, setIsFetchingEmps] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const hmDropdownRef = useRef(null);

  // --- 1. FETCH DANH SÁCH ĐÀO TẠO ---
  const fetchData = async () => {
    if (!currentUserBoPhan) return; // Chỉ load khi đã có bộ phận

    setLoading(true);
    try {
      const year = new Date().getFullYear();
      const monthStr = String(selectedMonth).padStart(2, '0');
      const lastDay = new Date(year, selectedMonth, 0).getDate();
      
      const startDate = `${year}-${monthStr}-01`;
      const endDate = `${year}-${monthStr}-${lastDay}`;

      // 🟢 ĐÃ THÊM ĐIỀU KIỆN LỌC THEO BỘ PHẬN ĐỂ CHỈ HIỂN THỊ DỮ LIỆU CỦA BP NÀY
      const filters = [
        ["ngay", "between", [startDate, endDate]],
        ["bo_phan", "=", currentUserBoPhan] 
      ];

      const params = new URLSearchParams({
        filters: JSON.stringify(filters),
        fields: JSON.stringify(["name"]),
        limit_page_length: 0,
        order_by: "creation desc"
      });

      const urlList = `${API_URL}?${params.toString()}`;
      const resList = await fetch(urlList, { headers: { 'Authorization': TOKEN } });
      
      if (!resList.ok) {
        throw new Error(`Lỗi HTTP ${resList.status}: Kiểm tra lại cấu hình API.`);
      }

      const jsonList = await resList.json();

      if (jsonList.data && jsonList.data.length > 0) {
        const detailedRecords = await Promise.all(
          jsonList.data.map(async (item) => {
            const detailRes = await fetch(`${API_URL}/${item.name}`, { headers: { 'Authorization': TOKEN } });
            const detailJson = await detailRes.json();
            return detailJson.data;
          })
        );
        setData(detailedRecords);
      } else {
        setData([]);
      }
    } catch (e) {
      console.error("Lỗi khi tải dữ liệu đào tạo:", e);
    } finally {
      setLoading(false);
    }
  };

  // Tự động gọi API khi Bộ phận hoặc Tháng thay đổi
  useEffect(() => { 
    fetchData(); 
  }, [selectedMonth, currentUserBoPhan]);

  // --- 2. LOGIC MODAL TẠO MỚI ---
  
  // Khởi tạo dữ liệu khi mở Form Tạo mới
  useEffect(() => {
    if (showCreateModal) {
      setCreateData({
        ngay: new Date().toISOString().split('T')[0], 
        ma_ld: currentUserMaNv,
        ten_ld: currentUserTen,
        bo_phan: currentUserBoPhan, // 🟢 GÁN BỘ PHẬN VÀO ĐỂ MAP LÊN DOCTYPE
        vi_tri: '',
        nd_dao_tao: '',
        bang_dk: []
      });
      fetchHangMucList();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showCreateModal, currentUserMaNv, currentUserTen, currentUserBoPhan]);

  // Click outside để đóng dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (hmDropdownRef.current && !hmDropdownRef.current.contains(e.target)) {
        setShowHangMucDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lấy danh sách Vị trí (Hạng mục)
  const fetchHangMucList = async () => {
    try {
      const res = await fetch(`${HANG_MUC_API}?fields=["name"]&limit_page_length=none`, {
        headers: { 'Authorization': TOKEN }
      });
      const json = await res.json();
      if (json.data) {
        const options = json.data.map(item => item.name);
        setHangMucOptions(options);
        setFilteredHangMuc(options);
      }
    } catch (e) { console.error("Lỗi lấy danh sách vị trí:", e); }
  };

  // Logic gõ tìm Vị trí
  const handleViTriChange = (e) => {
    const val = e.target.value;
    setCreateData(prev => ({ ...prev, vi_tri: val }));
    setFilteredHangMuc(hangMucOptions.filter(hm => hm.toLowerCase().includes(val.toLowerCase())));
    setShowHangMucDropdown(true);
  };

  // KHI CHỌN VỊ TRÍ -> GỌI API LẤY NHÂN VIÊN
  const handleSelectViTri = async (vi_tri_selected) => {
    setCreateData(prev => ({ ...prev, vi_tri: vi_tri_selected, bang_dk: [] }));
    setShowHangMucDropdown(false);

    if (!currentUserBoPhan || !vi_tri_selected) return;

    setIsFetchingEmps(true);
    try {
      const url = `${EMP_BY_CATEGORY_API}?bo_phan=${encodeURIComponent(currentUserBoPhan)}&hang_muc=${encodeURIComponent(vi_tri_selected)}`;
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

      // Đổ vào bảng đăng ký (Mặc định trạng thái Rỗng)
      const bang_dk = employees.map(emp => ({
        ma_nv: emp.ma_nv || "N/A",
        ten_nv: emp.ten_nv || emp.ho_va_ten || "Chưa có tên",
        trang_thai: '' 
      }));

      setCreateData(prev => ({ ...prev, bang_dk }));
    } catch (e) {
      console.error("Lỗi lấy danh sách nhân viên:", e);
      alert("Không thể tải danh sách nhân viên. Vui lòng thử lại!");
    } finally {
      setIsFetchingEmps(false);
    }
  };

  // Nút xóa nhân viên khỏi danh sách
  const removeEmployee = (indexToRemove) => {
    setCreateData(prev => ({
      ...prev,
      bang_dk: prev.bang_dk.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  // --- 3. LƯU BẢN GHI MỚI LÊN SERVER ---
  const handleSaveData = async () => {
    if (!createData.ngay || !createData.vi_tri) {
      return alert("Vui lòng nhập Ngày đào tạo và Vị trí!");
    }

    setIsSaving(true);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify(createData) // Lúc này đã có kèm trường bo_phan
      });

      if (response.ok) {
        alert("Đã tạo kế hoạch đào tạo thành công!");
        setShowCreateModal(false);
        fetchData(); // Tải lại danh sách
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

  // Format ngày hiển thị
  const formatDate = (dateString) => {
    if (!dateString) return "---";
    const parts = dateString.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateString;
  };

  // Tính toán số lượng tham gia
  const getAttendanceStats = (bang_dk) => {
    if (!bang_dk || !Array.isArray(bang_dk)) return { joined: 0, total: 0, percent: 0 };
    const total = bang_dk.length;
    const joined = bang_dk.filter(nv => nv.trang_thai === 'Đã tham gia').length;
    const percent = total === 0 ? 0 : Math.round((joined / total) * 100);
    return { joined, total, percent };
  };

  // Hiển thị màn hình chờ nếu chưa lấy được bộ phận
  if (!currentUserBoPhan) {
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
      
      {/* --- BỘ LỌC THÁNG VÀ NÚT TẠO MỚI --- */}
      <div className="p-4 bg-white/80 backdrop-blur-md shadow-sm flex items-center justify-between sticky top-0 z-20 border-b border-blue-100 rounded-t-2xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
          <div>
             <span className="text-[10px] font-black text-slate-400 uppercase block leading-none mb-1">
               Kỳ báo cáo BP: {currentUserBoPhan}
             </span>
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

      {/* --- DANH SÁCH CÁC BUỔI ĐÀO TẠO --- */}
      <div className="flex-1 p-4 pb-10 overflow-auto">
        {loading ? (
          <div className="flex flex-col items-center py-20 gap-3">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-bold text-slate-400 uppercase">Đang tải dữ liệu...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-300">
            <svg className="w-16 h-16 opacity-20 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <p className="text-[10px] font-black uppercase tracking-widest text-center">Chưa có lịch đào tạo nào<br/>trong tháng {selectedMonth}.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.map((record) => {
              const stats = getAttendanceStats(record.bang_dk);
              const isFullyAttended = stats.total > 0 && stats.joined === stats.total;

              return (
                <div 
                  key={record.name} 
                  onClick={() => setSelectedRecord(record)}
                  className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md hover:border-blue-400 cursor-pointer transition-all group flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="flex justify-between items-start mb-3 border-b border-slate-100 pb-3">
                      <div className="flex-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Leader Đào Tạo</p>
                        <h4 className="font-black text-slate-800 uppercase text-sm group-hover:text-blue-700 transition-colors truncate">{record.ten_ld || 'Chưa cập nhật'}</h4>
                        <p className="text-xs text-blue-600 font-bold">{record.ma_ld}</p>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                         <div className="bg-blue-50 text-blue-700 text-[10px] px-2 py-1 rounded font-black tracking-tighter uppercase border border-blue-100">
                           {formatDate(record.ngay)}
                         </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Vị trí áp dụng</p>
                      <p className="text-sm font-bold text-slate-700 truncate">{record.vi_tri || '---'}</p>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 mt-auto">
                    <div className="flex justify-between items-end mb-1.5">
                      <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Tỉ lệ tham gia</span>
                      <span className={`text-sm font-black ${isFullyAttended ? 'text-green-600' : 'text-blue-600'}`}>
                        {stats.joined} <span className="text-xs text-slate-400">/ {stats.total}</span>
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${isFullyAttended ? 'bg-green-500' : 'bg-blue-500'}`}
                        style={{ width: `${stats.percent}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ========================================================== */}
      {/* MODAL 1: XEM CHI TIẾT ĐÀO TẠO */}
      {/* ========================================================== */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[24px] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
            
            <div className="bg-blue-600 text-white px-5 py-4 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-black text-base uppercase tracking-tight">Chi tiết đào tạo</h3>
                <p className="text-[10px] font-medium opacity-80 mt-0.5">{selectedRecord.name}</p>
              </div>
              <button onClick={() => setSelectedRecord(null)} className="bg-white/20 hover:bg-white/40 text-white w-8 h-8 rounded-full flex items-center justify-center transition-colors text-xl font-bold">&times;</button>
            </div>
            
            <div className="p-5 overflow-y-auto space-y-5 bg-slate-50/50">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                  <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Ngày đào tạo</p>
                  <p className="text-sm font-bold text-blue-600">{formatDate(selectedRecord.ngay)}</p>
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
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Danh sách đăng ký</p>
                  <span className="text-[10px] font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                    Tổng: {selectedRecord.bang_dk?.length || 0} NV
                  </span>
                </div>
                
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  {(!selectedRecord.bang_dk || selectedRecord.bang_dk.length === 0) ? (
                    <div className="p-6 text-center text-xs font-bold text-slate-400">Không có nhân viên nào đăng ký.</div>
                  ) : (
                    <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
                      {selectedRecord.bang_dk.map((nv, idx) => (
                        <div key={idx} className="p-3 flex justify-between items-center hover:bg-slate-50 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[9px] font-black text-slate-400 shrink-0">
                              {idx + 1}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800">{nv.ten_nv}</p>
                              <p className="text-[10px] text-slate-500">{nv.ma_nv}</p>
                            </div>
                          </div>
                          <span className={`text-[9px] font-black px-2 py-1 rounded-md uppercase tracking-wider shrink-0 ${
                            nv.trang_thai === 'Đã tham gia' 
                              ? 'bg-green-100 text-green-700 border border-green-200' 
                              : nv.trang_thai === 'Hủy' 
                                ? 'bg-red-100 text-red-700 border border-red-200' 
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}>
                            {nv.trang_thai || 'Chưa cập nhật'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-white border-t border-slate-100 shrink-0">
              <button 
                onClick={() => setSelectedRecord(null)} 
                className="w-full py-3.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 active:scale-95 transition-all"
              >
                ĐÓNG LẠI
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* MODAL 2: TẠO MỚI KẾ HOẠCH ĐÀO TẠO */}
      {/* ========================================================== */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[24px] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
            
            <div className="bg-blue-600 text-white px-5 py-4 flex justify-between items-center shrink-0">
              <h3 className="font-black text-base uppercase tracking-tight">Tạo kế hoạch đào tạo</h3>
              <button onClick={() => setShowCreateModal(false)} className="bg-white/20 hover:bg-white/40 text-white w-8 h-8 rounded-full flex items-center justify-center transition-colors text-xl font-bold">&times;</button>
            </div>
            
            <div className="p-5 overflow-y-auto space-y-4 bg-slate-50/50">
              
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Ngày đào tạo <span className="text-red-500">*</span></label>
                <input 
                  type="date" 
                  value={createData.ngay}
                  onChange={(e) => setCreateData({...createData, ngay: e.target.value})}
                  className="w-full border border-slate-300 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" 
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Mã Leader</label>
                  <input type="text" value={createData.ma_ld} readOnly className="w-full border border-slate-200 bg-slate-100 rounded-xl p-3 text-sm font-bold text-slate-500 outline-none" />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Tên Leader</label>
                  <input type="text" value={createData.ten_ld} readOnly className="w-full border border-slate-200 bg-slate-100 rounded-xl p-3 text-sm font-bold text-slate-500 outline-none" />
                </div>
              </div>

              {/* Ô TÌM KIẾM VỊ TRÍ */}
              <div className="relative" ref={hmDropdownRef}>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Vị trí đào tạo <span className="text-red-500">*</span></label>
                <input 
                  type="text" 
                  placeholder="Gõ để tìm vị trí..." 
                  value={createData.vi_tri}
                  onChange={handleViTriChange}
                  onFocus={() => { if(filteredHangMuc.length > 0) setShowHangMucDropdown(true); }}
                  className="w-full border border-slate-300 rounded-xl p-3 text-sm font-bold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" 
                />
                
                {/* Menu Dropdown Gợi Ý */}
                {showHangMucDropdown && filteredHangMuc.length > 0 && (
                  <ul className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto divide-y divide-slate-100">
                    {filteredHangMuc.map((hm, idx) => (
                      <li 
                        key={idx} 
                        onClick={() => handleSelectViTri(hm)}
                        className="p-3 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer transition-colors"
                      >
                        {hm}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Nội dung đào tạo</label>
                <textarea 
                  rows="3" 
                  placeholder="Mô tả nội dung cần đào tạo..." 
                  value={createData.nd_dao_tao}
                  onChange={(e) => setCreateData({...createData, nd_dao_tao: e.target.value})}
                  className="w-full border border-slate-300 rounded-xl p-3 text-sm font-medium outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all resize-none"
                ></textarea>
              </div>

              {/* BẢNG ĐĂNG KÝ NHÂN VIÊN TỰ ĐỘNG */}
              {isFetchingEmps ? (
                <div className="p-6 border-2 border-dashed border-blue-200 rounded-xl bg-blue-50/50 flex flex-col items-center justify-center">
                  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-2"></div>
                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Đang kéo danh sách nhân viên...</p>
                </div>
              ) : createData.vi_tri && createData.bang_dk.length > 0 ? (
                <div>
                  <div className="flex justify-between items-end mb-2 px-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Nhân viên tham gia</label>
                    <span className="text-[10px] font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                      Tổng: {createData.bang_dk.length}
                    </span>
                  </div>
                  
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm max-h-60 overflow-y-auto divide-y divide-slate-100">
                    {createData.bang_dk.map((nv, index) => (
                      <div key={index} className="p-2.5 flex justify-between items-center hover:bg-slate-50 transition-colors group">
                        <div className="flex items-center gap-3 pl-1">
                           <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[8px] font-black text-slate-400 shrink-0">
                             {index + 1}
                           </div>
                           <div>
                             <p className="text-xs font-bold text-slate-800">{nv.ten_nv}</p>
                             <p className="text-[9px] font-bold text-slate-400">{nv.ma_nv}</p>
                           </div>
                        </div>
                        
                        {/* NÚT XÓA NHÂN VIÊN KHỎI DANH SÁCH (CHỮ X) */}
                        <button 
                          onClick={() => removeEmployee(index)}
                          className="w-7 h-7 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors"
                          title="Xóa khỏi danh sách"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : createData.vi_tri ? (
                <div className="p-4 border-2 border-dashed border-red-200 rounded-xl bg-red-50 text-center">
                  <p className="text-[10px] font-black text-red-600 uppercase tracking-widest">Không tìm thấy nhân viên nào ở vị trí này!</p>
                </div>
              ) : null}

            </div>

            <div className="p-4 bg-white border-t border-slate-100 flex gap-3 shrink-0">
              <button onClick={() => setShowCreateModal(false)} className="flex-1 py-3.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 active:scale-95 transition-all">
                HỦY
              </button>
              <button 
                onClick={handleSaveData} 
                disabled={isSaving || isFetchingEmps}
                className="flex-[2] py-3.5 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 active:scale-95 transition-all shadow-md shadow-blue-200 disabled:opacity-50"
              >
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