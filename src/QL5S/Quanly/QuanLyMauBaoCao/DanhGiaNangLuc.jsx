import React, { useState, useEffect, useRef } from 'react';

// --- CẤU HÌNH API ---
const API_URL = "https://apps.htmp.vn:444/api/resource/QL Diem danh gia nang luc";
const EMP_API_URL = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_employee_list";
const UPLOAD_TEMP_URL = "https://apps.htmp.vn:445/api/upload-temp-kaizen";
const COMMIT_IMAGE_URL = "https://apps.htmp.vn:445/api/commit-kaizen-image";
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

// --- COMPONENT HIỂN THỊ ẢNH BẢO MẬT (TỪ CỔNG 445) ---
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

  if (isError) return <div className="w-full h-full flex items-center justify-center text-[10px] text-red-400 p-4 bg-red-50">Lỗi không tải được ảnh</div>;
  if (!imgSrc) return <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400 animate-pulse p-4 bg-gray-50">Đang tải ảnh...</div>;
  return <img src={imgSrc} alt="Ảnh tham chiếu" className="w-full h-full object-contain" />;
};

const DanhGiaNangLuc = () => {
  // --- MẪU DỮ LIỆU TIÊU CHÍ ---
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

  // --- STATE CHUYỂN TAB ---
  const [activeTab, setActiveTab] = useState('FORM'); 

  // --- STATES LOGIC FORM ---
  const [dept, setDept] = useState("");
  const [allEmployees, setAllEmployees] = useState([]);
  const [filteredEmps, setFilteredEmps] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  
  // 🟢 THÊM REF ĐỂ SCROLL LÊN TOP
  const dropdownRef = useRef(null);
  const topRef = useRef(null); 
  
  const [isSaving, setIsSaving] = useState(false);

  // --- STATES GIAO DIỆN FORM ---
  const [selectedStaff, setSelectedStaff] = useState(null); 
  const [evalDate, setEvalDate] = useState(new Date().toISOString().split('T')[0]);
  const [scores, setScores] = useState({}); 

  // --- STATES MODAL FORM ---
  const [detailModal, setDetailModal] = useState({ isOpen: false, critId: null, score: null, ly_do: '', anh: '', anh_file: null });

  // --- STATES LỊCH SỬ ---
  const [historyList, setHistoryList] = useState([]);
  const [filterMonth, setFilterMonth] = useState(new Date().toISOString().slice(0, 7)); 
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null); 
  const [viewReasonModal, setViewReasonModal] = useState({ isOpen: false, ly_do: '', anh: '', title: '', score: '' });

  // --- 1. LẤY BỘ PHẬN TỪ LOCALSTORAGE & FETCH NV ---
  useEffect(() => {
    const stored = localStorage.getItem('employee');
    if (stored) {
      const parsed = JSON.parse(stored);
      const currentDept = parsed.bo_phan || parsed.phong_ban;
      setDept(currentDept);
      if (currentDept) fetchEmployees(currentDept);
    }
  }, []);

  const fetchEmployees = async (deptName) => {
    try {
      const res = await fetch(EMP_API_URL, { headers: { 'Authorization': TOKEN } });
      const result = await res.json();
      const data = result.message || result;
      const key = Object.keys(data).find(k => k.trim().toUpperCase() === deptName.trim().toUpperCase());
      setAllEmployees(data[key] || []);
    } catch (err) { console.error("Lỗi fetch NV:", err); }
  };

  // --- 2. LOGIC TÌM KIẾM NHÂN VIÊN ---
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    if (!val.trim()) { setFilteredEmps([]); setShowDropdown(false); return; }
    const filtered = allEmployees.filter(emp => emp.ma_nv.toLowerCase().includes(val.toLowerCase()) || emp.ho_va_ten.toLowerCase().includes(val.toLowerCase()));
    setFilteredEmps(filtered);
    setShowDropdown(true);
  };

  const handleSelectStaff = (emp) => {
    setSelectedStaff(emp);
    setSearchTerm(`${emp.ma_nv} - ${emp.ho_va_ten}`);
    setShowDropdown(false);
  };

  useEffect(() => {
    const handleClickOutside = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setShowDropdown(false); };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- 3. LOGIC ĐIỂM SỐ & MODAL ---
  const handleScoreChange = (criterionId, score) => {
    if (score < 4) {
      setDetailModal({ 
        isOpen: true, 
        critId: criterionId, 
        score: score, 
        ly_do: scores[criterionId]?.ly_do || '', 
        anh: scores[criterionId]?.anh || '',
        anh_file: scores[criterionId]?.anh_file || null
      });
    } else {
      setScores(prev => ({ ...prev, [criterionId]: { diem: score, ly_do: '', anh: '', anh_file: null } }));
    }
  };

  const saveDetailModal = () => {
    if (!detailModal.ly_do.trim()) return alert("Vui lòng nhập lý do!");
    setScores(prev => ({ 
      ...prev, 
      [detailModal.critId]: { 
        diem: detailModal.score, 
        ly_do: detailModal.ly_do, 
        anh: detailModal.anh,
        anh_file: detailModal.anh_file
      } 
    }));
    setDetailModal({ isOpen: false, critId: null, score: null, ly_do: '', anh: '', anh_file: null });
  };

  const calculateTotal = () => Object.values(scores).reduce((a, b) => a + (b?.diem || 0), 0);

  // --- 4. LƯU DỮ LIỆU & UPLOAD ẢNH ---
  const handleSubmit = async () => {
    if (!selectedStaff) return alert("Vui lòng chọn nhân viên!");
    if (Object.keys(scores).length < 5) return alert("Vui lòng đánh giá đủ 5 tiêu chí!");

    setIsSaving(true);
    try {
      const cham_diem_table = await Promise.all(Object.keys(scores).map(async (id) => {
        let finalImgUrl = scores[id].anh || ""; 
        
        if (scores[id].anh_file) {
          const fd = new FormData(); 
          fd.append("image", scores[id].anh_file);
          
          const up = await fetch(UPLOAD_TEMP_URL, { method: "POST", body: fd });
          if (!up.ok) throw new Error("Upload nháp thất bại");
          const temp = await up.json();
          
          const cm = await fetch(COMMIT_IMAGE_URL, { 
            method: "POST", 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify({ fileName: temp.fileName }) 
          });
          if (!cm.ok) throw new Error("Commit ảnh thất bại");
          const resImg = await cm.json(); 
          finalImgUrl = resImg.imagePath;
        }

        return { diem: scores[id].diem, ly_do: scores[id].ly_do, anh: finalImgUrl };
      }));

      const diem_tb = parseFloat((calculateTotal() / 5).toFixed(1));
      
      const storedRaw = localStorage.getItem('employee');
      const storedData = storedRaw ? JSON.parse(storedRaw) : {};
      const exactDept = storedData.bo_phan || storedData.phong_ban || dept;

      const payload = { 
        ma_nv: selectedStaff.ma_nv, 
        ten_nv: selectedStaff.ho_va_ten, 
        bo_phan: exactDept, 
        ngay_dg: evalDate, 
        diem_tb: diem_tb, 
        cham_diem: cham_diem_table 
      };

      const response = await fetch(API_URL, { 
        method: 'POST', 
        headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' }, 
        body: JSON.stringify(payload) 
      });
      
      if (response.ok) {
        alert("Lưu kết quả thành công!");
        // Reset form
        setScores({}); 
        setSearchTerm(""); 
        setSelectedStaff(null);
        
        // 🟢 Gọi hiệu ứng trượt mượt mà lên vị trí TopRef
        if (topRef.current) {
          topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else {
        const errData = await response.json(); 
        alert("Lỗi server ERP: " + (errData._server_messages || "Không thể lưu dữ liệu"));
      }
    } catch (error) { 
      console.error(error);
      alert("Lỗi: " + error.message); 
    } finally { 
      setIsSaving(false); 
    }
  };

  // --- 5. LOGIC LỊCH SỬ ---
  const fetchHistoryList = async () => {
    setIsLoadingHistory(true);
    try {
      let url = `${API_URL}?fields=["name","ma_nv","ten_nv","ngay_dg","diem_tb","bo_phan"]&order_by=ngay_dg desc&limit_page_length=50`;
      let filters = [];

      if (filterMonth) {
        const [year, month] = filterMonth.split('-');
        const lastDay = new Date(year, month, 0).getDate();
        filters.push(["ngay_dg", "between", [`${filterMonth}-01`, `${filterMonth}-${lastDay}`]]);
      }

      const storedRaw = localStorage.getItem('employee');
      const exactDept = storedRaw ? (JSON.parse(storedRaw).bo_phan || JSON.parse(storedRaw).phong_ban) : dept;

      if (exactDept) {
        filters.push(["bo_phan", "=", exactDept]); 
      }

      if (filters.length > 0) {
        url += `&filters=${encodeURIComponent(JSON.stringify(filters))}`;
      }
      
      const res = await fetch(url, { headers: { 'Authorization': TOKEN }});
      const result = await res.json();
      setHistoryList(result.data || []);
    } catch(e) { console.error("Lỗi khi tải lịch sử:", e); } finally { setIsLoadingHistory(false); }
  };

  useEffect(() => {
    if (activeTab === 'HISTORY_LIST') fetchHistoryList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, filterMonth]);

  const viewHistoryDetail = async (name) => {
    setIsLoadingHistory(true);
    try {
      const res = await fetch(`${API_URL}/${name}`, { headers: { 'Authorization': TOKEN }});
      const result = await res.json();
      setSelectedRecord(result.data);
      setActiveTab('HISTORY_DETAIL');
      
      // Khi bấm xem chi tiết cũng tự động cuộn lên trên cho dễ nhìn
      if (topRef.current) {
        topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch(e) { alert("Lỗi khi tải chi tiết bài thi!"); } finally { setIsLoadingHistory(false); }
  };

  // ==============================================================
  // RENDER UI CHÍNH
  // ==============================================================
  return (
    // 🟢 Đặt `ref={topRef}` ở thẻ ngoài cùng nhất của Giao diện
    <div ref={topRef} className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden relative">
      
      {/* HEADER */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 p-6 text-white flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold uppercase tracking-tight">Đánh giá năng lực thực hành 5S</h2>
          <p className="opacity-90 text-sm mt-1">Dựa trên tiêu chuẩn đánh giá định kỳ của bộ phận: <strong>{dept}</strong></p>
        </div>
        <div>
          {activeTab === 'FORM' ? (
            <button onClick={() => setActiveTab('HISTORY_LIST')} className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-bold border border-white/40 transition-all flex items-center gap-2">
              🕒 Lịch sử đánh giá
            </button>
          ) : (
            <button onClick={() => setActiveTab('FORM')} className="bg-white text-green-700 px-4 py-2 rounded-lg text-sm font-black shadow-md hover:bg-gray-100 transition-all">
              + NHẬP ĐÁNH GIÁ MỚI
            </button>
          )}
        </div>
      </div>

      <div className="p-6">
        
        {/* ========================================================== */}
        {/* MÀN HÌNH 1: FORM NHẬP LIỆU */}
        {/* ========================================================== */}
        {activeTab === 'FORM' && (
          <div className="animate-fade-in">
            {/* Thông tin chung */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="relative" ref={dropdownRef}>
                <label className="block text-sm font-bold text-gray-700 mb-2">Nhân viên được đánh giá</label>
                <input 
                  type="text" className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-green-500 outline-none"
                  placeholder="Nhập mã hoặc tên nhân viên..." value={searchTerm} onChange={handleSearchChange} onFocus={() => searchTerm && setShowDropdown(true)}
                />
                {showDropdown && filteredEmps.length > 0 && (
                  <ul className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
                    {filteredEmps.map(emp => (
                      <li key={emp.ma_nv} className="p-2 hover:bg-green-50 cursor-pointer text-sm border-b" onClick={() => handleSelectStaff(emp)}>
                        <span className="font-bold">{emp.ma_nv}</span> - {emp.ho_va_ten}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Ngày đánh giá</label>
                <input type="date" className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-green-500 outline-none" value={evalDate} onChange={(e) => setEvalDate(e.target.value)} />
              </div>
            </div>

            {/* Bảng câu hỏi */}
            <div className="space-y-6">
              {criteria.map((item) => (
                <div key={item.id} className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-100 px-4 py-2 border-b border-gray-200"><h3 className="font-bold text-gray-800">{item.id}. {item.title}</h3></div>
                  <div className="p-4 grid grid-cols-1 md:grid-cols-5 gap-4">
                    {item.options.map((opt) => (
                      <label 
                        key={opt.score}
                        className={`relative flex flex-col items-center p-3 rounded-lg border-2 cursor-pointer transition-all
                          ${scores[item.id]?.diem === opt.score ? 'border-green-500 bg-green-50 ring-1 ring-green-500' : 'border-gray-100 hover:border-gray-300 hover:bg-gray-50'}`}
                      >
                        <input type="radio" name={`crit-${item.id}`} className="mb-3 w-5 h-5 text-green-600 focus:ring-green-500" checked={scores[item.id]?.diem === opt.score} onChange={() => handleScoreChange(item.id, opt.score)} />
                        <span className="text-sm font-black text-green-700 mb-1">{opt.score} Điểm</span>
                        <span className="text-[11px] text-gray-600 text-center leading-tight font-medium">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                  {/* Hiển thị lý do tóm tắt bên dưới nếu có */}
                  {scores[item.id]?.ly_do && (
                    <div className="px-4 pb-3 text-[11px] text-red-500 italic">
                      ⚠️ Lý do: {scores[item.id].ly_do}
                      {(scores[item.id].anh || scores[item.id].anh_file) && <span> (Đã đính kèm ảnh)</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Tổng điểm & Nút lưu */}
            <div className="mt-8 flex items-center justify-between bg-gray-900 text-white p-6 rounded-xl shadow-inner">
              <div>
                <span className="text-gray-400 uppercase text-xs font-bold tracking-widest">Điểm Năng Lực</span>
                <div className={`text-4xl font-black ${(calculateTotal() / 5 || 0) < 4 ? 'text-red-500' : 'text-green-400'}`}>
                  {(calculateTotal() / 5 || 0).toFixed(1)} <span className="text-lg text-gray-500 ml-1">/ 5.0</span>
                </div>
              </div>
              <button disabled={isSaving} onClick={handleSubmit} className="bg-green-600 hover:bg-green-500 px-8 py-3 rounded-lg font-bold transition-transform active:scale-95 shadow-lg disabled:opacity-50">
                {isSaving ? "ĐANG LƯU KẾT QUẢ..." : "LƯU KẾT QUẢ ĐÁNH GIÁ"}
              </button>
            </div>
          </div>
        )}

        {/* ========================================================== */}
        {/* MÀN HÌNH 2: DANH SÁCH LỊCH SỬ */}
        {/* ========================================================== */}
        {activeTab === 'HISTORY_LIST' && (
          <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="font-black text-gray-700 uppercase">Danh sách bài đánh giá ({dept})</h3>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-gray-500">Lọc theo tháng:</span>
                <input type="month" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} className="border border-gray-300 p-2 rounded-md outline-none font-bold text-gray-700" />
              </div>
            </div>

            {isLoadingHistory ? (
              <div className="p-10 text-center text-gray-400 font-bold animate-pulse">Đang tải dữ liệu...</div>
            ) : historyList.length === 0 ? (
              <div className="p-10 text-center border-2 border-dashed border-gray-200 rounded-xl text-gray-400 font-bold bg-gray-50">Chưa có bài đánh giá nào của bộ phận trong tháng này.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {historyList.map((item) => (
                  <div key={item.name} onClick={() => viewHistoryDetail(item.name)} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-green-400 cursor-pointer transition-all group">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-black text-blue-700 uppercase group-hover:text-green-600 transition-colors">{item.ten_nv}</h4>
                        <p className="text-xs text-gray-500 font-bold">{item.ma_nv}</p>
                      </div>
                      <span className="bg-gray-100 text-gray-600 text-[10px] px-2 py-1 rounded font-bold">{item.ngay_dg}</span>
                    </div>
                    <div className="flex justify-between items-end border-t border-gray-100 pt-3 mt-2">
                      <span className="text-xs text-gray-400 uppercase font-bold">Điểm Trung Bình</span>
                      <span className={`text-xl font-black ${item.diem_tb < 4 ? 'text-red-500' : 'text-green-500'}`}>
                        {item.diem_tb} <span className="text-sm text-gray-400 font-bold">/ 5.0</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================== */}
        {/* MÀN HÌNH 3: CHI TIẾT BÀI THI (READ-ONLY FORM) */}
        {/* ========================================================== */}
        {activeTab === 'HISTORY_DETAIL' && selectedRecord && (
          <div className="animate-fade-in">
            <button onClick={() => setActiveTab('HISTORY_LIST')} className="mb-4 text-blue-600 font-bold text-sm flex items-center gap-1 hover:underline">
               ← Quay lại danh sách
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 bg-blue-50 p-4 rounded-lg border border-blue-100">
              <div><label className="block text-sm font-bold text-gray-500 mb-1">Nhân viên được đánh giá</label><div className="text-lg font-black text-blue-800 uppercase">{selectedRecord.ten_nv} <span className="text-sm font-bold text-blue-500">({selectedRecord.ma_nv})</span></div></div>
              <div><label className="block text-sm font-bold text-gray-500 mb-1">Ngày thực hiện đánh giá</label><div className="text-lg font-black text-gray-800">{selectedRecord.ngay_dg}</div></div>
            </div>

            <div className="space-y-6">
              {criteria.map((item, index) => {
                const recordData = selectedRecord.cham_diem?.[index]; 
                const isBadScore = recordData?.diem <= 3;

                return (
                  <div key={item.id} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-100 px-4 py-2 border-b border-gray-200"><h3 className="font-bold text-gray-800">{item.id}. {item.title}</h3></div>
                    <div className="p-4 grid grid-cols-1 md:grid-cols-5 gap-4">
                      {item.options.map((opt) => {
                        const isSelected = recordData?.diem === opt.score;
                        let labelClass = "border-gray-100 opacity-50"; 
                        if (isSelected) {
                          if (isBadScore) {
                            labelClass = "border-red-500 bg-red-50 ring-2 ring-red-500 scale-105 shadow-md cursor-pointer hover:bg-red-100";
                          } else {
                            labelClass = "border-green-500 bg-green-50 ring-2 ring-green-500 scale-105 shadow-md";
                          }
                        }

                        return (
                          <div 
                            key={opt.score}
                            onClick={() => {
                               if(isSelected && isBadScore) {
                                  setViewReasonModal({ isOpen: true, title: item.title, score: recordData.diem, ly_do: recordData.ly_do, anh: recordData.anh });
                               }
                            }}
                            className={`relative flex flex-col items-center p-3 rounded-lg border-2 transition-all ${labelClass}`}
                          >
                            <div className={`text-xl font-black mb-1 ${isSelected ? (isBadScore ? 'text-red-600' : 'text-green-700') : 'text-gray-400'}`}>{opt.score} Điểm</div>
                            <span className="text-[11px] text-gray-600 text-center leading-tight font-medium">{opt.label}</span>
                            
                            {isSelected && isBadScore && (
                               <div className="absolute -top-3 right-0 bg-red-500 text-white text-[9px] px-2 py-0.5 rounded-full font-black animate-pulse shadow-sm">BẤM XEM LỖI</div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-8 flex items-center justify-between bg-gray-900 text-white p-6 rounded-xl shadow-inner">
              <div>
                <span className="text-gray-400 uppercase text-xs font-bold tracking-widest">ĐIỂM NĂNG LỰC</span>
                <div className={`text-4xl font-black ${selectedRecord.diem_tb < 4 ? 'text-red-500' : 'text-green-400'}`}>
                  {selectedRecord.diem_tb} <span className="text-lg text-gray-500 ml-1">/ 5.0</span>
                </div>
              </div>
              <button onClick={() => {
                setActiveTab('HISTORY_LIST');
                // Cuộn lên khi quay lại danh sách
                if (topRef.current) topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }} className="bg-gray-700 hover:bg-gray-600 px-8 py-3 rounded-lg font-bold transition-transform shadow-lg">QUAY LẠI DANH SÁCH</button>
            </div>
          </div>
        )}

      </div>

      {/* ========================================================== */}
      {/* CÁC MODALS NẰM CHỒNG LÊN TRÊN */}
      {/* ========================================================== */}

      {/* 1. MODAL NHẬP LÝ DO & ẢNH (TRONG MÀN HÌNH FORM) */}
      {detailModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md flex flex-col overflow-hidden">
            <div className="bg-red-600 text-white px-4 py-3 flex justify-between items-center">
              <h3 className="font-bold text-sm">Bổ sung thông tin (Mức {detailModal.score} điểm)</h3>
              <button onClick={() => setDetailModal(prev => ({...prev, isOpen: false}))} className="text-white/70 hover:text-white text-xl">&times;</button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Lý do / Vấn đề phát hiện <span className="text-red-500">*</span></label>
                <textarea 
                  value={detailModal.ly_do} 
                  onChange={e => setDetailModal(prev => ({...prev, ly_do: e.target.value}))} 
                  className="w-full border border-gray-300 rounded p-2 text-sm outline-none focus:border-red-500" 
                  rows={3} 
                  placeholder="Mô tả cụ thể vi phạm..."
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Đính kèm ảnh chứng minh</label>
                <input 
                  type="file" 
                  accept="image/*"
                  capture="environment"
                  onChange={e => setDetailModal(prev => ({...prev, anh_file: e.target.files[0]}))} 
                  className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-black file:bg-red-50 file:text-red-700 hover:file:bg-red-100" 
                />
                {(detailModal.anh || detailModal.anh_file) && (
                  <span className="text-[10px] text-green-600 italic mt-2 block font-bold">
                    ✓ Đã chọn / Đã có ảnh đính kèm
                  </span>
                )}
              </div>
            </div>
            <div className="p-4 border-t bg-gray-50 flex gap-2">
              <button onClick={() => setDetailModal(prev => ({...prev, isOpen: false}))} className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-300">HỦY</button>
              <button onClick={saveDetailModal} className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-bold hover:bg-red-700 shadow">XÁC NHẬN LƯU</button>
            </div>
          </div>
        </div>
      )}

      {/* 2. MODAL XEM LÝ DO (TRONG MÀN HÌNH LỊCH SỬ) */}
      {viewReasonModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden">
            <div className="bg-red-50 border-b border-red-100 p-4 flex justify-between items-start">
               <div>
                 <span className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded font-black tracking-widest uppercase mb-1 inline-block">Mức {viewReasonModal.score} Điểm</span>
                 <h3 className="font-bold text-sm text-red-900 leading-tight">{viewReasonModal.title}</h3>
               </div>
               <button onClick={() => setViewReasonModal(prev => ({...prev, isOpen: false}))} className="text-red-400 hover:text-red-700 text-2xl leading-none">&times;</button>
            </div>
            <div className="p-4 space-y-4">
              <div className="bg-gray-50 p-3 rounded border border-gray-200">
                <p className="text-xs font-bold text-gray-500 uppercase mb-1">Ghi chú / Lý do vi phạm:</p>
                <p className="text-sm font-medium text-gray-800 italic">{viewReasonModal.ly_do || "Không có ghi chú"}</p>
              </div>
              
              {viewReasonModal.anh && (
                <div>
                   <p className="text-xs font-bold text-gray-500 uppercase mb-1">Ảnh đính kèm:</p>
                   <div className="border border-gray-200 rounded overflow-hidden bg-gray-100 flex items-center justify-center h-48 relative">
                      <SecureImage path={viewReasonModal.anh} apiToken={TOKEN} />
                   </div>
                </div>
              )}

            </div>
            <div className="p-3 bg-gray-100 text-right">
               <button onClick={() => setViewReasonModal(prev => ({...prev, isOpen: false}))} className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded text-sm font-bold hover:bg-gray-50">Đóng lại</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default DanhGiaNangLuc;