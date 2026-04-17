import React, { useState, useEffect, useRef } from 'react';

// --- CẤU HÌNH API ---
const API_URL = "https://apps.htmp.vn:444/api/resource/QL Diem danh gia nang luc";
// 💡 Đã sửa lại token chuẩn, bỏ chữ "token " bị thừa
const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";

// --- COMPONENT HIỂN THỊ ẢNH BẢO MẬT ---
const SecureImage = ({ path, apiToken }) => {
  const [imgSrc, setImgSrc] = useState(null);
  const [isError, setIsError] = useState(false);
  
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
        } else { setIsError(true); }
      } catch (e) { setIsError(true); }
    };
    fetchImg();
    return () => { if (imgSrc) URL.revokeObjectURL(imgSrc); };
  }, [path, apiToken]);

  if (isError) return <div className="w-full h-full flex items-center justify-center text-[10px] text-red-400 p-4 bg-red-50">Lỗi ảnh</div>;
  if (!imgSrc) return <div className="w-full h-full flex items-center justify-center text-[10px] text-teal-400 animate-pulse p-4 bg-teal-50">Đang tải ảnh...</div>;
  return <img src={imgSrc} alt="Ảnh tham chiếu" className="w-full h-full object-contain" />;
};

const DanhGiaNangLuc = ({ employeeCode, onBack }) => {
  // --- MẪU DỮ LIỆU TIÊU CHÍ (CỐ ĐỊNH 5 CÂU) ---
  const criteria = [
    { id: 1, title: "Nhận diện điểm bất thường/không đúng chuẩn 5S", options: [
        { score: 1, label: "Không nhận ra vấn đề, chỉ thấy khi bị nhắc" }, { score: 2, label: "Nhận ra nhưng chậm, hay bỏ qua" }, { score: 3, label: "Nhận ra được các lỗi cơ bản (bàn bẩn, giấy lộn xộn...)" }, { score: 4, label: "Nhận ra nhanh, thấy được nguyên nhân (vì sao lộn xộn)" }, { score: 5, label: "Nhận ra sớm + chủ động ghi nhận và báo/đề xuất xử lý" }
    ]},
    { id: 2, title: "Khả năng phân tích nguyên nhân gây mất 5S", options: [
        { score: 1, label: "Không phân tích được, chỉ dọn cho sạch tạm thời" }, { score: 2, label: "Biết lý do chung chung (bận, nhiều việc...)" }, { score: 3, label: "Chỉ ra được 1-2 nguyên nhân cụ thể" }, { score: 4, label: "Phân tích rõ ràng (vị trí để đồ sai, thiếu nhãn...)" }, { score: 5, label: "Phân tích sâu + đưa ra hướng ngăn tái phạm" }
    ]},
    { id: 3, title: "Khả năng cải tiến 5S từ vấn đề phát hiện", options: [
        { score: 1, label: "Không đề xuất, không cải tiến" }, { score: 2, label: "Có đề xuất nhưng không thực hiện" }, { score: 3, label: "Có cải tiến nhỏ (dán nhãn, sắp lại 1 góc...)" }, { score: 4, label: "Cải tiến hiệu quả rõ rệt, giảm thời gian tìm đồ" }, { score: 5, label: "Cải tiến bền vững + có tiêu chuẩn hóa để duy trì" }
    ]},
    { id: 4, title: "Ý thức duy trì 5S hằng ngày", options: [
        { score: 1, label: "Thường xuyên bừa bộn, không ổn định" }, { score: 2, label: "Chỉ làm khi có kiểm tra/nhắc nhở" }, { score: 3, label: "Duy trì ở mức cơ bản, đôi lúc quên" }, { score: 4, label: "Duy trì đều, cuối ngày luôn đúng chuẩn" }, { score: 5, label: "Tự giác cao, luôn chủ động làm trước khi bị nhắc" }
    ]},
    { id: 5, title: "Tinh thần lan tỏa và hỗ trợ 5S (Team 5S)", options: [
        { score: 1, label: "Không quan tâm, chỉ làm phần mình" }, { score: 2, label: "Ngại góp ý, thấy sai cũng bỏ qua" }, { score: 3, label: "Có nhắc khi cần, nhưng chưa thường xuyên" }, { score: 4, label: "Chủ động nhắc đúng cách, hỗ trợ đồng đội cải thiện" }, { score: 5, label: "Là người dẫn dắt, tạo thói quen 5S cho cả nhóm" }
    ]}
  ];

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  
  const [activeTab, setActiveTab] = useState('HISTORY_LIST'); 
  const [selectedRecord, setSelectedRecord] = useState(null); 
  const [viewReasonModal, setViewReasonModal] = useState({ isOpen: false, ly_do: '', anh: '', title: '', score: '' });
  
  const topRef = useRef(null); 

  const getBoPhan = () => {
    const emp = localStorage.getItem('employee');
    return emp ? JSON.parse(emp).bo_phan : "";
  };

  // --- 1. FETCH DANH SÁCH BÀI ĐÁNH GIÁ CỦA NHÂN VIÊN ---
  const fetchData = async () => {
    if (!employeeCode) return;
    setLoading(true);
    try {
      const year = new Date().getFullYear();
      const monthStr = String(selectedMonth).padStart(2, '0');
      const lastDay = new Date(year, selectedMonth, 0).getDate();
      
      const startDate = `${year}-${monthStr}-01`;
      const endDate = `${year}-${monthStr}-${lastDay}`;

      const filters = [
        ["ma_nv", "=", employeeCode],
        ["ngay_dg", "between", [startDate, endDate]]
      ];

      const url = `${API_URL}?filters=${encodeURIComponent(JSON.stringify(filters))}&fields=["*"]&limit_page_length=none&order_by=ngay_dg desc`;

      // 💡 Đã sửa chuẩn Authorization: `token ${API_TOKEN}`
      const res = await fetch(url, { headers: { 'Authorization': `token ${API_TOKEN}` } });
      const json = await res.json();
      
      if (json.data && json.data.length > 0) {
        setData(json.data);
      } else {
        setData([]);
      }
    } catch (e) {
      console.error("Lỗi:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    if (activeTab === 'HISTORY_LIST') {
      fetchData(); 
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeCode, activeTab, selectedMonth]);

  // --- 2. XEM CHI TIẾT BÀI ĐÁNH GIÁ ---
  const viewHistoryDetail = async (name) => {
    setLoading(true);
    try {
      // 💡 Đã sửa chuẩn Authorization: `token ${API_TOKEN}`
      const res = await fetch(`${API_URL}/${name}`, { headers: { 'Authorization': `token ${API_TOKEN}` }});
      const result = await res.json();
      setSelectedRecord(result.data);
      setActiveTab('HISTORY_DETAIL');
      
      if (topRef.current) {
        topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch(e) { 
      alert("Lỗi khi tải chi tiết bài thi!"); 
    } finally { 
      setLoading(false); 
    }
  };

  // Format ngày hiển thị
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const parts = dateString.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateString;
  };

  return (
    <div ref={topRef} className="min-h-screen bg-[#f8fafc] flex flex-col font-sans text-slate-900">
      
      {/* --- HEADER --- */}
      <div className="bg-teal-600 text-white p-6 rounded-b-[32px] shadow-lg shrink-0">
        <div className="flex justify-between items-center mb-2">
          <button onClick={onBack} className="p-2 bg-white/20 rounded-xl active:scale-90 transition-transform">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div className="text-[10px] font-black bg-teal-700/50 px-3 py-1 rounded-full uppercase tracking-wider border border-white/10">
            {getBoPhan()}
          </div>
        </div>
        <h1 className="text-xl font-black uppercase tracking-tight">Năng lực thực hành 5S</h1>
      </div>

      {/* 💡 BỘ LỌC THÁNG */}
      {activeTab === 'HISTORY_LIST' && (
        <div className="p-4 bg-white/80 backdrop-blur-md shadow-sm flex items-center gap-4 sticky top-0 z-30 border-b border-teal-50">
          <span className="text-[10px] font-black text-slate-400 uppercase">Chọn tháng:</span>
          <select 
            className="font-black text-teal-600 outline-none flex-1 bg-transparent text-base" 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
          >
            {[...Array(12)].map((_, i) => <option key={i+1} value={i+1}>Tháng {i+1}</option>)}
          </select>
        </div>
      )}

      <div className="flex-1 p-4 pb-10 overflow-auto mt-2">
        
        {/* ========================================================== */}
        {/* MÀN HÌNH 1: DANH SÁCH BÀI ĐÁNH GIÁ (DẠNG THẺ) */}
        {/* ========================================================== */}
        {activeTab === 'HISTORY_LIST' && (
          <div className="animate-fade-in space-y-4">
            {loading ? (
              <div className="flex flex-col items-center py-20 gap-3">
                <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs font-bold text-slate-400 uppercase">Đang tải điểm số...</p>
              </div>
            ) : data.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-slate-300">
                <svg className="w-16 h-16 opacity-20 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                <p className="text-[10px] font-black uppercase tracking-widest text-center">Chưa có dữ liệu đánh giá<br/>tháng {selectedMonth}.</p>
              </div>
            ) : (
              data.map((item) => (
                <div 
                  key={item.name} 
                  onClick={() => viewHistoryDetail(item.name)} 
                  className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md hover:border-teal-400 cursor-pointer transition-all group"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-black text-slate-700 uppercase group-hover:text-teal-700 transition-colors">{item.ten_nv}</h4>
                      <p className="text-xs text-teal-600 font-bold mt-0.5">{item.ma_nv}</p>
                    </div>
                    <span className="bg-slate-100 text-slate-500 text-[10px] px-2 py-1 rounded font-black tracking-tighter uppercase">
                      {formatDate(item.ngay_dg)}
                    </span>
                  </div>
                  <div className="flex justify-between items-end border-t border-slate-100 pt-3 mt-2">
                    <span className="text-xs text-slate-400 uppercase font-black tracking-widest">Điểm Trung Bình</span>
                    <span className={`text-xl font-black ${item.diem_tb < 4 ? 'text-red-500' : 'text-green-500'}`}>
                      {item.diem_tb} <span className="text-sm text-slate-400 font-bold">/ 5.0</span>
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ========================================================== */}
        {/* MÀN HÌNH 2: XEM CHI TIẾT BÀI ĐÁNH GIÁ (READ-ONLY) */}
        {/* ========================================================== */}
        {activeTab === 'HISTORY_DETAIL' && selectedRecord && (
          <div className="animate-fade-in">
            <button onClick={() => setActiveTab('HISTORY_LIST')} className="mb-4 text-teal-600 font-black text-xs uppercase flex items-center gap-1 hover:underline tracking-widest">
                ← Quay lại danh sách
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 bg-teal-50 p-4 rounded-2xl border border-teal-100">
              <div>
                <label className="block text-[10px] font-black uppercase text-teal-500 mb-1">Nhân viên</label>
                <div className="text-sm font-black text-teal-900 uppercase">
                  {selectedRecord.ten_nv} <span className="text-xs font-bold text-teal-600">({selectedRecord.ma_nv})</span>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-teal-500 mb-1">Ngày đánh giá</label>
                <div className="text-sm font-black text-teal-900">
                  {formatDate(selectedRecord.ngay_dg)}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {criteria.map((item, index) => {
                const recordData = selectedRecord.cham_diem?.[index]; 
                const isBadScore = recordData?.diem <= 3;

                return (
                  <div key={item.id} className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                    <div className="bg-slate-100 px-4 py-3 border-b border-slate-200">
                      <h3 className="font-black text-sm text-slate-800">{item.id}. {item.title}</h3>
                    </div>
                    
                    <div className="p-4 grid grid-cols-1 md:grid-cols-5 gap-3">
                      {item.options.map((opt) => {
                        const isSelected = recordData?.diem === opt.score;
                        let labelClass = "border-slate-100 opacity-40 grayscale"; 
                        
                        if (isSelected) {
                          if (isBadScore) {
                            labelClass = "border-red-500 bg-red-50 ring-1 ring-red-500 scale-100 shadow-md cursor-pointer hover:bg-red-100 grayscale-0 opacity-100";
                          } else {
                            labelClass = "border-teal-500 bg-teal-50 ring-1 ring-teal-500 scale-100 shadow-md grayscale-0 opacity-100";
                          }
                        }

                        return (
                          <div 
                            key={opt.score}
                            onClick={() => {
                               if(isSelected && isBadScore) {
                                  setViewReasonModal({ 
                                    isOpen: true, 
                                    title: item.title, 
                                    score: recordData.diem, 
                                    ly_do: recordData.ly_do, 
                                    anh: recordData.anh 
                                  });
                               }
                            }}
                            className={`relative flex flex-col items-center p-3 rounded-xl border-2 transition-all ${labelClass}`}
                          >
                            <div className={`text-lg font-black mb-1 ${isSelected ? (isBadScore ? 'text-red-600' : 'text-teal-700') : 'text-slate-400'}`}>
                              {opt.score} Điểm
                            </div>
                            <span className="text-[10px] text-slate-600 text-center leading-tight font-bold">
                              {opt.label}
                            </span>
                            
                            {isSelected && isBadScore && (
                               <div className="absolute -top-2 right-0 bg-red-500 text-white text-[8px] px-2 py-0.5 rounded-full font-black animate-pulse shadow-sm tracking-widest uppercase">
                                 XEM LÝ DO
                               </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-8 flex items-center justify-between bg-slate-900 text-white p-6 rounded-2xl shadow-inner">
              <div>
                <span className="text-slate-400 uppercase text-[10px] font-black tracking-widest">ĐIỂM TRUNG BÌNH CỦA BẠN</span>
                <div className={`text-4xl font-black mt-1 ${selectedRecord.diem_tb < 4 ? 'text-red-500' : 'text-teal-400'}`}>
                  {selectedRecord.diem_tb} <span className="text-sm text-slate-500 font-bold">/ 5.0</span>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ========================================================== */}
      {/* 3. MODAL XEM LÝ DO ĐIỂM THẤP NẰM CHỒNG LÊN CÙNG */}
      {/* ========================================================== */}
      {viewReasonModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-sm flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-red-50 border-b border-red-100 p-5 flex justify-between items-start">
               <div>
                 <span className="bg-red-600 text-white text-[9px] px-2 py-1 rounded font-black tracking-widest uppercase mb-2 inline-block shadow-sm">
                   Bị chấm: {viewReasonModal.score} Điểm
                 </span>
                 <h3 className="font-bold text-sm text-red-900 leading-tight pr-4">{viewReasonModal.title}</h3>
               </div>
               <button onClick={() => setViewReasonModal(prev => ({...prev, isOpen: false}))} className="text-red-400 hover:text-red-700 text-2xl leading-none bg-red-100 w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                 &times;
               </button>
            </div>
            
            <div className="p-5 space-y-5">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase mb-1.5 tracking-widest">Lý do từ Leader:</p>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm font-bold text-slate-700 italic shadow-inner">
                  "{viewReasonModal.ly_do || "Không có ghi chú"}"
                </div>
              </div>
              
              {viewReasonModal.anh && (
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase mb-1.5 tracking-widest">Ảnh đính kèm:</p>
                   <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-100 flex items-center justify-center h-48 relative shadow-inner">
                      <SecureImage path={viewReasonModal.anh} apiToken={API_TOKEN} />
                   </div>
                </div>
              )}
            </div>
            
            <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
               <button onClick={() => setViewReasonModal(prev => ({...prev, isOpen: false}))} className="w-full py-4 bg-white border border-slate-300 text-slate-700 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-100 active:scale-95 transition-all shadow-sm">
                 Đã hiểu
               </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default DanhGiaNangLuc;