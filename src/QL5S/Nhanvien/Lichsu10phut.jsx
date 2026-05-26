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

  if (isError) return <div className="w-full h-full flex items-center justify-center text-[10px] text-red-400 bg-red-50">Lỗi ảnh</div>;
  if (!imgSrc) return <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400 animate-pulse bg-slate-50">Đang tải...</div>;
  
  return (
    <img 
      src={imgSrc} 
      alt="Vi phạm" 
      className="w-full h-full object-cover cursor-zoom-in hover:opacity-80 transition-opacity" 
      onClick={() => onClick && onClick(imgSrc)} 
    />
  );
};

// ==========================================================
// 💡 COMPONENT CHÍNH
// ==========================================================
// Thêm 2 props: onGoTo16TieuChi, onGoTo10Phut
const Lichsu10phut = ({ onBack, employeeCode, onGoTo16TieuChi, onGoTo10Phut }) => {
  const [historyList, setHistoryList] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [zoomedImage, setZoomedImage] = useState(null);

  const API_URL = "https://apps.htmp.vn:444"; 
  const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";

  const Icons = {
    ArrowLeft: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>,
    AlertCircle: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>,
    Eye: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>,
    CheckCircle: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
    Close: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    ClipboardCheck: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="m9 14 2 2 4-4"/></svg>
  };

  // 🟢 ĐÃ CẬP NHẬT MÀU SẮC TRẠNG THÁI
  const getBadgeStyle = (status) => {
    switch (status) {
      case 'Chờ leader tiếp nhận': 
        return 'bg-slate-100 text-slate-600 border-slate-300'; // Đổi thành màu Xám
      case 'Chờ nhân viên đánh giá': 
        return 'bg-rose-100 text-rose-700 border-rose-200'; // Đổi thành màu Đỏ
      case 'Leader đã tiếp nhận':
        return 'bg-amber-100 text-amber-700 border-amber-200'; // Giữ màu Cam
      case 'Đã đánh giá':
      case 'Đã xử lý': 
        return 'bg-emerald-100 text-emerald-700 border-emerald-200'; // Màu Xanh
      default: 
        return 'bg-slate-100 text-slate-600 border-slate-200'; 
    }
  };

  useEffect(() => { fetchHistory(); }, [employeeCode]);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const url = `${API_URL}/api/resource/CS 5s 10 phut dau ngay?filters=[["ma_nv","=","${employeeCode}"]]&fields=["name","date_kt","so_vd","trang_thai"]&order_by=date_kt desc&limit_page_length=30`;
      const res = await fetch(url, { headers: { 'Authorization': `token ${API_TOKEN}` } });
      const result = await res.json();
      if (result.data) {
        setHistoryList(result.data.filter(i => i.so_vd > 0));
      }
    } catch (e) { console.error(e); } finally { setIsLoading(false); }
  };

  const fetchDetail = async (name) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/resource/CS 5s 10 phut dau ngay/${name}`, { headers: { 'Authorization': `token ${API_TOKEN}` } });
      const result = await res.json();
      if (result.data) {
        const updatedBang10Phut = (result.data.bang_10_phut || []).map(item => ({
          ...item,
          locked_phan_hoi: item.phan_hoi 
        }));
        setSelectedRecord({ ...result.data, bang_10_phut: updatedBang10Phut });
      }
    } catch (e) { alert("Lỗi tải chi tiết"); } finally { setIsLoading(false); }
  };

  const handleFeedbackSubmit = async () => {
    if (!selectedRecord) return;

    const missingReason = selectedRecord.bang_10_phut.some(it => 
      it.tinh_trang === 'NG' && 
      it.phan_hoi === 'NG' && 
      (!it.locked_phan_hoi) && 
      (!it.ly_do || it.ly_do.trim() === '')
    );

    if (missingReason) {
      alert("Vui lòng nhập lý do cho các mục đánh giá KHÔNG ĐẠT (NG) để tạo yêu cầu xử lý lại!");
      return;
    }

    let updatedBang10Phut = [...selectedRecord.bang_10_phut];
    const newlyGeneratedRows = [];

    updatedBang10Phut.forEach(it => {
      if (it.tinh_trang === 'NG' && it.phan_hoi === 'NG' && !it.locked_phan_hoi) {
        newlyGeneratedRows.push({
          hang_muc: it.hang_muc,
          cach_thuc: it.cach_thuc || "",
          tinh_trang: "NG",      
          van_de: it.ly_do,      
          anh: it.anh,            
          nguyen_nhan: "",        
          giai_phap: "",          
          ma_ld: "",              
          bien_phap: "",          
          phan_hoi: "",           
          ly_do: "",
          anh_sau_kp: "" 
        });
      }
    });

    if (newlyGeneratedRows.length > 0) {
      updatedBang10Phut = [...updatedBang10Phut, ...newlyGeneratedRows];
    }

    const allNgRows = updatedBang10Phut.filter(it => it.tinh_trang === 'NG');
    const hasUnfixedIssue = allNgRows.some(it => !it.anh_sau_kp);
    const hasUnevaluatedIssue = allNgRows.some(it => !it.phan_hoi || it.phan_hoi === "");

    let newStatus = "";
    if (hasUnfixedIssue) {
      newStatus = "Chờ leader tiếp nhận";
    } else if (hasUnevaluatedIssue) {
      newStatus = "Chờ nhân viên đánh giá";
    } else {
      newStatus = "Đã xử lý";
    }

    const newTotalIssues = allNgRows.length;

    setIsSaving(true);
    try {
      const payload = { 
        bang_10_phut: updatedBang10Phut, 
        trang_thai: newStatus,
        so_vd: newTotalIssues 
      };

      const res = await fetch(`${API_URL}/api/resource/CS 5s 10 phut dau ngay/${selectedRecord.name}`, {
        method: 'PUT', 
        headers: { 'Authorization': `token ${API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const result = await res.json();

      if (res.ok) { 
        await fetchHistory();
        setSelectedRecord(null);
      } else {
        alert(`Lỗi lưu dữ liệu: ${result.message || res.statusText}`);
      }
    } catch (e) { 
      alert(e.message); 
    } finally { 
      setIsSaving(false); 
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-start justify-center font-sans md:p-4 relative">
      <div className="w-full max-w-[1600px] bg-white flex flex-col min-h-screen md:min-h-0 md:h-[95vh] md:rounded-xl md:shadow-lg overflow-hidden relative border border-slate-300">
        
        {/* HEADER */}
        <div className="bg-blue-700 text-white px-4 py-3 md:px-6 md:py-4 flex items-center justify-between sticky top-0 z-30 shadow-md shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => selectedRecord ? setSelectedRecord(null) : onBack()} 
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <Icons.ArrowLeft className="w-5 h-5 md:w-6 md:h-6"/>
            </button>
            <div>
              <h1 className="text-base md:text-xl font-bold tracking-wide uppercase">
                {selectedRecord ? 'Nghiệm thu vi phạm 5S' : 'Lịch sử vi phạm 5S'}
              </h1>
              <p className="text-[10px] md:text-xs text-blue-200 mt-0.5">Mã NV: {employeeCode}</p>
            </div>
          </div>
          {selectedRecord && (
             <div className="hidden md:block bg-blue-800/50 px-4 py-1.5 rounded-lg border border-blue-600">
                <span className="text-sm font-bold text-blue-100">Ngày: {selectedRecord.date_kt}</span>
             </div>
          )}
        </div>

        {/* BODY CONTENT */}
        <div className="flex-1 overflow-y-auto bg-slate-50 relative p-0 md:p-6 scroll-smooth">
          
          {/* MÀN HÌNH DANH SÁCH (LIST) */}
          {!selectedRecord ? (
            <>
              {/* 🟢 KHU VỰC THÊM 2 NÚT ĐIỀU HƯỚNG TẠI ĐÂY */}
              <div className="p-4 md:px-0 md:pt-0 md:pb-6 flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={onGoTo16TieuChi}
                  className="flex-1 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white py-3.5 md:py-4 rounded-xl font-black text-xs md:text-sm uppercase tracking-wider shadow-md hover:shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Icons.ClipboardCheck className="w-5 h-5" />
                  Đánh giá 16 tiêu chí
                </button>
                <button 
                  onClick={onGoTo10Phut}
                  className="flex-1 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white py-3.5 md:py-4 rounded-xl font-black text-xs md:text-sm uppercase tracking-wider shadow-md hover:shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Icons.ClipboardCheck className="w-5 h-5" />
                  Đánh giá 10' hằng ngày
                </button>
              </div>

              {isLoading && <div className="text-center py-20 font-bold text-blue-600 animate-pulse">Đang tải dữ liệu...</div>}
              {!isLoading && historyList.length === 0 && <div className="text-center text-slate-400 mt-20">Không có dữ liệu vi phạm.</div>}

              {/* 📱 MOBILE VIEW: DẠNG CARD */}
              <div className="block md:hidden p-4 pt-0 space-y-4">
                {historyList.map((it, idx) => (
                  <div key={idx} onClick={() => fetchDetail(it.name)} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center active:bg-slate-50">
                    <div>
                      <p className="font-bold text-slate-800 text-lg mb-1">{it.date_kt}</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded border font-bold uppercase ${getBadgeStyle(it.trang_thai)}`}>{it.trang_thai}</span>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="bg-rose-50 text-rose-600 px-3 py-1 rounded-lg text-sm font-bold border border-rose-100">{it.so_vd} VĐ</span>
                      <Icons.Eye className="w-5 h-5 text-blue-500"/>
                    </div>
                  </div>
                ))}
              </div>

              {/* 💻 DESKTOP VIEW: DẠNG BẢNG (TABLE FULL) */}
              <div className="hidden md:block bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 uppercase text-[11px] font-bold tracking-wider">
                      <th className="p-4 w-16 text-center">STT</th>
                      <th className="p-4">Ngày kiểm tra</th>
                      <th className="p-4 text-center">Số lượng lỗi</th>
                      <th className="p-4">Trạng thái xử lý</th>
                      <th className="p-4 text-right pr-8">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {historyList.map((it, idx) => (
                      <tr key={it.name} onClick={() => fetchDetail(it.name)} className="hover:bg-blue-50/50 cursor-pointer transition-colors group">
                        <td className="p-4 text-center text-slate-400 font-bold">{idx + 1}</td>
                        <td className="p-4 font-black text-slate-800 text-sm">{it.date_kt}</td>
                        <td className="p-4 text-center">
                          <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-600 px-3 py-1 rounded-full text-xs font-bold border border-rose-100"><Icons.AlertCircle className="w-3.5 h-3.5"/> {it.so_vd} Vấn đề</span>
                        </td>
                        <td className="p-4">
                          <span className={`text-xs px-3 py-1 rounded border font-bold uppercase tracking-wide ${getBadgeStyle(it.trang_thai)}`}>{it.trang_thai}</span>
                        </td>
                        <td className="p-4 text-right pr-8">
                           <button className="text-blue-600 font-bold text-sm bg-blue-50 px-4 py-1.5 rounded hover:bg-blue-600 hover:text-white transition-colors border border-blue-200 group-hover:border-blue-600">Xem chi tiết</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (

            /* MÀN HÌNH CHI TIẾT (DETAIL) */
            <>
              {/* 📱 MOBILE VIEW DETAIL: DẠNG CARD */}
              <div className="block lg:hidden p-4 space-y-4 pb-24">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
                  <span className="font-bold text-slate-500 uppercase text-xs">Ngày: {selectedRecord.date_kt}</span>
                  <span className="text-rose-600 font-bold text-sm bg-rose-50 px-2 py-1 rounded">{selectedRecord.so_vd} Vấn đề</span>
                </div>
                {(selectedRecord.bang_10_phut || []).filter(i => i.tinh_trang === 'NG').map((it, idx) => {
                  
                  const isWaitingForLeader = !it.anh_sau_kp; 
                  const isAlreadyEvaluated = it.locked_phan_hoi === 'OK' || it.locked_phan_hoi === 'NG'; 
                  const isLocked = isWaitingForLeader || isAlreadyEvaluated;
                  
                  return (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-4">
                      <div className="flex justify-between font-bold text-sm border-b pb-2">
                        <span>{idx + 1}. {it.hang_muc}</span>
                        <span className="text-rose-500">NG</span>
                      </div>
                      <div className="flex gap-3">
                        <div className="w-24 h-24 bg-slate-100 rounded border shrink-0 relative overflow-hidden">
                          {it.anh ? <SecureImage path={it.anh} apiToken={API_TOKEN} onClick={setZoomedImage} /> : <div className="flex h-full items-center justify-center text-[10px] text-slate-400">Trống</div>}
                        </div>
                        <div className="flex-1">
                           <p className="text-xs text-slate-500 font-bold uppercase mb-1">Vấn đề</p>
                           <p className="text-sm bg-rose-50 p-2 rounded border border-rose-100 text-rose-700">{it.van_de}</p>
                        </div>
                      </div>
                      
                      <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 text-sm space-y-1.5">
                        <p className="text-slate-700"><span className="font-bold text-blue-800">BP Xử lý:</span> {it.bo_phan_xl || '...'}</p>
                        <p className="text-slate-700 leading-relaxed"><span className="font-bold text-blue-800">Phương án xử lý:</span> {it.bien_phap || <span className="text-slate-400 italic">Chưa cập nhật...</span>}</p>
                      </div>

                      <div className="flex gap-2 items-center">
                         <span className="text-xs font-bold text-slate-500 uppercase">Ảnh KP:</span>
                         <div className="w-12 h-12 bg-emerald-50 rounded border border-emerald-200 overflow-hidden">
                            {it.anh_sau_kp && <SecureImage path={it.anh_sau_kp} apiToken={API_TOKEN} onClick={setZoomedImage} />}
                         </div>
                      </div>
                      <div className="border-t pt-3 space-y-3">
                        
                        {isWaitingForLeader && <p className="text-[11px] text-amber-700 bg-amber-100 p-2 rounded">⏳ Chưa có ảnh khắc phục. Vui lòng chờ cập nhật.</p>}

                        <div className="flex gap-2">
                            <button disabled={isLocked} onClick={() => { if(isLocked) return; const n=[...selectedRecord.bang_10_phut]; n[selectedRecord.bang_10_phut.indexOf(it)].phan_hoi='OK'; n[selectedRecord.bang_10_phut.indexOf(it)].ly_do=''; setSelectedRecord({...selectedRecord, bang_10_phut: n}); }} className={`flex-1 py-2 rounded font-bold border text-sm ${it.phan_hoi==='OK'?'bg-emerald-600 text-white':'bg-white text-slate-600'}`}>OK (ĐẠT)</button>
                            <button disabled={isLocked} onClick={() => { if(isLocked) return; const n=[...selectedRecord.bang_10_phut]; n[selectedRecord.bang_10_phut.indexOf(it)].phan_hoi='NG'; setSelectedRecord({...selectedRecord, bang_10_phut: n}); }} className={`flex-1 py-2 rounded font-bold border text-sm ${it.phan_hoi==='NG'?'bg-rose-500 text-white':'bg-white text-slate-600'}`}>NG (CHƯA ĐẠT)</button>
                        </div>
                        {it.phan_hoi === 'NG' && (
                          <textarea disabled={isAlreadyEvaluated} className="w-full border p-2 rounded bg-rose-50 text-sm" placeholder="Nhập lý do không đạt..." value={it.ly_do||''} onChange={(e)=>{if(isAlreadyEvaluated) return; const n=[...selectedRecord.bang_10_phut]; n[selectedRecord.bang_10_phut.indexOf(it)].ly_do=e.target.value; setSelectedRecord({...selectedRecord, bang_10_phut: n});}} rows={2}/>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* 💻 DESKTOP VIEW DETAIL: DẠNG BẢNG */}
              <div className="hidden lg:block pb-24">
                <div className="bg-white border border-slate-300 rounded-xl shadow-sm overflow-hidden">
                  <table className="w-full text-left border-collapse table-fixed">
                    <thead className="bg-slate-100 border-b border-slate-300">
                      <tr>
                        <th className="w-[20%] p-4 text-xs font-bold text-slate-600 uppercase">1. Hạng mục vi phạm</th>
                        <th className="w-[25%] p-4 text-xs font-bold text-slate-600 uppercase border-l border-slate-300">2. Hiện trạng (Lỗi)</th>
                        <th className="w-[25%] p-4 text-xs font-bold text-slate-600 uppercase border-l border-slate-300">3. Thông tin khắc phục</th>
                        <th className="w-[30%] p-4 text-xs font-bold text-slate-600 uppercase border-l border-slate-300">4. Nghiệm thu Đánh giá</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {(selectedRecord.bang_10_phut || []).filter(i => i.tinh_trang === 'NG').map((it, idx) => {
                        
                        const isWaitingForLeader = !it.anh_sau_kp; 
                        const isAlreadyEvaluated = it.locked_phan_hoi === 'OK' || it.locked_phan_hoi === 'NG'; 
                        const isLocked = isWaitingForLeader || isAlreadyEvaluated;
                        
                        return (
                          <tr key={idx} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4 align-top">
                              <p className="font-bold text-slate-800 text-sm leading-relaxed">{idx + 1}. {it.hang_muc}</p>
                              <span className="inline-block mt-2 bg-rose-100 text-rose-700 px-2 py-0.5 rounded text-[10px] font-black border border-rose-200">TRẠNG THÁI: NG</span>
                            </td>

                            <td className="p-4 align-top border-l border-slate-200">
                              <div className="flex flex-col gap-3">
                                <div className="w-32 h-32 bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden mx-auto cursor-pointer">
                                   {it.anh ? <SecureImage path={it.anh} apiToken={API_TOKEN} onClick={setZoomedImage} /> : <div className="flex h-full items-center justify-center text-[10px] text-slate-300">No Image</div>}
                                </div>
                                <div className="bg-rose-50 p-2.5 rounded border border-rose-100 text-sm text-slate-700">
                                   <span className="font-bold text-rose-600 mr-1">Vấn đề:</span>{it.van_de}
                                </div>
                              </div>
                            </td>

                            <td className="p-4 align-top border-l border-slate-200">
                              <div className="flex flex-col gap-3">
                                <div className="w-32 h-32 bg-emerald-50/30 rounded-lg border border-emerald-100 shadow-sm overflow-hidden mx-auto relative cursor-pointer">
                                   {it.anh_sau_kp ? <SecureImage path={it.anh_sau_kp} apiToken={API_TOKEN} onClick={setZoomedImage} /> : <div className="flex flex-col h-full items-center justify-center text-xs text-emerald-400 gap-1"><Icons.AlertCircle className="w-5 h-5"/>Chưa có ảnh KP</div>}
                                </div>
                                
                                <div className="bg-blue-50 p-3 rounded border border-blue-100 text-sm space-y-1.5">
                                   <p className="text-slate-700 text-xs"><span className="font-bold text-blue-800">BP Xử lý:</span> {it.bo_phan_xl || '...'}</p>
                                   <p className="text-slate-700 text-xs leading-relaxed"><span className="font-bold text-blue-800">Phương án xử lý:</span> {it.bien_phap || <span className="text-slate-400 italic">Chưa cập nhật...</span>}</p>
                                </div>
                              </div>
                            </td>

                            <td className="p-4 align-top border-l border-slate-200 bg-slate-50/50">
                               <div className="flex flex-col h-full gap-3">
                                  <div className="flex gap-2">
                                      <button 
                                        disabled={isLocked}
                                        onClick={() => {
                                            if (isLocked) return;
                                            const n = [...selectedRecord.bang_10_phut]; 
                                            const foundIdx = selectedRecord.bang_10_phut.indexOf(it);
                                            n[foundIdx].phan_hoi = 'OK'; 
                                            n[foundIdx].ly_do = ''; 
                                            setSelectedRecord({...selectedRecord, bang_10_phut: n});
                                        }} 
                                        className={`flex-1 py-2.5 rounded border-2 font-bold text-sm transition-all flex items-center justify-center gap-1 ${it.phan_hoi === 'OK' ? 'bg-emerald-600 border-emerald-600 text-white shadow-md' : isLocked ? 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed' : 'bg-white border-slate-300 text-slate-600 hover:border-emerald-500 hover:text-emerald-600'}`}
                                      >
                                        <Icons.CheckCircle className="w-4 h-4"/> ĐẠT
                                      </button>
                                      
                                      <button 
                                        disabled={isLocked}
                                        onClick={() => {
                                            if (isLocked) return;
                                            const n = [...selectedRecord.bang_10_phut];
                                            const foundIdx = selectedRecord.bang_10_phut.indexOf(it);
                                            n[foundIdx].phan_hoi = 'NG'; 
                                            setSelectedRecord({...selectedRecord, bang_10_phut: n});
                                        }} 
                                        className={`flex-1 py-2.5 rounded border-2 font-bold text-sm transition-all flex items-center justify-center gap-1 ${it.phan_hoi === 'NG' ? 'bg-rose-500 border-rose-500 text-white shadow-md' : isLocked ? 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed' : 'bg-white border-slate-300 text-slate-600 hover:border-rose-500 hover:text-rose-600'}`}
                                      >
                                        <Icons.AlertCircle className="w-4 h-4"/> CHƯA ĐẠT
                                      </button>
                                  </div>

                                  {isWaitingForLeader && <p className="text-[11px] text-amber-700 bg-amber-100 p-2 rounded">⏳ Chưa có ảnh khắc phục. Đợi bộ phận xử lý cập nhật ảnh.</p>}
                                  {isAlreadyEvaluated && <p className="text-[11px] text-emerald-700 bg-emerald-100 p-2 rounded flex items-center gap-1"><Icons.CheckCircle className="w-3 h-3"/> Đã lưu đánh giá.</p>}

                                  {it.phan_hoi === 'NG' && (
                                    <textarea 
                                      disabled={isAlreadyEvaluated}
                                      className={`w-full p-2.5 rounded border text-sm outline-none resize-none transition-all ${isAlreadyEvaluated ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-rose-50 border-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-200'}`}
                                      placeholder="Nhập lý do không đạt (Sẽ tự động tạo yêu cầu NG mới)..."
                                      value={it.ly_do || ''}
                                      onChange={(e) => {
                                        if (isAlreadyEvaluated) return;
                                        const n = [...selectedRecord.bang_10_phut];
                                        n[selectedRecord.bang_10_phut.indexOf(it)].ly_do = e.target.value; 
                                        setSelectedRecord({...selectedRecord, bang_10_phut: n});
                                      }}
                                      rows={3}
                                    />
                                  )}
                               </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>

        {/* NÚT LƯU FIXED ĐÁY */}
        {selectedRecord && (
          <div className="absolute bottom-0 left-0 right-0 p-3 md:p-5 bg-white border-t border-slate-200 z-40 shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
            <button 
              onClick={handleFeedbackSubmit} 
              disabled={isSaving} 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 md:py-4 rounded-xl font-bold text-base md:text-lg shadow-lg active:scale-[0.98] transition-all disabled:bg-slate-400 disabled:shadow-none"
            >
              {isSaving ? "Đang đẩy dữ liệu lên server..." : "Lưu Đánh Giá Nghiệm Thu"}
            </button>
          </div>
        )}

        {/* 🟢 MODAL XEM ẢNH PHÓNG TO (LIGHTBOX) */}
        {zoomedImage && (
          <div 
            className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out backdrop-blur-sm transition-all"
            onClick={() => setZoomedImage(null)}
          >
            <button 
              className="absolute top-4 right-4 md:top-8 md:right-8 text-white/70 hover:text-white bg-black/50 hover:bg-red-500 rounded-full p-2 transition-all"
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

export default Lichsu10phut;