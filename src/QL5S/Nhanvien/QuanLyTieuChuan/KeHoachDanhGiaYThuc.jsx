import React, { useState, useEffect } from 'react';

// ==========================================================
// 💡 COMPONENT HIỂN THỊ ẢNH (MỤC 7)
// ==========================================================
const SecureImage = ({ path, apiToken }) => {
  const [imgSrc, setImgSrc] = useState(null);
  useEffect(() => {
    if (!path) return;
    const fetchImg = async () => {
      try {
        const fileBaseUrl = "https://apps.htmp.vn:445";
        let fullUrl = path.startsWith('http') ? path : `${fileBaseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
        const res = await fetch(fullUrl, { headers: { 'Authorization': `token ${apiToken}` } });
        if (res.ok) {
          const blob = await res.blob();
          setImgSrc(URL.createObjectURL(blob));
        }
      } catch (e) { console.error("Lỗi tải ảnh", e); }
    };
    fetchImg();
    return () => { if (imgSrc) URL.revokeObjectURL(imgSrc); };
  }, [path, apiToken]);
  if (!path) return <div className="text-[10px] text-gray-400 italic bg-gray-50 p-4 rounded-xl border border-dashed text-center">Không có ảnh bằng chứng</div>;
  return imgSrc ? <img src={imgSrc} className="w-full h-48 object-cover rounded-2xl border shadow-sm" alt="Ảnh vi phạm" /> : <div className="animate-pulse bg-indigo-50 h-48 rounded-2xl"></div>;
};

// ==========================================================
// 💡 COMPONENT CHÍNH
// ==========================================================
const KeHoachDanhGiaYThuc = ({ employeeCode, onBack }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [data, setData] = useState([]);
  const [masterDoc, setMasterDoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedRow, setExpandedRow] = useState(null); 

  // --- CẤU HÌNH API ĐÃ CHUYỂN SANG Ý THỨC ---
  const API_URL = "https://apps.htmp.vn:444/api/resource/CS Ke hoach danh gia y thuc";
  const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";

  const getBoPhan = () => {
    const emp = localStorage.getItem('employee');
    return emp ? JSON.parse(emp).bo_phan : "";
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const filters = JSON.stringify([
        ["thang", "=", parseInt(selectedMonth)],
        ["bo_phan", "=", getBoPhan()]
      ]);
      const res = await fetch(`${API_URL}?filters=${filters}&limit_page_length=none`, {
        headers: { 'Authorization': `token ${API_TOKEN}` }
      });
      const json = await res.json();

      if (json.data && json.data.length > 0) {
        const detail = await fetch(`${API_URL}/${json.data[0].name}`, {
          headers: { 'Authorization': `token ${API_TOKEN}` }
        });
        const detailJson = await detail.json();
        setMasterDoc(detailJson.data);
        const allLines = detailJson.data.bang_kh || [];
        const myLines = allLines.filter(line => String(line.ma_nv1).trim() === String(employeeCode).trim());
        
        // --- SẮP XẾP ƯU TIÊN ---
        const priority = {
          "Chờ nhân viên đánh giá": 1,
          "Chờ nhân viên xác nhận": 2,
          "Chờ leader phản hồi": 3,
          "Đã hoàn thiện": 4
        };

        const sortedData = myLines.sort((a, b) => {
          return (priority[a.trang_thai] || 99) - (priority[b.trang_thai] || 99);
        });

        setData(sortedData);
      } else {
        setData([]);
        setMasterDoc(null);
      }
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [selectedMonth]);

  const toggleRow = (idx) => setExpandedRow(expandedRow === idx ? null : idx);

  const handleUpdateLine = (idx, field, value) => {
    const newData = [...data];
    newData[idx][field] = value;
    setData(newData);
  };

  const saveEvaluation = async () => {
    const checkNG = data.find(item => 
      (item.trang_thai === "Chờ nhân viên đánh giá" || item.trang_thai === "Chờ nhân viên xác nhận") && 
      item.danh_gia === 'NG' && (!item.ly_do_ng2 || !item.thuc_te)
    );
    if (checkNG) {
      alert(`Vị trí ${checkNG.vi_tri}: Bạn phải nhập "Ngày thực tế" và "Lý do NG"`);
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Luôn cập nhật những dòng đang sửa thành "Đã hoàn thiện"
      let updatedBangKh = [...masterDoc.bang_kh].map(line => {
        const editedLine = data.find(d => d.name === line.name);
        // Nếu dòng này thuộc quyền sửa của nhân viên, ép trạng thái thành Đã hoàn thiện
        if (editedLine && (editedLine.trang_thai === "Chờ nhân viên đánh giá" || editedLine.trang_thai === "Chờ nhân viên xác nhận")) {
          return { ...editedLine, trang_thai: "Đã hoàn thiện" }; 
        }
        return editedLine ? editedLine : line;
      });

      // 2. Sinh dòng mới cho trường hợp NG
      const newCheckLines = data
        .filter(item => item.danh_gia === 'NG' && (item.trang_thai === "Chờ nhân viên đánh giá" || item.trang_thai === "Chờ nhân viên xác nhận"))
        .map(item => ({
          ngay: item.thuc_te,                
          ma_nv1: item.ma_nv1,
          ten_nv1: item.ten_nv1,
          vi_tri: item.vi_tri,
          danh_gia_tinh_trang: 'NG',
          van_de: item.ly_do_ng2,            
          anh: item.anh,
          ma_ld: item.ma_ld,
          trang_thai: "Chờ leader phản hồi", 
          bien_phap: "",
          han_dinh: null,
          thuc_te: null,
          danh_gia: null,
          ly_do_ng2: ""
        }));

      const finalBangKh = [...updatedBangKh, ...newCheckLines];

      const res = await fetch(`${API_URL}/${masterDoc.name}`, {
        method: 'PUT',
        headers: { 'Authorization': `token ${API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ bang_kh: finalBangKh })
      });

      if (res.ok) { 
        alert("Cập nhật kết quả đánh giá thành công!"); 
        fetchData(); 
        setExpandedRow(null);
      } else {
        const err = await res.json();
        alert("Lỗi từ máy chủ. Vui lòng kiểm tra lại dữ liệu.");
        console.error(err);
      }
    } catch (e) { alert("Lỗi kết nối: " + e.message); } finally { setIsSubmitting(false); }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans text-slate-900">
      {/* Header Đổi sang Indigo cho Ý Thức */}
      <div className="bg-indigo-600 text-white p-6 rounded-b-[32px] shadow-lg shrink-0">
        <div className="flex justify-between items-center mb-2">
          <button onClick={onBack} className="p-2 bg-white/20 rounded-xl active:scale-90 transition-transform">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div className="text-[10px] font-black bg-indigo-700/50 px-3 py-1 rounded-full uppercase tracking-wider border border-white/10">
            {getBoPhan()}
          </div>
        </div>
        <h1 className="text-xl font-black uppercase tracking-tight">Kế hoạch đánh giá ý thức</h1>
      </div>

      {/* Filter Tháng */}
      <div className="p-4 bg-white/90 backdrop-blur-md shadow-sm border-b border-gray-100 sticky top-0 z-30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600 border border-indigo-100">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
          <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider">Chọn tháng</span>
        </div>
        
        <div className="relative">
          <select 
            className="appearance-none bg-white border border-gray-200 text-indigo-700 font-black text-sm rounded-xl pl-4 pr-10 py-2 outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all shadow-sm cursor-pointer"
            value={selectedMonth} 
            onChange={(e)=>setSelectedMonth(e.target.value)}
          >
            {[...Array(12)].map((_, i) => <option key={i+1} value={i+1} className="font-sans font-medium text-slate-700">Tháng {i+1}</option>)}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-indigo-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7"/></svg>
          </div>
        </div>
      </div>

      <div className="flex-1 p-4 pb-32 overflow-auto space-y-3">
        {loading ? (
          <div className="flex flex-col items-center py-20 gap-3">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-bold text-slate-400 uppercase">Đang tải kế hoạch...</p>
          </div>
        ) : data.length > 0 ? data.map((item, idx) => {
          
          // Quyền sửa cho phép 2 trạng thái
          const canEdit = item.trang_thai === "Chờ nhân viên đánh giá" || item.trang_thai === "Chờ nhân viên xác nhận";
          const isExpanded = expandedRow === idx;

          return (
            <div key={idx} className={`bg-white rounded-2xl shadow-sm border transition-all duration-300 ${isExpanded ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-slate-200'}`}>
              
              <button 
                onClick={() => toggleRow(idx)}
                className="w-full p-4 flex items-center justify-between text-left relative overflow-hidden"
              >
                <div className="flex-1 z-10">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{item.ngay}</span>
                    <span className={`text-[8px] font-black px-2 py-0.5 rounded-md uppercase border shadow-sm ${
                      item.trang_thai === "Chờ nhân viên đánh giá" ? 'bg-red-100 text-red-800 border-red-200 animate-pulse' 
                      : item.trang_thai === "Chờ nhân viên xác nhận" ? 'bg-purple-100 text-purple-800 border-purple-200 animate-pulse'
                      : item.trang_thai === "Chờ leader phản hồi" ? 'bg-yellow-100 text-yellow-900 border-yellow-200'
                      : item.trang_thai === "Đã hoàn thiện" ? 'bg-green-100 text-green-900 border-green-200 opacity-80'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}>
                       {item.trang_thai || 'N/A'}
                    </span>
                  </div>
                  <p className="text-sm font-black text-slate-700">
                    Vị trí: <span className="text-indigo-600 uppercase">{item.vi_tri}</span>
                  </p>
                </div>
                <div className={`z-10 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-indigo-600' : 'text-slate-300'}`}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </div>
                {isExpanded && <div className="absolute inset-0 bg-indigo-50/30"></div>}
              </button>

              {isExpanded && (
                <div className="p-4 pt-0 border-t border-indigo-50 space-y-6 animate-in slide-in-from-top-2 duration-300">
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Nhân viên</p>
                      <p className="text-xs font-bold text-slate-700">{item.ten_nv1}</p>
                      <p className="text-[10px] font-medium text-slate-400">{item.ma_nv1}</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <p className="text-[9px] font-black text-slate-400 uppercase mb-1">9. Người giao</p>
                      <p className="text-xs font-bold text-indigo-600">{item.ma_ld}</p>
                    </div>
                  </div>

                  <div className={`p-4 rounded-2xl border ${item.danh_gia_tinh_trang === 'OK' ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
                    <p className="text-[9px] font-black opacity-40 uppercase mb-2">5 & 6. Kết quả từ Leader</p>
                    <div className="flex items-start gap-2">
                       <span className={`font-black text-xs ${item.danh_gia_tinh_trang === 'OK' ? 'text-green-600' : 'text-red-600'}`}>{item.danh_gia_tinh_trang}</span>
                       <p className="text-xs font-bold text-slate-700 leading-relaxed">{item.van_de || 'Không có vấn đề ghi nhận'}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest px-1">7. Ảnh bằng chứng</p>
                    <SecureImage path={item.anh} apiToken={API_TOKEN} />
                  </div>

                  <div className="bg-slate-800 p-4 rounded-2xl shadow-inner">
                    <p className="text-[9px] font-black text-white/40 uppercase mb-1">8. Biện pháp khắc phục</p>
                    <p className="text-xs italic text-indigo-100 leading-relaxed font-medium">"{item.bien_phap || 'Chưa ghi nhận biện pháp khắc phục'}"</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-orange-50 p-3 rounded-2xl border border-orange-100">
                      <p className="text-[9px] font-black text-orange-400 uppercase mb-1">10. Hạn định</p>
                      <p className="text-xs font-black text-orange-600">{item.han_dinh || '---'}</p>
                    </div>
                    <div className={`p-3 rounded-2xl border-2 transition-all ${canEdit ? 'bg-indigo-50 border-indigo-200' : 'bg-slate-50 border-transparent grayscale'}`}>
                      <p className="text-[9px] font-black text-indigo-500 uppercase mb-1">11. Thực tế</p>
                      <input 
                        type="date" disabled={!canEdit} value={item.thuc_te || ""}
                        onChange={(e) => handleUpdateLine(idx, 'thuc_te', e.target.value)}
                        className="w-full bg-transparent text-xs font-black outline-none text-indigo-700"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[9px] font-black text-slate-400 uppercase px-1">12. Nhân viên tự đánh giá</p>
                    <div className="flex gap-3">
                      {['OK', 'NG'].map(val => (
                        <button
                          key={val} disabled={!canEdit}
                          onClick={() => handleUpdateLine(idx, 'danh_gia', val)}
                          className={`flex-1 py-4 rounded-2xl font-black text-xs transition-all border-2 ${
                            item.danh_gia === val 
                            ? (val === 'OK' ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-red-600 border-red-600 text-white shadow-md') 
                            : 'bg-white border-slate-100 text-slate-400'
                          } ${!canEdit ? 'opacity-50' : 'active:scale-95'}`}
                        >
                          {val === 'OK' ? 'ĐÃ HOÀN TẤT' : 'CHƯA ĐẠT'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {item.danh_gia === 'NG' && (
                    <div className="animate-in slide-in-from-top-2 duration-300">
                      <p className="text-[9px] font-black text-red-500 uppercase mb-2 px-1">13. Lý do NG đánh giá</p>
                      <textarea 
                        disabled={!canEdit} value={item.ly_do_ng2 || ""}
                        onChange={(e) => handleUpdateLine(idx, 'ly_do_ng2', e.target.value)}
                        placeholder="Nhập lý do cụ thể..."
                        className="w-full p-4 rounded-2xl bg-red-50 border-2 border-red-100 text-xs font-bold text-red-900 outline-none focus:border-red-300 disabled:bg-slate-50"
                        rows={3}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        }) : (
          <div className="flex flex-col items-center justify-center py-24 text-slate-300">
            <svg className="w-16 h-16 opacity-20 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <p className="text-[10px] font-black uppercase tracking-widest">Không có dữ liệu tháng {selectedMonth}</p>
          </div>
        )}
      </div>

      {/* HIỂN THỊ NÚT LƯU KHI CÓ DÒNG THUỘC 1 TRONG 2 TRẠNG THÁI */}
      {data.some(row => row.trang_thai === "Chờ nhân viên đánh giá" || row.trang_thai === "Chờ nhân viên xác nhận") && (
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/90 backdrop-blur-xl border-t border-indigo-50 z-50">
          <button 
            onClick={saveEvaluation} disabled={isSubmitting}
            className="w-full bg-indigo-600 text-white py-5 rounded-[24px] font-black shadow-xl shadow-indigo-200 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:bg-slate-300"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : "CẬP NHẬT KẾT QUẢ ĐÁNH GIÁ"}
          </button>
        </div>
      )}
    </div>
  );
};

export default KeHoachDanhGiaYThuc;