import React, { useState, useEffect } from 'react';

// ==========================================================
// 💡 COMPONENT TẢI ẢNH BẢO MẬT (CỔNG 445)
// ==========================================================
const SecureImage = ({ path, apiToken }) => {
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
  if (!imgSrc) return <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400 animate-pulse bg-gray-50">Đang tải...</div>;
  
  return <img src={imgSrc} alt="Vi phạm" className="w-full h-full object-cover" />;
};

// ==========================================================
// 💡 COMPONENT CHÍNH
// ==========================================================
const Lichsu10phut = ({ onBack, employeeCode }) => {
  const [historyList, setHistoryList] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const API_URL = "https://apps.htmp.vn:444"; 
  const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";

  const Icons = {
    ArrowLeft: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>,
    Calendar: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><path d="M3 10h18" /></svg>,
    AlertCircle: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>,
    Eye: (p) => <svg {...p} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Chờ leader tiếp nhận':
        return 'bg-red-100 text-red-600'; 
      case 'Leader đã tiếp nhận':
        return 'bg-orange-100 text-orange-600'; 
      case 'Đã đánh giá':
        return 'bg-green-100 text-green-600'; 
      default:
        return 'bg-gray-100 text-gray-500'; 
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
        // 🟢 BỔ SUNG LOGIC: Lưu lại trạng thái "phan_hoi" gốc từ Database để làm cơ sở khóa (Lock)
        const updatedBang10Phut = (result.data.bang_10_phut || []).map(item => ({
          ...item,
          locked_phan_hoi: item.phan_hoi // Biến này dùng để check xem đã từng đánh giá hay chưa
        }));

        setSelectedRecord({ ...result.data, bang_10_phut: updatedBang10Phut });
      }
    } catch (e) { alert("Lỗi tải chi tiết"); } finally { setIsLoading(false); }
  };

  const handleFeedbackSubmit = async () => {
    if (!selectedRecord) return;

    // Chỉ kiểm tra những dòng chưa bị khóa và bạn vừa mới chọn NG
    const missingReason = selectedRecord.bang_10_phut.some(it => 
      it.tinh_trang === 'NG' && 
      it.phan_hoi === 'NG' && 
      (!it.locked_phan_hoi) && // Đảm bảo bỏ qua các dòng đã khóa từ trước
      (!it.ly_do || it.ly_do.trim() === '')
    );

    if (missingReason) {
      alert("Vui lòng nhập lý do cho các mục đánh giá NG để tạo yêu cầu xử lý mới!");
      return;
    }

    let updatedBang10Phut = [...selectedRecord.bang_10_phut];
    let isAnyNG = false;
    const newlyGeneratedRows = [];

    updatedBang10Phut.forEach(it => {
      // Nếu dòng này vừa được đánh NG (Và trước đó chưa từng bị khóa)
      if (it.tinh_trang === 'NG' && it.phan_hoi === 'NG' && !it.locked_phan_hoi) {
        isAnyNG = true;
        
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
          ly_do: ""               
        });
      }
      
      // Nếu dòng này trước đó từng đánh NG rồi thì hệ thống vẫn phải biết là báo cáo này còn lỗi NG
      if (it.tinh_trang === 'NG' && it.phan_hoi === 'NG') {
        isAnyNG = true;
      }
    });

    if (newlyGeneratedRows.length > 0) {
      updatedBang10Phut = [...updatedBang10Phut, ...newlyGeneratedRows];
    }

    const newStatus = isAnyNG ? "Chờ leader tiếp nhận" : "Đã đánh giá";
    const newTotalIssues = updatedBang10Phut.filter(it => it.tinh_trang === 'NG').length;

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
        alert("Cập nhật thành công!"); 
        
        const finalSoVd = result.data?.so_vd !== undefined ? result.data.so_vd : newTotalIssues;

        setHistoryList(prev => prev.map(item => 
          item.name === selectedRecord.name 
            ? { ...item, trang_thai: newStatus, so_vd: finalSoVd } 
            : item
        ));
        onBack(); 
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
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <div className="bg-blue-600 text-white p-4 shadow-lg sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <button onClick={() => selectedRecord ? setSelectedRecord(null) : onBack()} className="p-2 bg-white/20 rounded-full active:scale-90"><Icons.ArrowLeft className="w-5 h-5"/></button>
          <h1 className="text-lg font-bold">{selectedRecord ? 'Chi tiết vi phạm' : `Lịch sử NV ${employeeCode}`}</h1>
        </div>
      </div>

      {selectedRecord ? (
        <div className="flex-1 flex flex-col p-4 space-y-4 pb-24 overflow-y-auto">
          <div className="bg-white p-4 rounded-xl shadow-sm border">
            <p className="text-xs text-gray-400 uppercase font-bold">Ngày: {selectedRecord.date_kt}</p>
            <p className="text-sm font-bold text-red-600">Số vấn đề: {selectedRecord.so_vd}</p>
          </div>

          {(selectedRecord.bang_10_phut || []).filter(i => i.tinh_trang === 'NG').map((it, idx) => {
            // 🟢 TÍNH TOÁN CÁC ĐIỀU KIỆN KHÓA
            const isWaitingForLeader = !it.ma_ld || it.ma_ld.trim() === ''; // Chưa có leader
            const isAlreadyEvaluated = it.locked_phan_hoi === 'OK' || it.locked_phan_hoi === 'NG'; // Đã từng lưu vào DB

            // Có bị khóa hay không?
            const isLocked = isWaitingForLeader || isAlreadyEvaluated;

            return (
              <div key={idx} className="bg-white p-4 rounded-xl border border-red-100 shadow-sm space-y-3">
                <div className="flex justify-between font-bold text-sm">
                  <span className="flex-1 mr-2">{idx + 1}. {it.hang_muc}</span>
                  <span className="text-red-500 shrink-0">NG</span>
                </div>
                <div className="flex gap-3">
                  <div className="w-20 h-20 bg-gray-100 rounded border overflow-hidden shrink-0">
                    {it.anh ? (
                      <SecureImage path={it.anh} apiToken={API_TOKEN} />
                    ) : (
                      <div className="h-full flex items-center justify-center text-[10px] text-gray-300">No Image</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-red-500 font-bold mb-1">Vấn đề:</p>
                    <p className="text-sm bg-red-50 p-2 rounded border border-red-100 italic">{it.van_de}</p>
                  </div>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 space-y-1">
                  <p className="text-[10px] font-bold text-blue-600 uppercase">Leader: {it.ma_ld || '...'}</p>
                  <p className="text-xs"><strong>Biện pháp:</strong> {it.bien_phap || 'Chờ cập nhật...'}</p>
                </div>
                
                <div className="space-y-2">
                  <p className="text-xs font-bold text-gray-500">Phản hồi của bạn:</p>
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
                        className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all ${
                          it.phan_hoi === 'OK' 
                            ? 'bg-green-600 text-white shadow'
                            : isLocked ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-500 active:bg-gray-100'
                        }`}
                      >
                        OK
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
                        className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all ${
                          it.phan_hoi === 'NG' 
                            ? 'bg-red-500 text-white shadow'
                            : isLocked ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-500 active:bg-gray-100'
                        }`}
                      >
                        NG
                      </button>
                  </div>

                  {/* 🟢 CÁC THÔNG BÁO NHẮC NHỞ */}
                  {isWaitingForLeader && (
                    <p className="text-[10px] text-orange-500 italic mt-1">* Cần Leader tiếp nhận và xử lý trước khi đánh giá</p>
                  )}
                  {isAlreadyEvaluated && (
                    <p className="text-[10px] text-green-600 italic mt-1">* Bạn đã gửi đánh giá cho mục này, không thể thay đổi</p>
                  )}

                  {/* Ô nhập lý do xuất hiện khi chọn NG */}
                  {it.phan_hoi === 'NG' && (
                      <div className="mt-2 animate-fade-in">
                        <textarea 
                          disabled={isAlreadyEvaluated}
                          className={`w-full border p-3 rounded-lg text-sm outline-none transition-colors ${
                            isAlreadyEvaluated 
                              ? 'bg-gray-100 border-gray-200 text-gray-500 cursor-not-allowed' 
                              : 'border-red-200 bg-red-50 focus:border-red-400'
                          }`}
                          placeholder="Vui lòng nhập lý do vì sao không chấp nhận. Lý do này sẽ được chuyển thành Vấn đề mới cho Leader..."
                          value={it.ly_do || ''}
                          onChange={(e) => {
                            if (isAlreadyEvaluated) return;
                            const n = [...selectedRecord.bang_10_phut];
                            const foundIdx = selectedRecord.bang_10_phut.indexOf(it);
                            n[foundIdx].ly_do = e.target.value; 
                            setSelectedRecord({...selectedRecord, bang_10_phut: n});
                          }}
                          rows={2}
                        />
                      </div>
                  )}
                </div>
              </div>
            );
          })}
          
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t">
            <button onClick={handleFeedbackSubmit} disabled={isSaving} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold shadow-lg">
              {isSaving ? "Đang lưu..." : "Gửi đánh giá sau xử lý"}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 p-4 space-y-3 overflow-y-auto">
          {isLoading && <div className="text-center py-10 font-bold text-blue-500">Đang tìm dữ liệu...</div>}
          {!isLoading && historyList.length === 0 && <div className="text-center text-gray-400 mt-20">Không có vi phạm nào cần xử lý.</div>}
          {historyList.map((it, idx) => (
            <div key={idx} onClick={() => fetchDetail(it.name)} className="bg-white p-4 rounded-xl border shadow-sm flex justify-between items-center active:bg-gray-50 cursor-pointer">
              <div>
                <p className="font-bold text-gray-800 mb-1">{it.date_kt}</p>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${getStatusColor(it.trang_thai)}`}>
                  {it.trang_thai}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="bg-red-50 text-red-600 px-3 py-1 rounded-lg text-sm font-bold flex items-center gap-1">
                  <Icons.AlertCircle className="w-4 h-4"/>{it.so_vd} VĐ
                </div>
                <Icons.Eye className="w-4 h-4 text-gray-300"/>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Lichsu10phut;