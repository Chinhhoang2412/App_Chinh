import React, { useState, useEffect, useRef } from 'react';
import LichSuDanhGiaNangLuc from './LichSuDanhGiaNangLuc'; // 🟢 Đã import Lịch Sử

// --- CẤU HÌNH API FRAPPE ---
const FRAPPE_URL = 'https://apps.htmp.vn:444';
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948"; 
const HEADERS = {
  'Authorization': TOKEN,
  'Content-Type': 'application/json'
};

// Hàm hỗ trợ loại bỏ dấu tiếng Việt để tìm kiếm dễ hơn
const removeAccents = (str) => {
  if (!str) return '';
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
};

const DanhGiaNangLuc = () => {
  const topRef = useRef(null);

  // --- QUẢN LÝ TAB (FORM / HISTORY) ---
  const [activeTab, setActiveTab] = useState('FORM');
  const [filterYear, setFilterYear] = useState(new Date().getFullYear().toString());

  // --- THÔNG TIN NGƯỜI CHẤM ---
  const [evaluatorCode, setEvaluatorCode] = useState("");
  const [evaluatorName, setEvaluatorName] = useState("");
  const [userDept, setUserDept] = useState(""); 
  
  // --- THÔNG TIN NGƯỜI ĐƯỢC CHẤM & GỢI Ý TÌM KIẾM ---
  const [employees, setEmployees] = useState([]);
  const [targetNV, setTargetNV] = useState({ ma_nv: '', ten_nv: '', bp_nv: '' });
  
  // State quản lý thanh tìm kiếm
  const [searchText, setSearchText] = useState("");
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [evalDate, setEvalDate] = useState(new Date().toISOString().split('T')[0]);

  // --- STATE LƯU TRỮ TIÊU CHÍ ---
  const [criteriaData, setCriteriaData] = useState([]);
  const [isLoadingCriteria, setIsLoadingCriteria] = useState(true);
  const [expandedGroups, setExpandedGroups] = useState({});

  // --- DATA ĐÁNH GIÁ ---
  const [scores, setScores] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  
  // Modal NG
  const [detailModal, setDetailModal] = useState({ isOpen: false, itemIndex: null, score: null, optText: '', ly_do: '', han_xl: '', anh_file: null, anh: '' });

  // 1. LẤY THÔNG TIN NGƯỜI DÙNG TỪ LOCALSTORAGE VÀ DANH SÁCH NV
  useEffect(() => {
    const stored = localStorage.getItem('employee');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setEvaluatorCode(parsed.ma_nv || parsed.manv || "HCNS");
        setEvaluatorName(parsed.ho_va_ten || parsed.ten_nv || "User");
        setUserDept(parsed.bo_phan || parsed.phong_ban || "HCNS");
      } catch(e) { console.error(e); }
    }

    const fetchEmployees = async () => {
      try {
        const res = await fetch('https://ungdung.htmp.vn/api/dsnvall');
        const data = await res.json();
        setEmployees(data);
      } catch (error) { console.error("Lỗi tải DSNV", error); }
    };
    fetchEmployees();
  }, []);

  // 2. TẢI CẤU TRÚC ĐÁNH GIÁ TỪ FRAPPE DOCTYPE
  useEffect(() => {
    const fetchCriteriaData = async () => {
      setIsLoadingCriteria(true);
      try {
        const listRes = await fetch(`${FRAPPE_URL}/api/resource/Danh%20gia%205S%20hang%20ngay?limit_page_length=100`, { headers: HEADERS });
        const listData = await listRes.json();
        
        let parsedCriteria = [];
        let indexCounter = 0;
        const initialExpanded = {};

        if (listData.data && listData.data.length > 0) {
          const detailPromises = listData.data.map(doc => 
            fetch(`${FRAPPE_URL}/api/resource/Danh%20gia%205S%20hang%20ngay/${doc.name}`, { headers: HEADERS }).then(res => res.json())
          );
          const details = await Promise.all(detailPromises);
          
          details.forEach(detailDoc => {
            const docData = detailDoc.data;
            let options = [];
            
            if (docData.bang_ct && docData.bang_ct.length > 0) {
              options = docData.bang_ct.map(ct => ({
                score: ct.diem,
                text: ct.chi_tiet 
              })).sort((a, b) => a.score - b.score);
            }

            parsedCriteria.push({
              originalIndex: indexCounter++,
              giai_doan: docData.giai_doan || "Chung",
              vai_tro: docData.vai_tro || "Không xác định",
              options: options
            });

            initialExpanded[docData.giai_doan || "Chung"] = true;
          });
          
          setCriteriaData(parsedCriteria);
          setExpandedGroups(initialExpanded);
        }
      } catch (error) {
        console.error("Lỗi tải tiêu chí:", error);
      } finally {
        setIsLoadingCriteria(false);
      }
    };
    fetchCriteriaData();
  }, []);

  // 3. XỬ LÝ NHẬP VÀ GỢI Ý NHÂN VIÊN
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchText(value);

    if (targetNV.ma_nv) {
      setTargetNV({ ma_nv: '', ten_nv: '', bp_nv: '' });
    }

    if (value.trim() === '') {
      setShowSuggestions(false);
      setFilteredEmployees([]);
      return;
    }

    const searchValClean = removeAccents(value);
    const filtered = employees.filter(emp => {
      const matchMa = emp.manv.toLowerCase().includes(value.toLowerCase());
      const matchTen = removeAccents(emp.hovaten).includes(searchValClean);
      return matchMa || matchTen;
    });

    setFilteredEmployees(filtered);
    setShowSuggestions(true);
  };

  const handleSelectEmployee = (emp) => {
    setTargetNV({
      ma_nv: emp.manv,
      ten_nv: emp.hovaten,
      bp_nv: emp.bophan
    });
    setSearchText(emp.manv); 
    setShowSuggestions(false);
  };

  const handleBlur = () => {
    setTimeout(() => setShowSuggestions(false), 200);
  };

  const toggleGroup = (groupName) => setExpandedGroups(prev => ({ ...prev, [groupName]: !prev[groupName] }));

  // 4. TÍNH ĐIỂM TRUNG BÌNH & XỬ LÝ CHỌN ĐIỂM
  const calculateTotal = () => {
    const values = Object.values(scores).map(s => s?.diem).filter(d => typeof d === 'number');
    if (values.length === 0) return "0.0";
    const sum = values.reduce((a, b) => a + b, 0);
    // 🟢 Cập nhật Logic: Chia trung bình
    return (sum / values.length).toFixed(1); 
  };

  const handleScoreChange = (index, opt) => {
    if (scores[index]?.diem === opt.score) {
      setScores(prev => {
        const newScores = { ...prev };
        delete newScores[index];
        return newScores;
      });
      return;
    }

    if (opt.score <= 3) {
      setDetailModal({
        isOpen: true, itemIndex: index, score: opt.score, optText: opt.text,
        ly_do: scores[index]?.ly_do || '', han_xl: scores[index]?.han_xl || '',
        anh: scores[index]?.anh || '', anh_file: scores[index]?.anh_file || null
      });
    } else {
      setScores(prev => ({ 
        ...prev, 
        [index]: { diem: opt.score, chi_tiet_chon: opt.text, danh_gia: 'OK', ly_do: '', han_xl: '', anh: '', anh_file: null } 
      }));
    }
  };

  const saveDetailModal = () => {
    if (!detailModal.ly_do.trim()) return alert("Vui lòng nhập lý do NG!");

    setScores(prev => ({
      ...prev, [detailModal.itemIndex]: {
        diem: detailModal.score, chi_tiet_chon: detailModal.optText, danh_gia: "NG", 
        ly_do: detailModal.ly_do, han_xl: detailModal.han_xl, 
        anh: detailModal.anh, anh_file: detailModal.anh_file
      }
    }));
    setDetailModal({ isOpen: false, itemIndex: null, score: null, optText: '', ly_do: '', han_xl: '', anh: '', anh_file: null });
  };

  // 5. UPLOAD ẢNH & SUBMIT
  const uploadImageFrappe = async (file) => {
    const uploadData = new FormData();
    uploadData.append('file', file, file.name);
    uploadData.append('is_private', 0);
    const res = await fetch(`${FRAPPE_URL}/api/method/upload_file`, { method: 'POST', headers: { 'Authorization': TOKEN }, body: uploadData });
    const data = await res.json();
    return data.message.file_url;
  };

  const handleSubmit = async () => {
    if (!targetNV.ma_nv || !targetNV.ten_nv) return alert("Vui lòng nhập hoặc chọn Mã/Tên NV hợp lệ để đánh giá!");
    if (Object.keys(scores).length < criteriaData.length && criteriaData.length > 0) {
      const confirmSave = window.confirm(`Bạn mới chấm ${Object.keys(scores).length}/${criteriaData.length} tiêu chí. Bạn có chắc chắn muốn lưu phiếu dang dở không?`);
      if (!confirmSave) return;
    }

    setIsSaving(true);
    try {
      const table_bgcn = [];
      for (const item of criteriaData) {
        const rowScore = scores[item.originalIndex];
        if (!rowScore) continue;
        
        let finalImgUrl = rowScore.anh || "";
        if (rowScore.anh_file) {
          finalImgUrl = await uploadImageFrappe(rowScore.anh_file);
        }

        table_bgcn.push({
          hang_muc: item.giai_doan,
          vi_tri_kiem_tra: item.vai_tro,
          khoan_muc: rowScore.chi_tiet_chon,
          diem: rowScore.diem,
          danh_gia: rowScore.danh_gia,
          anh_vde: finalImgUrl,
          ld_ng: rowScore.ly_do,
          han_xl: rowScore.han_xl
        });
      }

      // Xác định trạng thái tự động dựa trên có lỗi NG hay không
      const danhSachDiem = Object.values(scores).map(s => s.diem);
      const coLoiNG = danhSachDiem.some(diem => diem <= 3);
      const trangThai = coLoiNG ? "Chờ nhân viên xử lý" : "Đã hoàn thành";

      const payload = {
        ngay: evalDate,
        ma_ld: evaluatorCode, 
        ten_ld: evaluatorName, 
        bp_ld: userDept, 
        ma_nv: targetNV.ma_nv,
        ten_nv: targetNV.ten_nv,
        bp_nv: targetNV.bp_nv,
        diem: parseFloat(calculateTotal()), 
        trang_thai: trangThai,
        table_bgcn: table_bgcn
      };

      const response = await fetch(`${FRAPPE_URL}/api/resource/QL%20Danh%20gia%205S%20hang%20ngay`, {
        method: 'POST', headers: HEADERS, body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert("Lưu phiếu đánh giá thành công!");
        setScores({}); 
        setTargetNV({ ma_nv: '', ten_nv: '', bp_nv: '' });
        setSearchText(''); 
        setActiveTab('HISTORY'); // Lưu xong tự nhảy sang tab lịch sử
        if (topRef.current) topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        const errData = await response.json();
        alert("Lỗi server: " + JSON.stringify(errData));
      }
    } catch (error) { alert("Lỗi: " + error.message); } finally { setIsSaving(false); }
  };

  // NHÓM DỮ LIỆU ĐỂ RENDER
  const groupedArray = [];
  const groupMap = new Map();
  criteriaData.forEach((item) => {
    const groupName = item.giai_doan;
    if (!groupMap.has(groupName)) {
      groupMap.set(groupName, []);
      groupedArray.push(groupName); 
    }
    groupMap.get(groupName).push(item);
  });

  return (
    <div ref={topRef} className="max-w-[1600px] mx-auto bg-gray-100 rounded-xl shadow-lg border border-gray-300 overflow-hidden relative font-sans text-gray-900">
      
      {/* HEADER TỔNG */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 p-4 md:p-5 text-white flex flex-col md:flex-row md:justify-between items-start md:items-center gap-3 shrink-0 shadow-md z-20 sticky top-0">
        <div>
          <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight mb-2">
            {activeTab === 'HISTORY' ? "Lịch Sử Đánh Giá Năng Lực" : "Đánh Giá Năng Lực / 10 Phút Hằng Ngày"}
          </h2>
          
          {activeTab === 'FORM' && (
            <div className="opacity-95 text-sm flex flex-col gap-2 bg-white/10 p-3 rounded-lg border border-white/20">
              <div className="flex items-center gap-2">
                <span className="font-bold">Ngày:</span>
                <input type="date" value={evalDate} onChange={e => setEvalDate(e.target.value)} className="bg-white text-gray-900 rounded px-2 py-0.5 text-xs font-bold outline-none"/>
              </div>
              
              <div className="flex flex-wrap items-center gap-2 font-bold text-blue-100 relative">
                Người được chấm:
                <div className="relative ml-1">
                  <input 
                    type="text" 
                    placeholder="Gõ mã hoặc tên NV..."
                    value={searchText} 
                    onChange={handleSearchChange}
                    onBlur={handleBlur}
                    onFocus={() => { if (searchText) setShowSuggestions(true); }}
                    className="w-48 md:w-60 border border-blue-400 bg-white text-blue-900 rounded px-2 py-0.5 text-xs font-black outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                  
                  {showSuggestions && filteredEmployees.length > 0 && (
                    <div className="absolute top-full left-0 mt-1 w-full md:w-72 bg-white border border-gray-300 rounded shadow-xl max-h-56 overflow-y-auto z-50">
                      {filteredEmployees.map(emp => (
                        <div 
                          key={emp.manv}
                          onMouseDown={() => handleSelectEmployee(emp)} 
                          className="px-3 py-2 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-none transition-colors"
                        >
                          <div className="text-sm font-black text-blue-900">{emp.hovaten}</div>
                          <div className="text-[11px] font-bold text-gray-600 uppercase tracking-wider">{emp.manv} - {emp.bophan}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {targetNV.ten_nv && (
                  <span className="bg-yellow-400 text-blue-900 px-2 py-0.5 rounded text-xs font-black uppercase tracking-wider ml-1 mt-1 md:mt-0">
                    {targetNV.ten_nv} - {targetNV.bp_nv}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 items-center mt-2 md:mt-0">
            {activeTab === 'FORM' && (
              <div className="bg-white px-4 py-1.5 rounded-lg border border-yellow-400 text-center shadow-sm">
                  <span className="block text-[10px] uppercase font-black tracking-widest text-blue-900">Điểm TB</span>
                  <span className="text-2xl font-black text-blue-700 leading-none">{calculateTotal()}</span>
              </div>
            )}

            {/* BỘ LỌC NĂM (Chỉ hiện ở Tab Lịch Sử) */}
            {activeTab === 'HISTORY' && (
              <div className="flex items-center gap-2 bg-white/20 px-3 py-1.5 rounded-lg border border-white/50 shadow-inner">
                  <span className="text-xs font-black uppercase text-blue-100 hidden sm:inline">Năm:</span>
                  <select 
                      value={filterYear} 
                      onChange={(e) => setFilterYear(e.target.value)}
                      className="bg-transparent text-yellow-400 font-black text-base outline-none cursor-pointer"
                  >
                      {[...Array(5)].map((_, i) => {
                          const y = new Date().getFullYear() - i;
                          return <option key={y} value={y} className="text-gray-900">{y}</option>
                      })}
                  </select>
              </div>
            )}

            {/* NÚT CHUYỂN TAB */}
            {activeTab === 'FORM' ? (
              <button onClick={() => setActiveTab('HISTORY')} className="bg-white/20 hover:bg-white/40 px-4 py-2 rounded-lg text-sm font-black border border-white/50 transition-all flex items-center gap-2">
                🕒 LỊCH SỬ
              </button>
            ) : (
              <button onClick={() => setActiveTab('FORM')} className="bg-yellow-400 text-blue-900 px-5 py-2.5 rounded-lg text-sm font-black shadow-md hover:bg-yellow-300 border border-yellow-500 transition-all uppercase shrink-0">
                + Chấm điểm
              </button>
            )}
        </div>
      </div>

      <div className="p-3 md:p-5 bg-gray-200 pb-8 min-h-screen">
        
        {/* ===================== TAB FORM CHẤM ĐIỂM ===================== */}
        {activeTab === 'FORM' && (
          <div className="animate-fade-in space-y-4">
            {isLoadingCriteria ? (
                <div className="flex flex-col items-center justify-center p-16 bg-white rounded-lg border border-gray-300 shadow-sm">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
                    <p className="font-black text-blue-900 text-sm uppercase tracking-widest">Đang tải biểu mẫu đánh giá...</p>
                </div>
            ) : criteriaData.length === 0 ? (
                <div className="p-8 text-center border border-red-400 rounded-lg text-red-700 bg-red-50 font-black text-base">
                    Chưa có dữ liệu tiêu chí. Vui lòng kiểm tra lại cấu hình Doctype.
                </div>
            ) : (
                <>
                {groupedArray.map((groupName, gIdx) => {
                    const items = groupMap.get(groupName);
                    const isExpanded = expandedGroups[groupName];

                    return (
                        <div key={gIdx} className="bg-white border border-gray-300 rounded-xl overflow-hidden shadow-sm mb-5">
                            <div 
                                onClick={() => toggleGroup(groupName)}
                                className="bg-blue-100 hover:bg-blue-200 cursor-pointer px-4 md:px-5 py-3 flex justify-between items-center transition-colors border-b border-gray-300"
                            >
                                <h3 className="font-black text-blue-900 uppercase text-base">Giai đoạn: {groupName}</h3>
                                <span className="text-blue-900 text-2xl font-black leading-none">{isExpanded ? '−' : '+'}</span>
                            </div>
                            
                            {isExpanded && (
                                <div className="flex flex-col">
                                    <div className="hidden lg:flex bg-gray-50 border-b border-gray-200 text-[11px] font-black text-gray-500 uppercase tracking-widest">
                                        <div className="w-1/3 p-4 border-r border-gray-200 flex items-center">Nội dung đánh giá</div>
                                        <div className="w-2/3 flex">
                                            <div className="flex-1 p-3 text-center border-r border-gray-200">1 Điểm</div>
                                            <div className="flex-1 p-3 text-center border-r border-gray-200">2 Điểm</div>
                                            <div className="flex-1 p-3 text-center border-r border-gray-200">3 Điểm</div>
                                            <div className="flex-1 p-3 text-center border-r border-gray-200">4 Điểm</div>
                                            <div className="flex-1 p-3 text-center">5 Điểm</div>
                                        </div>
                                    </div>

                                    {items.map((item) => {
                                        const idx = item.originalIndex;
                                        const currentScoreObj = scores[idx];
                                        const isNG = currentScoreObj && currentScoreObj.diem <= 3;

                                        return (
                                            <div key={idx} className={`flex flex-col lg:flex-row border-b border-gray-200 transition-colors ${isNG ? 'bg-red-50' : 'bg-white hover:bg-blue-50/30'}`}>
                                                
                                                <div className="w-full lg:w-1/3 p-4 lg:border-r border-gray-200 flex flex-col justify-center gap-2">
                                                    <div>
                                                        <span className="inline-block text-[10px] font-black text-gray-600 uppercase bg-gray-200 px-2 py-0.5 rounded mr-2 mb-1">Vai trò / Yêu cầu</span>
                                                        <span className="text-sm font-black text-gray-900 block">{item.vai_tro}</span>
                                                    </div>
                                                    
                                                    {currentScoreObj && isNG && currentScoreObj.ly_do && (
                                                        <div className="mt-2 bg-white/60 p-2.5 rounded border border-red-300 shadow-sm text-xs text-red-800 flex flex-col gap-1">
                                                            <span className="font-black">⚠️ Lỗi: {currentScoreObj.ly_do}</span>
                                                            {currentScoreObj.han_xl && <span className="font-semibold text-gray-600">🕒 Hạn XL: {currentScoreObj.han_xl}</span>}
                                                            {currentScoreObj.anh_file && <span className="italic text-blue-600 text-[10px] underline">Đã đính kèm ảnh</span>}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="w-full lg:w-2/3 p-3 lg:p-0 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 lg:gap-0 bg-gray-50 lg:bg-transparent">
                                                    {item.options.map((opt) => {
                                                        const isSelected = currentScoreObj?.diem === opt.score;
                                                        
                                                        let cardStyle = "border-gray-300 bg-white hover:bg-blue-50 cursor-pointer lg:border-r lg:border-t-0 lg:border-b-0 lg:border-l-0 border lg:rounded-none rounded-lg";
                                                        if (isSelected) {
                                                            if (opt.score <= 3) cardStyle = "border-red-500 bg-red-100 text-red-900 shadow-[inset_0px_0px_0px_2px_#ef4444] lg:border-r lg:rounded-none rounded-lg relative z-10";
                                                            else cardStyle = "border-green-500 bg-green-100 text-green-900 shadow-[inset_0px_0px_0px_2px_#22c55e] lg:border-r lg:rounded-none rounded-lg relative z-10";
                                                        }

                                                        return (
                                                            <div 
                                                                key={opt.score}
                                                                onClick={() => handleScoreChange(idx, opt)}
                                                                className={`p-3 lg:p-4 transition-all duration-200 flex flex-col items-center justify-start ${cardStyle}`}
                                                            >
                                                                <div className={`lg:hidden text-center font-black text-sm mb-1 pb-1 border-b w-full ${isSelected ? (opt.score <= 3 ? 'border-red-300' : 'border-green-300') : 'border-gray-200'}`}>
                                                                    {opt.score} ĐIỂM
                                                                </div>
                                                                <p className={`text-[11px] lg:text-xs leading-snug text-center ${isSelected ? 'font-black' : 'font-medium text-gray-600'}`}>
                                                                    {opt.text}
                                                                </p>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}

                <div className="pt-6 flex flex-col md:flex-row justify-between items-center gap-4 sticky bottom-4 z-30">
                    <div className="bg-white px-6 py-4 rounded-xl border-2 border-yellow-400 shadow-xl w-full md:w-auto flex items-center justify-center gap-3">
                        <span className="block text-xs uppercase font-black tracking-widest text-blue-900">Điểm Trung Bình</span>
                        <span className="text-4xl font-black text-blue-700 leading-none">{calculateTotal()} <span className="text-xl text-gray-400">/ 5.0</span></span>
                    </div>

                    <button disabled={isSaving} onClick={handleSubmit} className="w-full md:w-auto bg-green-700 hover:bg-green-800 text-white font-black text-lg md:text-xl px-10 md:px-16 py-4 md:py-5 rounded-xl shadow-xl transition-transform active:scale-95 uppercase tracking-widest disabled:opacity-50 border-2 border-green-800 flex items-center justify-center">
                        {isSaving ? "ĐANG LƯU..." : "LƯU KẾT QUẢ"}
                    </button>
                </div>
                </>
            )}
          </div>
        )}

        {/* ===================== TAB HISTORY ===================== */}
        {activeTab === 'HISTORY' && (
          // 🟢 Đã gọi Component Lịch sử vào đây
          <LichSuDanhGiaNangLuc filterYear={filterYear} />
        )}

      </div>

      {/* --- MODAL BÁO LỖI NG --- */}
      {detailModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 border-2 border-red-600">
            <div className="bg-red-600 text-white px-5 py-4 flex justify-between items-center">
              <h3 className="font-black text-base uppercase tracking-wider">Báo cáo vấn đề NG (Mức {detailModal.score} điểm)</h3>
              <button onClick={() => setDetailModal(prev => ({...prev, isOpen: false}))} className="text-white hover:text-red-200 text-3xl leading-none">&times;</button>
            </div>
            <div className="p-5 space-y-5">
              <div className="bg-red-50 p-3 rounded-lg border border-red-200 max-h-24 overflow-y-auto">
                <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">Yêu cầu chưa đạt</p>
                <p className="text-sm font-black text-red-900 mt-1">{detailModal.optText}</p>
              </div>
              
              <div>
                <label className="block text-[11px] font-black text-gray-700 uppercase tracking-widest mb-1.5">Mô tả vi phạm thực tế <span className="text-red-600 text-base">*</span></label>
                <textarea 
                  value={detailModal.ly_do} onChange={e => setDetailModal(prev => ({...prev, ly_do: e.target.value}))} 
                  className="w-full border border-gray-400 rounded-lg p-3 text-sm font-bold outline-none focus:border-red-500 focus:ring-1 focus:ring-red-200 transition-all text-gray-900" 
                  rows={3} placeholder="Mô tả cụ thể vấn đề vì sao không đạt..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-black text-gray-700 uppercase tracking-widest mb-1.5">Hạn xử lý (Date)</label>
                  <input 
                    type="date" 
                    value={detailModal.han_xl} 
                    onChange={e => setDetailModal(prev => ({...prev, han_xl: e.target.value}))} 
                    className="w-full border border-gray-400 rounded-lg p-2.5 text-sm font-bold outline-none focus:border-red-500 focus:ring-1 focus:ring-red-200 transition-all text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-gray-700 uppercase tracking-widest mb-1.5">Ảnh chứng minh (Nếu có)</label>
                  <input 
                    type="file" 
                    accept="image/*" capture="environment" 
                    onChange={e => setDetailModal(prev => ({...prev, anh_file: e.target.files[0]}))} 
                    className="block w-full text-xs font-bold text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-red-200 file:text-[10px] file:font-black file:uppercase file:bg-red-50 file:text-red-700 hover:file:bg-red-100 cursor-pointer transition-colors" 
                  />
                </div>
              </div>

            </div>
            <div className="p-4 border-t border-gray-200 bg-gray-100 flex gap-3">
              <button onClick={() => setDetailModal(prev => ({...prev, isOpen: false}))} className="flex-1 py-3 bg-white border border-gray-400 text-gray-800 rounded-lg text-sm font-black uppercase tracking-widest hover:bg-gray-200 transition-colors">BỎ QUA</button>
              <button onClick={saveDetailModal} className="flex-[2] py-3 bg-red-600 text-white rounded-lg text-sm font-black uppercase tracking-widest hover:bg-red-700 shadow-md border border-red-800 transition-colors">LƯU LỖI NÀY</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default DanhGiaNangLuc;