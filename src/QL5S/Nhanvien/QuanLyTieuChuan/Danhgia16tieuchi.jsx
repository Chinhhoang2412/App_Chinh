import React, { useState, useEffect } from 'react';

// ==========================================================
// 💡 COMPONENT TẢI ẢNH BẢO MẬT (CỔNG 445)
// ==========================================================
const SecureImage = ({ path, apiToken, onClick }) => {
  const [imgSrc, setImgSrc] = useState(null);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (!path) return;
    const fetchImg = async () => {
      try {
        const fileBaseUrl = "https://apps.htmp.vn:445"; 
        const fullUrl = path.startsWith('http') ? path : `${fileBaseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
        
        const res = await fetch(fullUrl, {
          headers: { 'Authorization': `token ${apiToken}` }
        });
        
        if (res.ok) {
          const blob = await res.blob();
          setImgSrc(URL.createObjectURL(blob));
        } else {
          setIsError(true);
        }
      } catch (e) {
        setIsError(true);
      }
    };
    fetchImg();

    return () => {
        if (imgSrc) URL.revokeObjectURL(imgSrc);
    };
  }, [path, apiToken]);

  if (isError) return <div className="w-full h-full flex items-center justify-center text-[10px] text-red-400 bg-red-50 rounded-lg">Lỗi ảnh</div>;
  if (!imgSrc) return <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400 animate-pulse bg-slate-50 rounded-lg">Đang tải...</div>;
  
  return (
    <img 
      src={imgSrc} 
      alt="Minh chứng" 
      className="w-full h-full object-cover cursor-zoom-in hover:opacity-80 transition-opacity rounded-lg" 
      onClick={() => onClick && onClick(imgSrc)} 
    />
  );
};

// ==========================================================
// 💡 COMPONENT CHÍNH: LỊCH SỬ 16 TIÊU CHÍ (GÓC NHÌN NHÂN VIÊN)
// ==========================================================
const Danhgia16tieuchi = ({ onBack }) => {
  const [historyList, setHistoryList] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [zoomedImage, setZoomedImage] = useState(null);
  const [activeDropdownIdx, setActiveDropdownIdx] = useState(null);
  
  // State lưu danh sách nhân viên từ API
  const [employeeList, setEmployeeList] = useState([]);

  // Lấy bộ phận từ LocalStorage để lọc
  const [departmentCode, setDepartmentCode] = useState(() => {
    const data = localStorage.getItem('employee');
    if (data) {
      try { return JSON.parse(data).bo_phan || ""; } catch (e) { return ""; }
    }
    return "";
  });

  const API_URL = "https://apps.htmp.vn:444"; 
  const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";
  
  const UPLOAD_TEMP_URL = "https://apps.htmp.vn:445/api/upload-temp-kaizen";
  const COMMIT_IMAGE_URL = "https://apps.htmp.vn:445/api/commit-kaizen-image";

  const Icons = {
    ArrowLeft: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>,
    Eye: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>,
    Close: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    AlertCircle: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>,
    User: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    Clock: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    Upload: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>,
    CheckCircle: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
  };

  const getBadgeStyle = (status) => {
    switch (status) {
      case 'Đã hoàn thiện': 
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Chờ nhân viên xử lý': 
        return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'Chờ quản lý đánh giá':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'Chờ quản lý gia hạn':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      default: 
        return 'bg-slate-100 text-slate-600 border-slate-200'; 
    }
  };

  useEffect(() => { 
    if(departmentCode) fetchHistory(); 
    fetchEmployeeList();
  }, [departmentCode]);

  const fetchEmployeeList = async () => {
    try {
      const res = await fetch("https://ungdung.htmp.vn/api/dsnvall");
      const data = await res.json();
      setEmployeeList(data);
    } catch (error) {
      console.error("Lỗi lấy danh sách nhân viên", error);
    }
  };

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const url = `${API_URL}/api/resource/QL cham diem 16 tieu chi?filters=[["bp","=","${departmentCode}"]]&fields=["name","ngay","bp","ten_nv","diem","trang_thai"]&order_by=ngay desc&limit_page_length=30`;
      const res = await fetch(url, { headers: { 'Authorization': `token ${API_TOKEN}` } });
      const result = await res.json();
      if (result.data) {
        setHistoryList(result.data);
      }
    } catch (e) { 
      console.error(e); 
    } finally { 
      setIsLoading(false); 
    }
  };

  const fetchDetail = async (name) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/resource/QL cham diem 16 tieu chi/${name}`, { headers: { 'Authorization': `token ${API_TOKEN}` } });
      const result = await res.json();
      if (result.data) {
        const updatedBang = (result.data.bang_cd || []).map(item => ({
            ...item,
            search_nv: item.nv_xl ? `${item.nv_xl} - ${item.ten_nv}` : "" 
        }));
        setSelectedRecord({ ...result.data, bang_cd: updatedBang });
      }
    } catch (e) { 
      alert("Lỗi tải chi tiết"); 
    } finally { 
      setIsLoading(false); 
    }
  };

  const handleEmployeeSearch = (idx, value) => {
    const newData = [...selectedRecord.bang_cd];
    newData[idx].search_nv = value; 
    
    const emp = employeeList.find(e => `${e.manv} - ${e.hovaten}` === value || e.manv === value);
    
    if (emp) {
      newData[idx].nv_xl = emp.manv;
      newData[idx].ten_nv = emp.hovaten;
      newData[idx].search_nv = `${emp.manv} - ${emp.hovaten}`; 
    } else {
      newData[idx].nv_xl = "";
      newData[idx].ten_nv = "";
    }
    setSelectedRecord({ ...selectedRecord, bang_cd: newData });
  };

  const handleInputChange = (idx, field, value) => {
    const newData = [...selectedRecord.bang_cd];
    newData[idx][field] = value;
    setSelectedRecord({ ...selectedRecord, bang_cd: newData });
  };

  const handleImageUpload = (idx, file) => {
    const newData = [...selectedRecord.bang_cd];
    newData[idx].anh_kp_file = file; 
    setSelectedRecord({ ...selectedRecord, bang_cd: newData });
  };

  const handleSaveFixes = async () => {
    setIsSaving(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];

      const updatedBangCd = await Promise.all(selectedRecord.bang_cd.map(async (row) => {
        if (row.diem <= 3 && row.anh_kp_file) {
          const fd = new FormData();
          fd.append("image", row.anh_kp_file);
          const up = await fetch(UPLOAD_TEMP_URL, { method: "POST", body: fd });
          const temp = await up.json();
          
          const cm = await fetch(COMMIT_IMAGE_URL, { 
            method: "POST", 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify({ fileName: temp.fileName }) 
          });
          const resImg = await cm.json();
          
          row.anh_kp = resImg.imagePath; 
          row.ngay_tt = todayStr;
        }
        
        const cleanedRow = { ...row };
        delete cleanedRow.anh_kp_file;
        delete cleanedRow.search_nv;
        return cleanedRow;
      }));

      const allNgRows = updatedBangCd.filter(r => r.diem <= 3);
      const allFixed = allNgRows.every(r => r.anh_kp && r.anh_kp.trim() !== "");
      
      const newStatus = allFixed ? "Chờ quản lý đánh giá" : "Chờ nhân viên xử lý";

      const payload = {
        bang_cd: updatedBangCd,
        trang_thai: newStatus
      };

      const res = await fetch(`${API_URL}/api/resource/QL cham diem 16 tieu chi/${selectedRecord.name}`, {
        method: 'PUT',
        headers: { 'Authorization': `token ${API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert("Lưu báo cáo khắc phục thành công!");
        fetchHistory(); 
        setSelectedRecord(null); 
      } else {
        const err = await res.json();
        alert("Lỗi server ERP: " + (err._server_messages || "Không thể lưu dữ liệu"));
      }
    } catch (e) {
      alert("Lỗi kết nối: " + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const isProcessingMode = selectedRecord?.trang_thai === 'Chờ nhân viên xử lý';

  return (
    <div className="min-h-screen bg-slate-100 flex items-start justify-center font-sans md:p-4 relative">
      <div className="w-full max-w-[1600px] bg-white flex flex-col min-h-screen md:min-h-0 md:h-[95vh] md:rounded-xl md:shadow-lg overflow-hidden relative border border-slate-300">
        
        <div className="bg-indigo-700 text-white px-4 py-3 md:px-6 md:py-4 flex items-center justify-between sticky top-0 z-30 shadow-md shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => selectedRecord ? setSelectedRecord(null) : onBack()} 
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <Icons.ArrowLeft className="w-5 h-5 md:w-6 md:h-6"/>
            </button>
            <div>
              <h1 className="text-base md:text-xl font-bold tracking-wide uppercase">
                {selectedRecord ? 'Chi tiết đánh giá 16 tiêu chí' : 'Lịch sử 16 tiêu chí 5S'}
              </h1>
              <p className="text-[10px] md:text-xs text-indigo-200 mt-0.5">Bộ phận: <span className="font-bold text-yellow-400">{departmentCode}</span></p>
            </div>
          </div>
          {selectedRecord && (
             <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-bold text-indigo-100 bg-indigo-800/50 px-3 py-1 rounded-lg border border-indigo-500">
                   Ngày: {selectedRecord.ngay}
                </span>
             </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50 relative p-0 md:p-6 scroll-smooth">
          
          {!selectedRecord ? (
            <>
              {isLoading && <div className="text-center py-20 font-bold text-indigo-600 animate-pulse">Đang tải dữ liệu...</div>}
              {!isLoading && historyList.length === 0 && <div className="text-center text-slate-400 mt-20">Không có dữ liệu đánh giá 16 tiêu chí.</div>}

              <div className="block md:hidden p-4 space-y-4">
                {historyList.map((it, idx) => {
                  const diemSo = parseFloat(it.diem);
                  const isDat = diemSo >= 4.0;
                  return (
                    <div key={idx} onClick={() => fetchDetail(it.name)} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm active:bg-slate-50">
                      <div className="flex justify-between items-start mb-2">
                         <div>
                            <p className="font-black text-slate-800 text-lg leading-none">{it.ngay}</p>
                            <p className="text-[10px] text-slate-500 mt-1 uppercase font-bold">Người chấm: {it.ten_nv}</p>
                         </div>
                         <div className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center font-black text-xl shadow-sm ${isDat ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-rose-50 text-rose-600 border-rose-200'}`}>
                            {diemSo.toFixed(1)}
                         </div>
                      </div>
                      <div className="mt-3 flex justify-between items-center">
                        <span className={`text-[10px] px-2 py-1 rounded border font-bold uppercase ${getBadgeStyle(it.trang_thai)}`}>{it.trang_thai}</span>
                        <Icons.Eye className="w-5 h-5 text-indigo-500"/>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold tracking-wider">
                      <th className="p-4 w-16 text-center">STT</th>
                      <th className="p-4">Ngày đánh giá</th>
                      <th className="p-4">Người chấm</th>
                      <th className="p-4">Trạng thái xử lý</th>
                      <th className="p-4 text-center">Điểm TB</th>
                      <th className="p-4 text-right pr-8">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {historyList.map((it, idx) => {
                      const diemSo = parseFloat(it.diem);
                      return (
                        <tr key={it.name} onClick={() => fetchDetail(it.name)} className="hover:bg-indigo-50/50 cursor-pointer transition-colors group">
                          <td className="p-4 text-center text-slate-400 font-bold">{idx + 1}</td>
                          <td className="p-4 font-black text-slate-800 text-sm">{it.ngay}</td>
                          <td className="p-4 text-sm font-bold text-indigo-800">{it.ten_nv}</td>
                          <td className="p-4">
                            <span className={`text-xs px-3 py-1 rounded border font-bold uppercase tracking-wide ${getBadgeStyle(it.trang_thai)}`}>{it.trang_thai}</span>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`font-black text-lg ${diemSo >= 4.0 ? 'text-emerald-600' : 'text-rose-600'}`}>{diemSo.toFixed(1)}</span>
                          </td>
                          <td className="p-4 text-right pr-8">
                             <button className="text-indigo-600 font-bold text-sm bg-indigo-50 px-4 py-1.5 rounded hover:bg-indigo-600 hover:text-white transition-colors border border-indigo-200 group-hover:border-indigo-600">Chi tiết</button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : (

            <div className={`animate-fade-in ${isProcessingMode ? 'pb-24' : 'pb-10'}`}>
              <div className="bg-white p-4 md:p-6 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-wrap justify-between items-center gap-4 sticky top-0 md:static z-20">
                 <div>
                   <p className="text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5">Tổng quan kết quả</p>
                   <div className="flex items-center gap-3">
                     <span className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider border shadow-sm ${getBadgeStyle(selectedRecord.trang_thai)}`}>
                        {selectedRecord.trang_thai}
                     </span>
                     <p className="text-sm font-bold text-slate-600 hidden md:block">Người chấm: <span className="text-indigo-700">{selectedRecord.ten_nv}</span></p>
                   </div>
                 </div>
                 <div className="text-right flex items-center gap-4">
                   <div className="text-right hidden md:block">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tổng điểm</p>
                   </div>
                   <p className={`text-4xl md:text-5xl font-black ${parseFloat(selectedRecord.diem) >= 4.0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {parseFloat(selectedRecord.diem).toFixed(1)} <span className="text-xl text-slate-300">/ 5.0</span>
                   </p>
                 </div>
              </div>

              <h3 className="font-black text-sm md:text-base text-slate-700 uppercase tracking-widest mb-3 px-2 md:px-0">Chi tiết các hạng mục kiểm tra</h3>
              
              <div className="bg-white border border-slate-300 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[900px]">
                    <thead className="bg-slate-100 border-b border-slate-300">
                      <tr>
                        <th className="w-[20%] p-4 text-[11px] font-black text-slate-600 uppercase tracking-wider">Hạng mục / Vị trí</th>
                        <th className="w-[45%] p-4 text-[11px] font-black text-slate-600 uppercase tracking-wider border-l border-slate-300">Hiện trạng (Phát hiện)</th>
                        <th className="w-[15%] p-4 text-[11px] font-black text-slate-600 uppercase tracking-wider border-l border-slate-300 text-center">Kết quả khắc phục</th>
                        <th className="w-[20%] p-4 text-[11px] font-black text-slate-600 uppercase tracking-wider border-l border-slate-300 bg-indigo-50/50">Đánh giá SKP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {(selectedRecord.bang_cd || []).map((it, idx) => {
                        const isNG = it.diem <= 3;
                        const nvDisplay = (it.ten_nv && it.nv_xl) ? `${it.ten_nv} - ${it.nv_xl}` : (it.ten_nv || it.nv_xl || "Chưa giao");

                        return (
                          <tr key={idx} className={`hover:bg-slate-50 transition-colors ${isNG ? 'bg-rose-50/10' : ''}`}>
                            
                            <td className="p-4 align-top">
                              <p className="font-black text-slate-500 text-[10px] uppercase mb-1.5">{it.hang_muc} - {it.khoan_muc}</p>
                              <p className="font-bold text-slate-800 text-sm leading-snug">{it.vi_tri_kiem_tra}</p>
                            </td>

                            <td className="p-4 align-top border-l border-slate-200">
                              <div className="flex gap-4">
                                <div className="w-24 h-24 bg-white rounded-lg border border-slate-200 shadow-sm shrink-0 overflow-hidden relative cursor-zoom-in">
                                  {it.anh_vde ? <SecureImage path={it.anh_vde} apiToken={API_TOKEN} onClick={setZoomedImage} /> : <div className="flex h-full items-center justify-center text-[10px] text-slate-400 bg-slate-50">Không ảnh</div>}
                                </div>
                                <div className="flex-1 space-y-2">
                                  <div className="flex items-center gap-2">
                                    <span className={`inline-flex w-7 h-7 rounded items-center justify-center font-black text-white text-sm shadow-sm border ${isNG ? 'bg-rose-600 border-rose-800' : 'bg-emerald-600 border-emerald-800'}`}>
                                      {it.diem}
                                    </span>
                                    <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded line-clamp-2">{it.danh_gia || "Không có nhận xét"}</span>
                                  </div>

                                  {isNG && (
                                    <>
                                      <div className="bg-rose-50 p-2 rounded border border-rose-100">
                                        <p className="text-[10px] font-black text-rose-500 uppercase flex items-center gap-1 mb-1"><Icons.AlertCircle className="w-3 h-3"/> Vấn đề ghi nhận:</p>
                                        <p className="text-xs font-bold text-rose-800 leading-snug">{it.ly_do}</p>
                                      </div>
                                      
                                      {isProcessingMode ? (
                                        <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm mt-2 grid grid-cols-2 gap-3">
                                          <div>
                                            <label className="text-[10px] font-black text-orange-500 uppercase flex items-center gap-1 mb-1"><Icons.Clock className="w-3 h-3"/> Cập nhật hạn xử lý</label>
                                            <input 
                                              type="date" 
                                              value={it.han_xl || ""} 
                                              onChange={(e) => handleInputChange(idx, 'han_xl', e.target.value)}
                                              className="w-full text-xs font-bold p-1.5 border border-slate-300 rounded outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-200"
                                            />
                                          </div>
                                          <div className="relative">
                                            <label className="text-[10px] font-black text-blue-500 uppercase flex items-center gap-1 mb-1"><Icons.User className="w-3 h-3"/> Chỉ định nhân viên</label>
                                            <input 
                                              value={it.search_nv || ""}
                                              onChange={(e) => {
                                                handleEmployeeSearch(idx, e.target.value);
                                                setActiveDropdownIdx(idx);
                                              }}
                                              onFocus={() => setActiveDropdownIdx(idx)}
                                              onBlur={() => setActiveDropdownIdx(null)}
                                              placeholder="Nhập mã hoặc tên..."
                                              className="w-full text-xs font-bold p-1.5 border border-slate-300 rounded outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-200"
                                            />
                                            {activeDropdownIdx === idx && (
                                              <ul className="absolute z-[100] w-full bg-white border border-slate-300 shadow-xl rounded-md mt-1 max-h-48 overflow-y-auto top-full left-0">
                                                {employeeList
                                                  .filter(emp => 
                                                    (it.search_nv === "" || 
                                                    emp.manv.toLowerCase().includes((it.search_nv || "").toLowerCase()) ||
                                                    emp.hovaten.toLowerCase().includes((it.search_nv || "").toLowerCase()))
                                                  )
                                                  .slice(0, 10)
                                                  .map(emp => (
                                                    <li 
                                                      key={emp.manv}
                                                      onMouseDown={(e) => {
                                                        e.preventDefault();
                                                        handleEmployeeSearch(idx, `${emp.manv} - ${emp.hovaten}`);
                                                        setActiveDropdownIdx(null);
                                                      }}
                                                      className="p-2 hover:bg-blue-50 cursor-pointer border-b border-slate-100 last:border-none"
                                                    >
                                                      <p className="text-xs font-bold text-slate-800">{emp.manv} - {emp.hovaten}</p>
                                                      <p className="text-[10px] text-slate-500">{emp.bophan}</p>
                                                    </li>
                                                  ))}
                                                  {employeeList.filter(emp => 
                                                    (emp.manv.toLowerCase().includes((it.search_nv || "").toLowerCase()) ||
                                                    emp.hovaten.toLowerCase().includes((it.search_nv || "").toLowerCase()))
                                                  ).length === 0 && (
                                                    <li className="p-2 text-xs text-slate-400 text-center italic">Không tìm thấy nhân viên</li>
                                                  )}
                                              </ul>
                                            )}
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="grid grid-cols-2 gap-2 mt-2">
                                          <div className="bg-orange-50 p-2 rounded border border-orange-100">
                                            <p className="text-[9px] font-black text-orange-500 uppercase flex items-center gap-1 mb-0.5"><Icons.Clock className="w-3 h-3"/> Hạn xử lý</p>
                                            <p className="text-[11px] font-bold text-orange-800">{it.han_xl || "---"}</p>
                                          </div>
                                          <div className="bg-blue-50 p-2 rounded border border-blue-100">
                                            <p className="text-[9px] font-black text-blue-500 uppercase flex items-center gap-1 mb-0.5"><Icons.User className="w-3 h-3"/> Người xử lý</p>
                                            <p className="text-[11px] font-bold text-blue-800 truncate" title={nvDisplay}>
                                              {nvDisplay}
                                            </p>
                                          </div>
                                        </div>
                                      )}
                                    </>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="p-4 align-top border-l border-slate-200">
                              {!isNG ? (
                                <span className="text-[11px] font-bold text-emerald-500 italic flex justify-center w-full">Đạt chuẩn - Không cần KP</span>
                              ) : (
                                <div className="flex flex-col items-center gap-3 w-full">
                                  <div className="w-24 h-24 bg-slate-50 rounded-lg border border-slate-200 shadow-sm overflow-hidden relative cursor-zoom-in">
                                    {it.anh_kp_file ? (
                                      <img src={URL.createObjectURL(it.anh_kp_file)} className="w-full h-full object-cover opacity-80" alt="Preview" />
                                    ) : it.anh_kp ? (
                                      <SecureImage path={it.anh_kp} apiToken={API_TOKEN} onClick={setZoomedImage} />
                                    ) : (
                                      <div className="flex flex-col gap-1 h-full items-center justify-center text-[10px] text-slate-400 p-2 text-center">Chưa có ảnh KP</div>
                                    )}
                                  </div>
                                  
                                  {isProcessingMode && (
                                    <div className="w-full">
                                      <label className="w-full bg-emerald-50 text-emerald-600 border border-emerald-200 px-2 py-1.5 rounded-lg text-[10px] font-black uppercase flex items-center justify-center gap-1 cursor-pointer hover:bg-emerald-600 hover:text-white transition-colors">
                                        <Icons.Upload className="w-3 h-3"/> Chọn ảnh
                                        <input 
                                          type="file" 
                                          accept="image/*" 
                                          capture="environment"
                                          className="hidden"
                                          onChange={(e) => handleImageUpload(idx, e.target.files[0])}
                                        />
                                      </label>
                                      {it.anh_kp_file && <p className="text-[9px] text-emerald-500 font-bold mt-1 text-center truncate">Đã chọn 1 ảnh</p>}
                                    </div>
                                  )}

                                  {!isProcessingMode && (
                                    <div className="text-center w-full">
                                      <p className="text-[9px] font-black text-slate-400 uppercase mb-0.5">Ngày thực tế xong</p>
                                      <p className="text-xs font-bold text-slate-700">{it.ngay_tt || "---"}</p>
                                    </div>
                                  )}
                                </div>
                              )}
                            </td>

                            <td className="p-4 align-top border-l border-slate-200 bg-indigo-50/20">
                               {!isNG ? (
                                  <span className="text-slate-300">---</span>
                               ) : (
                                  <div className="space-y-2">
                                    <div>
                                      <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Kết quả duyệt</p>
                                      {it.danh_gia_skp ? (
                                        <span className={`inline-block px-2.5 py-1 rounded text-xs font-black border ${it.danh_gia_skp === 'OK' ? 'bg-emerald-100 text-emerald-700 border-emerald-300' : 'bg-rose-100 text-rose-700 border-rose-300'}`}>
                                          {it.danh_gia_skp}
                                        </span>
                                      ) : (
                                        <span className="text-[11px] text-slate-400 italic">Chưa đánh giá</span>
                                      )}
                                    </div>

                                    {it.danh_gia_skp === 'NG' && it.ld_ng && (
                                      <div className="bg-white p-2 rounded border border-rose-200 shadow-sm mt-2">
                                        <p className="text-[9px] font-black text-rose-500 uppercase mb-0.5">Lý do duyệt NG:</p>
                                        <p className="text-[11px] font-bold text-rose-800 leading-snug">{it.ld_ng}</p>
                                      </div>
                                    )}
                                  </div>
                               )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {selectedRecord && isProcessingMode && (
          <div className="absolute bottom-0 left-0 right-0 p-3 md:p-5 bg-white border-t border-slate-200 z-40 shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
            <button 
              onClick={handleSaveFixes} 
              disabled={isSaving} 
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 md:py-4 rounded-xl font-bold text-base md:text-lg shadow-lg active:scale-[0.98] transition-all disabled:bg-slate-400 disabled:shadow-none uppercase tracking-widest flex items-center justify-center gap-2"
            >
              {isSaving ? "Đang đẩy dữ liệu lên server..." : <><Icons.Upload className="w-6 h-6"/> LƯU BÁO CÁO KHẮC PHỤC</>}
            </button>
          </div>
        )}

        {zoomedImage && (
          <div 
            className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out backdrop-blur-sm transition-all"
            onClick={() => setZoomedImage(null)}
          >
            <button 
              className="absolute top-4 right-4 md:top-8 md:right-8 text-white/70 hover:text-white bg-black/50 hover:bg-rose-500 rounded-full p-2 transition-all"
              onClick={() => setZoomedImage(null)}
            >
              <Icons.Close className="w-6 h-6 md:w-8 md:h-8" />
            </button>
            <img 
              src={zoomedImage} 
              alt="Zoomed" 
              className="max-w-full max-h-full object-contain rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border-2 border-white/10"
              onClick={(e) => e.stopPropagation()} 
            />
          </div>
        )}

      </div>
    </div>
  );
};

export default Danhgia16tieuchi;