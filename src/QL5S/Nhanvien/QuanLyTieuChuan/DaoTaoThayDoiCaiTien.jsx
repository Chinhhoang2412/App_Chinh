import React, { useState, useEffect, useRef } from 'react';

// --- CẤU HÌNH API ---
const API_URL = "https://apps.htmp.vn:444/api/resource/CS Dao tao thay doi cai tien";
const HANG_MUC_API = "https://apps.htmp.vn:444/api/resource/QL hang muc";
const EMP_BY_CATEGORY_API = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_employees_by_dept_and_category";
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

const API_MY_PLANS = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_my_training_plans";
const API_UPDATE_STATUS = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.update_training_status";

const DaoTaoThayDoiCaiTien = ({ onBack }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  
  const [selectedRecord, setSelectedRecord] = useState(null); 
  const [showCreateModal, setShowCreateModal] = useState(false); 
  const [isUpdating, setIsUpdating] = useState(false); 

  const [createData, setCreateData] = useState({
    ngay: '',
    ma_ld: '',
    ten_ld: '',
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

  const getEmployeeData = () => {
    const emp = localStorage.getItem('employee');
    return emp ? JSON.parse(emp) : null;
  };

  const getBoPhan = () => {
    const emp = getEmployeeData();
    return emp ? emp.bo_phan : "";
  };

  const employeeCode = getEmployeeData()?.ma_nv || "";

  // ===============================================
  // 1. GỌI API LẤY DANH SÁCH TỪ BACKEND
  // ===============================================
  const fetchData = async () => {
    setLoading(true);
    try {
      const year = new Date().getFullYear();
      const monthStr = String(selectedMonth).padStart(2, '0');
      const lastDay = new Date(year, selectedMonth, 0).getDate();
      const startDate = `${year}-${monthStr}-01`;
      const endDate = `${year}-${monthStr}-${lastDay}`;
      const currentDept = getBoPhan();

      const params = new URLSearchParams({
        bo_phan: currentDept,
        tu_ngay: startDate,
        den_ngay: endDate,
        ma_nv: employeeCode 
      });

      const resList = await fetch(`${API_MY_PLANS}?${params.toString()}`, { headers: { 'Authorization': TOKEN } });
      if (!resList.ok) throw new Error("Lỗi tải danh sách");

      const jsonList = await resList.json();

      if (jsonList.message && jsonList.message.status === "success") {
        setData(jsonList.message.data);
      } else {
        setData([]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [selectedMonth]);

  // ===============================================
  // 2. GỌI API CẬP NHẬT TRẠNG THÁI (LƯU PHẢN HỒI)
  // ===============================================
  const handleUpdateStatus = (index, newStatus) => {
    const newBangDk = [...selectedRecord.bang_dk];
    newBangDk[index].trang_thai = newStatus;
    setSelectedRecord({ ...selectedRecord, bang_dk: newBangDk });
  };

  const saveUpdatedRecord = async () => {
    setIsUpdating(true);
    try {
      const myRow = selectedRecord.bang_dk.find(nv => nv.ma_nv === employeeCode);
      if (!myRow) return alert("Không tìm thấy thông tin của bạn trong phiếu này.");

      const formData = new FormData();
      formData.append('plan_id', selectedRecord.name);
      formData.append('ma_nv', employeeCode);
      formData.append('trang_thai', myRow.trang_thai);

      const response = await fetch(API_UPDATE_STATUS, {
        method: 'POST',
        headers: { 'Authorization': TOKEN },
        body: formData
      });

      const result = await response.json();

      if (response.ok && result.message?.status === "success") {
        alert("Đã gửi xác nhận thành công!");
        setSelectedRecord(null);
        fetchData(); 
      } else {
        alert("Lỗi máy chủ: " + (result.message || "Không thể cập nhật"));
      }
    } catch (e) {
      alert("Lỗi kết nối: " + e.message);
    } finally {
      setIsUpdating(false);
    }
  };

  // ===============================================
  // 3. CÁC HÀM XỬ LÝ KHÁC
  // ===============================================
  useEffect(() => {
    if (showCreateModal) {
      const emp = getEmployeeData();
      setCreateData({
        ngay: new Date().toISOString().split('T')[0],
        ma_ld: emp ? emp.ma_nv : '',
        ten_ld: emp ? emp.ho_va_ten : '',
        vi_tri: '',
        nd_dao_tao: '',
        bang_dk: []
      });
      fetchHangMucList();
    }
  }, [showCreateModal]);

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
    } catch (e) { console.error(e); }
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
    const bo_phan_hien_tai = getBoPhan();
    if (!bo_phan_hien_tai || !vi_tri_selected) return;

    setIsFetchingEmps(true);
    try {
      const url = `${EMP_BY_CATEGORY_API}?bo_phan=${encodeURIComponent(bo_phan_hien_tai)}&hang_muc=${encodeURIComponent(vi_tri_selected)}`;
      const res = await fetch(url, { headers: { 'Authorization': TOKEN } });
      const json = await res.json();
      let employees = json.message || json.data || [];
      const bang_dk = employees.map(emp => ({
        ma_nv: emp.ma_nv || "N/A",
        ten_nv: emp.ten_nv || emp.ho_va_ten || "Chưa có tên",
        trang_thai: '' 
      }));
      setCreateData(prev => ({ ...prev, bang_dk }));
    } catch (e) {
      alert("Lỗi tải NV");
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
    if (!createData.ngay || !createData.vi_tri) return alert("Thiếu thông tin!");
    setIsSaving(true);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify(createData)
      });
      if (response.ok) {
        setShowCreateModal(false);
        fetchData();
      } else {
        alert("Lỗi lưu dữ liệu");
      }
    } catch (e) {
      alert("Lỗi kết nối");
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "---";
    const parts = dateString.split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}` : dateString; 
  };

  const getAttendanceStats = (bang_dk) => {
    if (!bang_dk || !Array.isArray(bang_dk)) return { joined: 0, total: 0, percent: 0 };
    const total = bang_dk.length;
    const joined = bang_dk.filter(nv => nv.trang_thai === 'Đã tham gia').length;
    return { joined, total, percent: total === 0 ? 0 : Math.round((joined / total) * 100) };
  };


  // ===============================================
  // GIAO DIỆN RESPONSIVE ĐỒNG BỘ VỚI KEHOACHDANHGIANOBO
  // ===============================================
  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans text-slate-900">
      
      {/* 🟢 HEADER ĐỒNG BỘ MỚI */}
      <div className="bg-blue-600 text-white p-6 rounded-b-[32px] shadow-lg shrink-0">
        <div className="flex justify-between items-center mb-2">
          <button onClick={onBack} className="p-2 bg-white/20 rounded-xl active:scale-90 transition-transform">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div className="text-[10px] font-black bg-blue-700/50 px-3 py-1 rounded-full uppercase tracking-wider border border-white/10">
            {getBoPhan()}
          </div>
        </div>
        <div className="flex justify-between items-end">
          <h1 className="text-xl font-black uppercase tracking-tight">Kế hoạch đào tạo</h1>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="bg-white text-blue-600 px-3 py-1.5 rounded-lg text-[10px] font-black shadow-md hover:bg-blue-50 active:scale-95 transition-all flex items-center gap-1 uppercase tracking-widest"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
            Tạo Lịch
          </button>
        </div>
      </div>

      {/* 🟢 FILTER ĐỒNG BỘ MỚI */}
      <div className="p-4 bg-white/90 backdrop-blur-md shadow-sm border-b border-gray-100 sticky top-0 z-30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-blue-50 p-2 rounded-xl text-blue-600 border border-blue-100">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
          <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider">Chọn tháng</span>
        </div>
        
        <div className="relative">
          <select 
            className="appearance-none bg-white border border-gray-200 text-blue-700 font-black text-sm rounded-xl pl-4 pr-10 py-2 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all shadow-sm cursor-pointer"
            value={selectedMonth} 
            onChange={(e)=>setSelectedMonth(parseInt(e.target.value))}
          >
            {[...Array(12)].map((_, i) => <option key={i+1} value={i+1} className="font-sans font-medium text-slate-700">Tháng {i+1}</option>)}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-blue-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7"/></svg>
          </div>
        </div>
      </div>

      {/* DANH SÁCH LỊCH ĐÀO TẠO */}
      <div className="flex-1 p-4 pb-20 overflow-auto">
        <div className="max-w-7xl mx-auto space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-3">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Đang tải dữ liệu...</p>
            </div>
          ) : data.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-slate-300">
               <svg className="w-16 h-16 mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
               <p className="text-xs font-black uppercase tracking-widest text-center">Không có lịch đào tạo nào<br/>liên quan đến bạn.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {data.map((record) => {
                const stats = getAttendanceStats(record.bang_dk);
                return (
                  <div 
                    key={record.name} 
                    onClick={() => setSelectedRecord(record)}
                    className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-lg hover:border-blue-300 transition-all group cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1 min-w-0 pr-2">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Leader Đào Tạo</p>
                          <h4 className="font-black text-slate-800 uppercase text-sm truncate group-hover:text-blue-700 transition-colors">{record.ten_ld || 'Chưa cập nhật'}</h4>
                          <p className="text-[11px] text-blue-600 font-bold mt-0.5">{record.vi_tri || '---'}</p>
                        </div>
                        <div className="bg-slate-50 text-slate-600 text-[11px] px-2.5 py-1 rounded-lg font-black border border-slate-100 shrink-0">
                          {formatDate(record.ngay)}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <div className="flex justify-between items-end mb-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tiến độ tham gia</span>
                        <span className="text-[11px] font-black text-slate-700">{stats.joined}/{stats.total}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-700 ease-out ${stats.percent === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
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
      </div>

      {/* ========================================================== */}
      {/* MODAL CHI TIẾT */}
      {/* ========================================================== */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4 backdrop-blur-sm transition-opacity">
          <div className="bg-white w-full sm:max-w-xl md:max-w-2xl rounded-t-[32px] sm:rounded-[32px] shadow-2xl flex flex-col max-h-[90vh] sm:max-h-[85vh] overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-300">
            
            <div className="bg-blue-600 text-white px-5 sm:px-6 py-5 flex justify-between items-center shrink-0">
              <div>
                <h3 className="font-black text-sm sm:text-base uppercase tracking-widest">Chi tiết đào tạo</h3>
                <p className="text-[10px] text-blue-200 mt-0.5">{selectedRecord.name}</p>
              </div>
              <button onClick={() => setSelectedRecord(null)} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/40 transition-colors text-lg font-bold">&times;</button>
            </div>
            
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 bg-slate-50/50 flex-1">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Ngày Đào Tạo</p>
                  <p className="text-sm sm:text-base font-black text-blue-600">{formatDate(selectedRecord.ngay)}</p>
                </div>
                <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Vị Trí Áp Dụng</p>
                  <p className="text-sm sm:text-base font-black text-slate-700 truncate">{selectedRecord.vi_tri}</p>
                </div>
              </div>

              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-black text-blue-500 uppercase mb-2 tracking-widest">Nội dung chi tiết</p>
                <div className="text-sm text-slate-700 leading-relaxed font-medium whitespace-pre-wrap">{selectedRecord.nd_dao_tao || "Chưa cập nhật nội dung."}</div>
              </div>

              <div>
                <div className="flex justify-between items-end mb-3 px-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Danh sách đăng ký</p>
                  <span className="text-[10px] font-black text-blue-700 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">
                    Tổng: {selectedRecord.bang_dk?.length || 0} NV
                  </span>
                </div>
                
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm max-h-64 sm:max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {selectedRecord.bang_dk?.map((nv, idx) => {
                    const isMyRow = nv.ma_nv === employeeCode;
                    
                    return (
                      <div key={idx} className={`p-3 sm:p-4 flex justify-between items-center transition-colors ${isMyRow ? 'bg-blue-50/50' : 'hover:bg-slate-50'}`}>
                        <div className="flex items-center gap-3">
                          <div className={`hidden sm:flex w-8 h-8 rounded-full items-center justify-center text-[10px] font-black shrink-0 ${isMyRow ? 'bg-blue-200 text-blue-700' : 'bg-slate-100 text-slate-400'}`}>
                            {idx+1}
                          </div>
                          <div>
                            <span className={`block text-xs sm:text-sm font-black ${isMyRow ? 'text-blue-800' : 'text-slate-700'}`}>
                              {nv.ten_nv}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold">{nv.ma_nv}</span>
                          </div>
                        </div>
                        
                        {isMyRow ? (
                          <div className="flex gap-1.5 shrink-0">
                             <button 
                               onClick={() => handleUpdateStatus(idx, 'Đã tham gia')} 
                               className={`px-3 py-1.5 sm:px-4 sm:py-2 text-[10px] font-black rounded-xl transition-all active:scale-95 uppercase tracking-widest ${nv.trang_thai === 'Đã tham gia' ? 'bg-green-500 text-white shadow-md border-transparent' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                             >
                               Tham gia
                             </button>
                             <button 
                               onClick={() => handleUpdateStatus(idx, 'Hủy')} 
                               className={`px-3 py-1.5 sm:px-4 sm:py-2 text-[10px] font-black rounded-xl transition-all active:scale-95 uppercase tracking-widest ${nv.trang_thai === 'Hủy' ? 'bg-red-500 text-white shadow-md border-transparent' : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                             >
                               Hủy
                             </button>
                          </div>
                        ) : (
                          <span className={`text-[9px] sm:text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-widest shrink-0 border ${nv.trang_thai === 'Đã tham gia' ? 'bg-green-50 text-green-700 border-green-200' : nv.trang_thai === 'Hủy' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-slate-50 text-slate-400 border-slate-200'}`}>
                            {nv.trang_thai || 'Chưa rõ'}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
            
            <div className="p-4 sm:p-5 bg-white border-t border-slate-100 flex gap-3 shrink-0">
              <button onClick={() => setSelectedRecord(null)} className="flex-1 py-3.5 sm:py-4 bg-slate-100 text-slate-600 rounded-[16px] text-[11px] sm:text-xs font-black uppercase tracking-widest transition-colors hover:bg-slate-200 active:scale-95">Đóng</button>
              
              {selectedRecord.bang_dk?.some(nv => nv.ma_nv === employeeCode) && (
                 <button 
                   onClick={saveUpdatedRecord} 
                   disabled={isUpdating} 
                   className="flex-[2] py-3.5 sm:py-4 bg-blue-600 text-white rounded-[16px] text-[11px] sm:text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-200 transition-colors hover:bg-blue-700 active:scale-95 disabled:opacity-50"
                 >
                   {isUpdating ? "ĐANG LƯU..." : "LƯU TRẠNG THÁI"}
                 </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* MODAL TẠO MỚI */}
      {/* ========================================================== */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4 backdrop-blur-sm transition-opacity">
          <div className="bg-white w-full sm:max-w-xl md:max-w-2xl rounded-t-[32px] sm:rounded-[32px] shadow-2xl flex flex-col max-h-[90vh] sm:max-h-[85vh] overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-300">
            
            <div className="bg-blue-600 text-white px-5 sm:px-6 py-5 flex justify-between items-center shrink-0">
              <h3 className="font-black text-sm sm:text-base uppercase tracking-widest">Tạo kế hoạch đào tạo</h3>
              <button onClick={() => setShowCreateModal(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/40 transition-colors text-lg font-bold">&times;</button>
            </div>
            
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 bg-slate-50/50 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Ngày đào tạo <span className="text-red-500">*</span></label>
                  <input type="date" value={createData.ngay} onChange={(e) => setCreateData({...createData, ngay: e.target.value})} className="w-full border border-slate-300 rounded-2xl p-4 text-sm font-bold text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all bg-white" />
                </div>
                
                <div className="relative" ref={hmDropdownRef}>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Vị trí áp dụng <span className="text-red-500">*</span></label>
                  <input type="text" placeholder="Nhập hoặc chọn vị trí..." value={createData.vi_tri} onChange={handleViTriChange} onFocus={() => { if(filteredHangMuc.length > 0) setShowHangMucDropdown(true); }} className="w-full border border-slate-300 rounded-2xl p-4 text-sm font-bold text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all bg-white" />
                  
                  {showHangMucDropdown && filteredHangMuc.length > 0 && (
                    <ul className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl max-h-48 overflow-y-auto divide-y divide-slate-50">
                      {filteredHangMuc.map((hm, idx) => (
                        <li key={idx} onClick={() => handleSelectViTri(hm)} className="p-4 text-sm font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-700 cursor-pointer transition-colors">{hm}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Nội dung chi tiết</label>
                <textarea rows="3" placeholder="Mô tả cụ thể nội dung cần đào tạo..." value={createData.nd_dao_tao} onChange={(e) => setCreateData({...createData, nd_dao_tao: e.target.value})} className="w-full border border-slate-300 rounded-2xl p-4 text-sm font-medium text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all bg-white resize-none" />
              </div>

              {isFetchingEmps ? (
                <div className="p-8 border-2 border-dashed border-blue-200 rounded-2xl bg-blue-50/50 flex flex-col items-center justify-center">
                  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Đang tải danh sách NV...</p>
                </div>
              ) : createData.bang_dk.length > 0 && (
                <div>
                  <div className="flex justify-between items-end mb-2 px-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Danh sách đăng ký</label>
                    <span className="text-[10px] font-black text-blue-700 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">Tổng: {createData.bang_dk.length}</span>
                  </div>
                  <div className="max-h-56 overflow-y-auto border border-slate-200 rounded-2xl bg-white shadow-sm divide-y divide-slate-100">
                    {createData.bang_dk.map((nv, index) => (
                      <div key={index} className="p-3 sm:p-4 flex justify-between items-center group hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-[10px] font-black shrink-0">{index + 1}</div>
                          <div>
                            <p className="text-xs sm:text-sm font-bold text-slate-800">{nv.ten_nv}</p>
                            <p className="text-[10px] font-bold text-slate-400">{nv.ma_nv}</p>
                          </div>
                        </div>
                        <button onClick={() => removeEmployee(index)} className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-colors active:scale-90" title="Xóa">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 sm:p-5 bg-white border-t border-slate-100 flex gap-3 shrink-0">
              <button onClick={() => setShowCreateModal(false)} className="flex-1 py-3.5 sm:py-4 bg-slate-100 text-slate-600 rounded-[16px] text-[11px] sm:text-xs font-black uppercase tracking-widest hover:bg-slate-200 active:scale-95 transition-all">HỦY</button>
              <button onClick={handleSaveData} disabled={isSaving || isFetchingEmps} className="flex-[2] py-3.5 sm:py-4 bg-blue-600 text-white rounded-[16px] text-[11px] sm:text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50">
                {isSaving ? "ĐANG LƯU..." : "TẠO KẾ HOẠCH"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DaoTaoThayDoiCaiTien;