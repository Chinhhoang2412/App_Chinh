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
// 💡 COMPONENT CHÍNH: ĐÁNH GIÁ 5S HẰNG NGÀY
// ==========================================================
const Danhgia10phuthangngay = ({ onBack }) => {
  const [historyList, setHistoryList] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [zoomedImage, setZoomedImage] = useState(null);
  const [employeeList, setEmployeeList] = useState([]);

  // Lấy thông tin user từ LocalStorage
  const [userDept, setUserDept] = useState(() => {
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
      case 'Đã hoàn thiện': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Chờ nhân viên xử lý': return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'Chờ quản lý đánh giá': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-600 border-slate-200'; 
    }
  };

  useEffect(() => { 
    if(userDept) fetchHistory(); 
    fetchEmployeeList();
  }, [userDept]);

  const fetchEmployeeList = async () => {
    try {
      const res = await fetch("https://ungdung.htmp.vn/api/dsnvall");
      const data = await res.json();
      setEmployeeList(data);
    } catch (e) { console.error("Lỗi lấy danh sách nhân viên"); }
  };

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      // Lọc theo bp_nv của Doctype QL Danh gia 5S hang ngay
      const url = `${API_URL}/api/resource/QL Danh gia 5S hang ngay?filters=[["bp_nv","=","${userDept}"]]&fields=["name","ngay","ma_nv","ten_nv","diem","trang_thai"]&order_by=ngay desc&limit_page_length=30`;
      const res = await fetch(url, { headers: { 'Authorization': `token ${API_TOKEN}` } });
      const result = await res.json();
      if (result.data) setHistoryList(result.data);
    } catch (e) { console.error(e); } finally { setIsLoading(false); }
  };

  const fetchDetail = async (name) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/resource/QL Danh gia 5S hang ngay/${name}`, { headers: { 'Authorization': `token ${API_TOKEN}` } });
      const result = await res.json();
      if (result.data) {
        const updatedTable = (result.data.table_bgcn || []).map(item => ({
            ...item,
            search_nv: item.nv_xl ? `${item.nv_xl} - ${item.ten_nv}` : "" 
        }));
        setSelectedRecord({ ...result.data, table_bgcn: updatedTable });
      }
    } catch (e) { alert("Lỗi tải chi tiết"); } finally { setIsLoading(false); }
  };

  // Logic gộp ô tìm kiếm nhân viên
  const handleEmployeeSearch = (idx, value) => {
    const newData = [...selectedRecord.table_bgcn];
    newData[idx].search_nv = value; 
    const emp = employeeList.find(e => `${e.manv} - ${e.hovaten}` === value || e.manv === value);
    if (emp) {
      newData[idx].nv_xl = emp.manv;
      newData[idx].ten_nv = emp.hovaten;
      newData[idx].search_nv = `${emp.manv} - ${emp.hovaten}`; 
    } else {
      newData[idx].nv_xl = ""; newData[idx].ten_nv = "";
    }
    setSelectedRecord({ ...selectedRecord, table_bgcn: newData });
  };

  const handleInputChange = (idx, field, value) => {
    const newData = [...selectedRecord.table_bgcn];
    newData[idx][field] = value;
    setSelectedRecord({ ...selectedRecord, table_bgcn: newData });
  };

  const handleImageUpload = (idx, file) => {
    const newData = [...selectedRecord.table_bgcn];
    newData[idx].anh_kp_file = file; 
    setSelectedRecord({ ...selectedRecord, table_bgcn: newData });
  };

  const handleSaveFixes = async () => {
    setIsSaving(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const updatedTable = await Promise.all(selectedRecord.table_bgcn.map(async (row) => {
        if (row.diem <= 3 && row.anh_kp_file) {
          const fd = new FormData(); fd.append("image", row.anh_kp_file);
          const up = await fetch(UPLOAD_TEMP_URL, { method: "POST", body: fd });
          const temp = await up.json();
          const cm = await fetch(COMMIT_IMAGE_URL, { 
            method: "POST", headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: temp.fileName }) 
          });
          const resImg = await cm.json();
          row.anh_kp = resImg.imagePath; 
          row.ngay_tt = todayStr; // Gán ngày thực tế
        }
        const cleanedRow = { ...row };
        delete cleanedRow.anh_kp_file; delete cleanedRow.search_nv;
        return cleanedRow;
      }));

      const allNgRows = updatedTable.filter(r => r.diem <= 3);
      const allFixed = allNgRows.every(r => r.anh_kp && r.anh_kp.trim() !== "");
      const newStatus = allFixed ? "Chờ quản lý đánh giá" : "Chờ nhân viên xử lý";

      const res = await fetch(`${API_URL}/api/resource/QL Danh gia 5S hang ngay/${selectedRecord.name}`, {
        method: 'PUT', headers: { 'Authorization': `token ${API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ table_bgcn: updatedTable, trang_thai: newStatus })
      });

      if (res.ok) {
        alert("Lưu thành công!"); fetchHistory(); setSelectedRecord(null);
      } else {
        const err = await res.json(); alert("Lỗi ERP: " + (err._server_messages || "Không thể lưu"));
      }
    } catch (e) { alert("Lỗi kết nối"); } finally { setIsSaving(false); }
  };

  const isProcessingMode = selectedRecord?.trang_thai === "Chờ nhân viên xử lý";

  return (
    <div className="min-h-screen bg-slate-100 flex items-start justify-center font-sans md:p-4 relative">
      <datalist id="employee-list">
        {employeeList.map(emp => <option key={emp.manv} value={`${emp.manv} - ${emp.hovaten}`}>{emp.bophan}</option>)}
      </datalist>

      <div className="w-full max-w-[1600px] bg-white flex flex-col min-h-screen md:min-h-0 md:h-[95vh] md:rounded-xl md:shadow-lg overflow-hidden relative border border-slate-300">
        
        {/* HEADER */}
        <div className="bg-emerald-700 text-white px-4 py-3 md:px-6 md:py-4 flex items-center justify-between sticky top-0 z-30 shadow-md">
          <div className="flex items-center gap-4">
            <button onClick={() => selectedRecord ? setSelectedRecord(null) : onBack()} className="p-2 hover:bg-white/20 rounded-full transition-colors"><Icons.ArrowLeft className="w-5 h-5 md:w-6 md:h-6"/></button>
            <div>
              <h1 className="text-base md:text-xl font-bold tracking-wide uppercase">{selectedRecord ? 'Nghiệm thu 5S hằng ngày' : 'Lịch sử 5S hằng ngày'}</h1>
              <p className="text-[10px] md:text-xs text-emerald-200 mt-0.5">Bộ phận: <span className="font-bold text-yellow-400">{userDept}</span></p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50 p-0 md:p-6 scroll-smooth">
          
          {/* MÀN HÌNH DANH SÁCH */}
          {!selectedRecord ? (
            <>
              {isLoading && <div className="text-center py-20 font-bold text-emerald-600 animate-pulse">Đang tải...</div>}
              <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-100 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold">
                    <tr>
                      <th className="p-4 w-16 text-center">STT</th>
                      <th className="p-4">Ngày</th>
                      <th className="p-4">Nhân viên</th>
                      <th className="p-4">Trạng thái</th>
                      <th className="p-4 text-center">Điểm</th>
                      <th className="p-4 text-right pr-8">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {historyList.map((it, idx) => (
                      <tr key={it.name} onClick={() => fetchDetail(it.name)} className="hover:bg-emerald-50/50 cursor-pointer transition-colors group">
                        <td className="p-4 text-center text-slate-400 font-bold">{idx + 1}</td>
                        <td className="p-4 font-black text-slate-800 text-sm">{it.ngay}</td>
                        <td className="p-4 text-sm font-bold text-slate-700">{it.ten_nv}</td>
                        <td className="p-4"><span className={`text-xs px-3 py-1 rounded border font-bold uppercase ${getBadgeStyle(it.trang_thai)}`}>{it.trang_thai}</span></td>
                        <td className="p-4 text-center"><span className={`font-black text-lg ${parseFloat(it.diem) >= 4.0 ? 'text-emerald-600' : 'text-rose-600'}`}>{parseFloat(it.diem).toFixed(1)}</span></td>
                        <td className="p-4 text-right pr-8"><button className="text-emerald-600 font-bold text-sm bg-emerald-50 px-4 py-1.5 rounded hover:bg-emerald-600 hover:text-white border border-emerald-200">Chi tiết</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (

          /* MÀN HÌNH CHI TIẾT */
            <div className={`animate-fade-in ${isProcessingMode ? 'pb-24' : 'pb-10'}`}>
              <div className="bg-white p-4 md:p-6 rounded-xl border border-slate-200 shadow-sm mb-6 flex justify-between items-center sticky top-0 z-20">
                 <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase mb-1.5">Trạng thái & Nhân viên</p>
                   <div className="flex items-center gap-3">
                     <span className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase border ${getBadgeStyle(selectedRecord.trang_thai)}`}>{selectedRecord.trang_thai}</span>
                     <p className="text-sm font-bold text-slate-700">{selectedRecord.ten_nv} - {selectedRecord.ma_nv}</p>
                   </div>
                 </div>
                 <p className={`text-4xl md:text-5xl font-black ${parseFloat(selectedRecord.diem) >= 4.0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {parseFloat(selectedRecord.diem).toFixed(1)} <span className="text-xl text-slate-300">/ 5.0</span>
                 </p>
              </div>

              <div className="bg-white border border-slate-300 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[900px]">
                    <thead className="bg-slate-100 border-b border-slate-300">
                      <tr>
                        <th className="w-[30%] p-4 text-[11px] font-black text-slate-600 uppercase">Hạng mục / Vị trí</th>
                        <th className="w-[35%] p-4 text-[11px] font-black text-slate-600 uppercase border-l border-slate-300">Hiện trạng (Lỗi)</th>
                        <th className="w-[15%] p-4 text-[11px] font-black text-slate-600 uppercase border-l border-slate-300 text-center">Khắc phục</th>
                        <th className="w-[20%] p-4 text-[11px] font-black text-slate-600 uppercase border-l border-slate-300 bg-slate-50">Đánh giá SKP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {(selectedRecord.table_bgcn || []).map((it, idx) => {
                        const isNG = it.diem <= 3;
                        const nvDisplay = (it.ten_nv && it.nv_xl) ? `${it.ten_nv} - ${it.nv_xl}` : (it.ten_nv || it.nv_xl || "---");
                        return (
                          <tr key={idx} className={`hover:bg-slate-50 transition-colors ${isNG ? 'bg-rose-50/10' : ''}`}>
                            <td className="p-4 align-top">
                              <p className="font-black text-slate-500 text-[10px] uppercase mb-1.5">{it.hang_muc}</p>
                              <p className="font-bold text-slate-800 text-sm leading-snug">{it.vi_tri_kiem_tra} - {it.khoan_muc}</p>
                            </td>

                            <td className="p-4 align-top border-l border-slate-200">
                              <div className="flex gap-4">
                                <div className="w-24 h-24 bg-white rounded-lg border border-slate-200 shadow-sm shrink-0 overflow-hidden relative">
                                  {it.anh_vde ? <SecureImage path={it.anh_vde} apiToken={API_TOKEN} onClick={setZoomedImage} /> : <div className="flex h-full items-center justify-center text-[10px] text-slate-300 bg-slate-50">Không ảnh</div>}
                                </div>
                                <div className="flex-1 space-y-2">
                                  <div className="flex items-center gap-2">
                                    <span className={`inline-flex w-7 h-7 rounded items-center justify-center font-black text-white text-sm ${isNG ? 'bg-rose-600' : 'bg-emerald-600'}`}>{it.diem}</span>
                                    <span className="text-xs font-bold text-slate-600">{it.danh_gia}</span>
                                  </div>
                                  {isNG && (
                                    <>
                                      <div className="bg-rose-50 p-2 rounded border border-rose-100"><p className="text-xs font-bold text-rose-800">{it.ly_do}</p></div>
                                      {isProcessingMode ? (
                                        <div className="bg-white p-2 rounded border border-slate-200 shadow-sm mt-2 space-y-2">
                                          <input type="date" value={it.han_xl || ""} onChange={(e) => handleInputChange(idx, 'han_xl', e.target.value)} className="w-full text-xs font-bold p-1 border border-slate-300 rounded outline-none focus:border-orange-400"/>
                                          <input list="employee-list" value={it.search_nv || ""} onChange={(e) => handleEmployeeSearch(idx, e.target.value)} placeholder="Mã hoặc tên nhân viên..." className="w-full text-xs font-bold p-1 border border-slate-300 rounded outline-none focus:border-emerald-400"/>
                                        </div>
                                      ) : (
                                        <div className="grid grid-cols-2 gap-2 mt-2">
                                          <div className="bg-orange-50 p-2 rounded border border-orange-100"><p className="text-[9px] font-black text-orange-500 uppercase">Hạn xử lý</p><p className="text-[11px] font-bold text-orange-800">{it.han_xl || "---"}</p></div>
                                          <div className="bg-blue-50 p-2 rounded border border-blue-100"><p className="text-[9px] font-black text-blue-500 uppercase">Người xử lý</p><p className="text-[11px] font-bold text-blue-800 truncate">{nvDisplay}</p></div>
                                        </div>
                                      )}
                                    </>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="p-4 align-top border-l border-slate-200">
                              {!isNG ? <span className="text-[11px] font-bold text-emerald-500 italic flex justify-center">Đạt chuẩn</span> : (
                                <div className="flex flex-col items-center gap-2">
                                  <div className="w-20 h-20 bg-slate-50 rounded-lg border border-slate-200 overflow-hidden relative">
                                    {it.anh_kp_file ? <img src={URL.createObjectURL(it.anh_kp_file)} className="w-full h-full object-cover" /> : it.anh_kp ? <SecureImage path={it.anh_kp} apiToken={API_TOKEN} onClick={setZoomedImage} /> : <div className="flex h-full items-center justify-center text-[10px] text-slate-300">Trống</div>}
                                  </div>
                                  {isProcessingMode && (
                                    <label className="w-full bg-emerald-50 text-emerald-600 border border-emerald-200 px-2 py-1 rounded text-[10px] font-black uppercase flex items-center justify-center gap-1 cursor-pointer">
                                      <Icons.Upload className="w-3 h-3"/> {it.anh_kp_file ? "Đã chọn" : "Chọn ảnh"}
                                      <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => handleImageUpload(idx, e.target.files[0])}/>
                                    </label>
                                  )}
                                  {!isProcessingMode && <div className="text-center"><p className="text-[9px] font-black text-slate-400 uppercase">Xong ngày</p><p className="text-xs font-bold text-slate-700">{it.ngay_tt || "---"}</p></div>}
                                </div>
                              )}
                            </td>

                            <td className="p-4 align-top border-l border-slate-200 bg-slate-50/30">
                               {isNG && (
                                 <div className="space-y-2">
                                   <p className="text-[9px] font-black text-slate-400 uppercase">Kết quả duyệt</p>
                                   {it.danh_gia_skp ? <span className={`inline-block px-2.5 py-1 rounded text-[10px] font-black border ${it.danh_gia_skp === 'OK' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{it.danh_gia_skp}</span> : <span className="text-[11px] text-slate-400 italic">Chưa đánh giá</span>}
                                   {it.ld_ng && <div className="bg-white p-2 rounded border border-rose-200 shadow-sm mt-1"><p className="text-[10px] font-bold text-rose-800">{it.ld_ng}</p></div>}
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
          <div className="absolute bottom-0 left-0 right-0 p-3 md:p-5 bg-white border-t border-slate-200 z-40 shadow-lg">
            <button onClick={handleSaveFixes} disabled={isSaving} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 md:py-4 rounded-xl font-bold text-base md:text-lg uppercase tracking-widest flex items-center justify-center gap-2 transition-all">
              {isSaving ? "Đang xử lý..." : <><Icons.CheckCircle className="w-6 h-6"/> LƯU BÁO CÁO KHẮC PHỤC</>}
            </button>
          </div>
        )}

        {zoomedImage && (
          <div className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out" onClick={() => setZoomedImage(null)}>
            <button className="absolute top-4 right-4 text-white bg-black/50 rounded-full p-2"><Icons.Close className="w-6 h-6" /></button>
            <img src={zoomedImage} className="max-w-full max-h-full object-contain rounded-xl" onClick={(e) => e.stopPropagation()} />
          </div>
        )}

      </div>
    </div>
  );
};

export default Danhgia10phuthangngay;