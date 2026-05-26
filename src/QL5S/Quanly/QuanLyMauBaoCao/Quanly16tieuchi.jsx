import React, { useState, useEffect, useRef } from 'react';
import LichSuQuanly16tieuchi from './LichSuQuanly16tieuchi';

// --- CẤU HÌNH API ---
const API_URL = "https://apps.htmp.vn:444/api/resource/QL cham diem 16 tieu chi";
const GET_DATA_API_URL = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_16_tieu_chi_data";
const PIC_API_URL = "https://apps.htmp.vn:444/api/resource/Quan ly PIC 16 tieu chi";
const UPLOAD_TEMP_URL = "https://apps.htmp.vn:445/api/upload-temp-kaizen";
const COMMIT_IMAGE_URL = "https://apps.htmp.vn:445/api/commit-kaizen-image";
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

// --- CẤU HÌNH QUYỀN ADMIN ---
const ADMIN_ID = "HP3804";

const Quanly16tieuchi = () => {
  const topRef = useRef(null);
  
  const [activeTab, setActiveTab] = useState('HISTORY');

  // --- THÔNG TIN NGƯỜI CHẤM ---
  const [evaluatorCode, setEvaluatorCode] = useState("");
  const [evaluatorName, setEvaluatorName] = useState("");
  const [userDept, setUserDept] = useState(""); 
  
  // --- THÔNG TIN BỘ PHẬN & PIC TỪ API ---
  const [picData, setPicData] = useState([]); // Chứa toàn bộ data từ API PIC
  const [departmentsList, setDepartmentsList] = useState([]); // Danh sách bộ phận duy nhất
  const [targetDept, setTargetDept] = useState("");
  const [availableZones, setAvailableZones] = useState([]); // Danh sách zone của bộ phận đang chọn
  const [selectedZone, setSelectedZone] = useState("");
  const [picInfo, setPicInfo] = useState({ ma_nv: "", ten_tbp: "", bo_phan: "", ma_pic: "", ten_pic: "", zone: "" });

  const [evalDate] = useState(new Date().toISOString().split('T')[0]);
  
  // LỌC THEO NĂM (Mặc định năm hiện tại)
  const [filterYear, setFilterYear] = useState(new Date().getFullYear().toString());

  // --- STATE LƯU TRỮ TIÊU CHÍ ---
  const [criteriaData, setCriteriaData] = useState([]);
  const [isLoadingCriteria, setIsLoadingCriteria] = useState(true);
  const [expandedGroups, setExpandedGroups] = useState({});

  // --- DATA ĐÁNH GIÁ ---
  const [scores, setScores] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  
  const [detailModal, setDetailModal] = useState({ isOpen: false, itemIndex: null, score: null, ly_do: '', anh_file: null, anh: '' });

  // 1. LẤY THÔNG TIN NGƯỜI DÙNG TỪ LOCALSTORAGE
  useEffect(() => {
    const stored = localStorage.getItem('employee');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const maNv = parsed.ma_nv || parsed.manv || "";
        const dept = parsed.bo_phan || parsed.phong_ban || "";
        
        setEvaluatorCode(maNv);
        setEvaluatorName(parsed.ho_va_ten || parsed.ten_nv || "User");
        setUserDept(dept);

      } catch(e) { console.error(e); }
    }
  }, []);

  // 1.5 LẤY DANH SÁCH BỘ PHẬN VÀ PIC
  useEffect(() => {
    const fetchPICData = async () => {
      try {
        const res = await fetch(`${PIC_API_URL}?fields=["ma_nv","ten_tbp","bo_phan","ma_pic","ten_pic","zone"]&limit_page_length=1000`, { 
            headers: { 'Authorization': TOKEN } 
        });
        if (res.ok) {
            const data = await res.json();
            const records = data.data || [];
            setPicData(records);
            
            // Lấy danh sách bộ phận unique không bị null/rỗng
            const depts = [...new Set(records.map(item => item.bo_phan).filter(Boolean))];
            setDepartmentsList(depts);
            
            if (depts.length > 0) {
                // Set bộ phận đầu tiên làm mặc định
                handleDeptChange(depts[0], records);
            }
        }
      } catch (err) {
        console.error("Lỗi lấy danh sách PIC:", err);
      }
    };
    fetchPICData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hàm xử lý khi đổi bộ phận
  const handleDeptChange = (deptName, dataList = picData) => {
      setTargetDept(deptName);
      const deptRecords = dataList.filter(item => item.bo_phan === deptName);
      
      // Lấy danh sách zone của bộ phận này
      const zones = [...new Set(deptRecords.map(item => item.zone).filter(Boolean))];
      setAvailableZones(zones);
      
      // Mặc định TBP của bộ phận (cùng bộ phận sẽ cùng TBP)
      const tbpCode = deptRecords[0]?.ma_nv || "";
      const tbpName = deptRecords[0]?.ten_tbp || "";

      if (zones.length > 1) {
          // Nếu có nhiều zone => reset zone và PIC, yêu cầu người dùng chọn
          setSelectedZone("");
          setPicInfo({ ma_nv: tbpCode, ten_tbp: tbpName, bo_phan: deptName, ma_pic: "", ten_pic: "", zone: "" });
      } else {
          // Có 1 zone hoặc không có zone (null)
          const z = zones[0] || "";
          setSelectedZone(z);
          const record = deptRecords[0] || {};
          setPicInfo({
              ma_nv: tbpCode,
              ten_tbp: tbpName,
              bo_phan: deptName,
              ma_pic: record.ma_pic || "",
              ten_pic: record.ten_pic || "",
              zone: record.zone || ""
          });
      }
  };

  // Hàm xử lý khi đổi Zone
  const handleZoneChange = (zoneName) => {
      setSelectedZone(zoneName);
      const record = picData.find(item => item.bo_phan === targetDept && item.zone === zoneName) || {};
      setPicInfo(prev => ({
          ...prev,
          ma_pic: record.ma_pic || "",
          ten_pic: record.ten_pic || "",
          zone: record.zone || ""
      }));
  };

  const handleOpenForm = () => {
    setActiveTab('FORM');
  };

  // 2. TẢI DỮ LIỆU TỪ CUSTOM API
  const fetchCriteriaData = async () => {
    setIsLoadingCriteria(true);
    try {
      const res = await fetch(GET_DATA_API_URL, { headers: { 'Authorization': TOKEN } });
      if (!res.ok) throw new Error("Lỗi kết nối Custom API");
      
      const responseData = await res.json();
      let formattedData = responseData.message || []; 

      setCriteriaData(formattedData);

      const initialExpanded = {};
      formattedData.forEach(item => initialExpanded[item.hang_muc || "Khác"] = true);
      setExpandedGroups(initialExpanded);
    } catch (error) {
      console.error("Lỗi tải tiêu chí:", error);
    } finally {
      setIsLoadingCriteria(false);
    }
  };

  useEffect(() => { fetchCriteriaData(); }, []);

  // 3. NHÓM DỮ LIỆU BƯỚC 1: THEO HẠNG MỤC
  const groupedArray = [];
  const groupMap = new Map();

  criteriaData.forEach((item, index) => {
    const hangMuc = item.hang_muc || "Khác";
    if (!groupMap.has(hangMuc)) {
      groupMap.set(hangMuc, []);
      groupedArray.push(hangMuc); 
    }
    groupMap.get(hangMuc).push({ ...item, originalIndex: index });
  });

  const calculateTotal = () => {
    const values = Object.values(scores).map(s => s?.diem).filter(d => typeof d === 'number');
    if (values.length === 0) return "0.0";
    const sum = values.reduce((a, b) => a + b, 0);
    return (sum / values.length).toFixed(1);
  };

  const handleScoreChange = (index, scoreObj) => {
    if (scores[index]?.diem === scoreObj.score) {
      setScores(prev => {
        const newScores = { ...prev };
        delete newScores[index];
        return newScores;
      });
      return;
    }

    if (scoreObj.score <= 3) {
      setDetailModal({
        isOpen: true, itemIndex: index, score: scoreObj.score,
        ly_do: scores[index]?.ly_do || '',
        anh: scores[index]?.anh || '', anh_file: scores[index]?.anh_file || null
      });
    } else {
      setScores(prev => ({ 
        ...prev, 
        [index]: { diem: scoreObj.score, danh_gia: scoreObj.text, ly_do: '', anh: '', anh_file: null } 
      }));
    }
  };

  const saveDetailModal = () => {
    if (!detailModal.ly_do.trim()) return alert("Vui lòng nhập lý do NG!");
    const currentText = criteriaData[detailModal.itemIndex].options.find(o => o.score === detailModal.score)?.text || "Mức " + detailModal.score;

    setScores(prev => ({
      ...prev, [detailModal.itemIndex]: {
        diem: detailModal.score, danh_gia: currentText, ly_do: detailModal.ly_do,
        anh: detailModal.anh, anh_file: detailModal.anh_file
      }
    }));
    setDetailModal({ isOpen: false, itemIndex: null, score: null, ly_do: '', anh: '', anh_file: null });
  };

  const toggleGroup = (groupName) => setExpandedGroups(prev => ({ ...prev, [groupName]: !prev[groupName] }));

  // LƯU LÊN MÁY CHỦ
  const handleSubmit = async () => {
    if (!targetDept) return alert("Vui lòng chọn Bộ phận được đánh giá!");
    
    // Ràng buộc phải chọn Zone nếu bộ phận có nhiều Zone
    if (availableZones.length > 1 && !selectedZone) {
      return alert("Bộ phận này có nhiều Zone. Vui lòng chọn Zone cụ thể trước khi lưu!");
    }
    
    if (Object.keys(scores).length < criteriaData.length && criteriaData.length > 0) {
      const confirmSave = window.confirm(`Bạn mới chấm ${Object.keys(scores).length}/${criteriaData.length} tiêu chí. Bạn có chắc chắn muốn lưu phiếu dang dở không?`);
      if (!confirmSave) return;
    }

    setIsSaving(true);
    try {
      const cham_diem_table = await Promise.all(criteriaData.map(async (item, idx) => {
        const rowScore = scores[idx];
        if (!rowScore) return null; 
        
        let finalImgUrl = rowScore.anh || "";
        if (rowScore.anh_file) {
          const fd = new FormData();
          fd.append("image", rowScore.anh_file);
          const up = await fetch(UPLOAD_TEMP_URL, { method: "POST", body: fd });
          if (!up.ok) throw new Error("Upload nháp thất bại");
          const temp = await up.json();
          
          const cm = await fetch(COMMIT_IMAGE_URL, { 
            method: "POST", headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: temp.fileName }) 
          });
          if (!cm.ok) throw new Error("Commit ảnh thất bại");
          const resImg = await cm.json();
          finalImgUrl = resImg.imagePath;
        }

        return {
          hang_muc: item.hang_muc, 
          vi_tri_kiem_tra: item.vi_tri_kt, 
          khoan_muc: item.khoan_muc,
          diem: rowScore.diem, 
          danh_gia: rowScore.danh_gia,
          ly_do: rowScore.ly_do,
          anh_vde: finalImgUrl, 
          han_xl: ""
        };
      }));

      const danhSachDiem = Object.values(scores).map(s => s.diem);
      const coLoiNG = danhSachDiem.some(diem => diem <= 3);
      const trangThai = coLoiNG ? "Chờ nhân viên xử lý" : "Đã hoàn thành";

      // Đẩy thêm biến Zone, ma_pic, ten_pic, ma_tbp, ten_tbp
      const payload = {
        ngay: evalDate, 
        bp: targetDept, 
        nv_cham: evaluatorCode, 
        ten_nv: evaluatorName,
        diem: parseFloat(calculateTotal()), 
        trang_thai: trangThai,
        bang_cd: cham_diem_table.filter(r => r !== null),
        zone: picInfo.zone,
        ma_pic: picInfo.ma_pic,
        ten_pic: picInfo.ten_pic,
        ten_tbp: picInfo.ten_tbp,
        ma_tbp: picInfo.ma_nv // Sửa lại key cho khớp với API (ma_nv -> ma_tbp)
      };

      const response = await fetch(API_URL, {
        method: 'POST', headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert("Lưu phiếu đánh giá thành công!");
        setScores({}); 
        setActiveTab('HISTORY');
        if (topRef.current) topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        const errData = await response.json();
        alert("Lỗi server ERP: " + (errData._server_messages || "Không thể lưu dữ liệu"));
      }
    } catch (error) { alert("Lỗi: " + error.message); } finally { setIsSaving(false); }
  };

  return (
    <div ref={topRef} className="max-w-[1600px] mx-auto bg-gray-100 rounded-xl shadow-lg border border-gray-300 overflow-hidden relative font-sans text-gray-900">
      
      {/* HEADER TỔNG */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 p-4 md:p-5 text-white flex flex-col md:flex-row md:justify-between md:items-center gap-3 shrink-0 shadow-md z-20 sticky top-0">
        <div className="w-full">
          <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">
             {activeTab === 'HISTORY' ? `Chấm điểm 16 tiêu chí 5S của bộ phận ${targetDept}` : "Kiểm tra 16 Tiêu Chí 5S"}
          </h2>
          
          {activeTab === 'FORM' && (
            <div className="mt-3 bg-white/10 p-3 rounded-lg border border-white/20 w-full">
                <div className="opacity-95 text-sm flex flex-wrap items-center gap-3 text-blue-100 font-bold mb-3 border-b border-white/20 pb-3">
                  <div className="flex items-center gap-1">
                      <span>Người chấm:</span>
                      <strong className="text-yellow-400 bg-black/20 px-2 py-0.5 rounded">{evaluatorName}</strong>
                  </div>
                  <div className="flex items-center gap-1">
                      <span>Bộ phận:</span>
                      <select 
                        value={targetDept} onChange={(e) => handleDeptChange(e.target.value)}
                        className="border border-blue-400 bg-white text-blue-900 rounded px-2 py-1 text-xs font-black uppercase outline-none cursor-pointer focus:ring-2 focus:ring-yellow-400"
                      >
                        {departmentsList.length === 0 ? <option>Đang tải...</option> : null}
                        {departmentsList.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                      </select>
                  </div>

                  {/* CHỈ HIỂN THỊ CHỌN ZONE NẾU BỘ PHẬN CÓ NHIỀU HƠN 1 ZONE */}
                  {availableZones.length > 1 && (
                    <div className="flex items-center gap-1">
                        <span>Zone:</span>
                        <select 
                          value={selectedZone} onChange={(e) => handleZoneChange(e.target.value)}
                          className={`border rounded px-2 py-1 text-xs font-black uppercase outline-none cursor-pointer focus:ring-2 ${
                            !selectedZone 
                              ? "border-red-500 bg-red-100 text-red-700 animate-pulse focus:ring-red-500" 
                              : "border-green-400 bg-green-100 text-green-900 focus:ring-green-400"
                          }`}
                        >
                          <option value="">-- Chọn Zone --</option>
                          {availableZones.map(z => <option key={z} value={z}>{z}</option>)}
                        </select>
                    </div>
                  )}
                </div>

                {/* KHỐI HIỂN THỊ THÔNG TIN PIC CHI TIẾT */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 text-xs">
                    <div className="flex gap-2">
                        <span className="text-blue-200">Mã TBP:</span>
                        <strong className="text-white">{picInfo.ma_nv || "---"}</strong>
                    </div>
                    <div className="flex gap-2">
                        <span className="text-blue-200">Tên TBP:</span>
                        <strong className="text-white">{picInfo.ten_tbp || "---"}</strong>
                    </div>
                    <div className="flex gap-2">
                        <span className="text-blue-200">Bộ phận:</span>
                        <strong className="text-white">{picInfo.bo_phan || "---"}</strong>
                    </div>
                    <div className="flex gap-2">
                        <span className="text-blue-200">Mã PIC:</span>
                        <strong className="text-white">{picInfo.ma_pic || "---"}</strong>
                    </div>
                    <div className="flex gap-2">
                        <span className="text-blue-200">Tên PIC:</span>
                        <strong className="text-white">{picInfo.ten_pic || "---"}</strong>
                    </div>
                    <div className="flex gap-2">
                        <span className="text-blue-200">Zone:</span>
                        <strong className="text-white">{picInfo.zone || "---"}</strong>
                    </div>
                </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 items-center mt-2 md:mt-0 self-start">
            {activeTab === 'FORM' && (
                <div className="bg-white px-4 py-1.5 rounded-lg border border-yellow-400 text-center mr-1 hidden lg:block shadow-sm">
                    <span className="block text-[10px] uppercase font-black tracking-widest text-blue-900">Điểm TB</span>
                    <span className="text-2xl font-black text-blue-700 leading-none">{calculateTotal()}</span>
                </div>
            )}
            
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

          {activeTab === 'FORM' ? (
            <button onClick={() => setActiveTab('HISTORY')} className="bg-white/20 hover:bg-white/40 px-4 py-2 rounded-lg text-sm font-black border border-white/50 transition-all flex items-center gap-2 whitespace-nowrap">
              🕒 LỊCH SỬ
            </button>
          ) : (
            <button onClick={handleOpenForm} className="bg-yellow-400 text-blue-900 px-5 py-2.5 rounded-lg text-sm font-black shadow-md hover:bg-yellow-300 border border-yellow-500 transition-all uppercase shrink-0 whitespace-nowrap">
              + Chấm điểm
            </button>
          )}
        </div>
      </div>

      <div className="p-3 md:p-5 bg-gray-200 pb-8 min-h-screen">
        
        {/* MÀN HÌNH 1: FORM NHẬP LIỆU */}
        {activeTab === 'FORM' && (
          <div className="animate-fade-in mt-2 space-y-4">
            {isLoadingCriteria ? (
                <div className="flex flex-col items-center justify-center p-16 bg-white rounded-lg border border-gray-300 shadow-sm">
                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
                    <p className="font-black text-blue-900 text-sm uppercase tracking-widest">Đang tải biểu mẫu 16 tiêu chí...</p>
                </div>
            ) : criteriaData.length === 0 ? (
                <div className="p-8 text-center border border-red-400 rounded-lg text-red-700 bg-red-50 font-black text-base">
                    Chưa có dữ liệu. Vui lòng kiểm tra lại cấu hình API.
                </div>
            ) : (
                <>
                {groupedArray.map((groupName, gIdx) => {
                    const items = groupMap.get(groupName);
                    const isExpanded = expandedGroups[groupName];

                    // NHÓM DỮ LIỆU BƯỚC 2: THEO VỊ TRÍ KIỂM TRA (Dùng để gộp ô)
                    const viTriMap = new Map();
                    const viTriOrder = [];
                    items.forEach(item => {
                        const viTri = item.vi_tri_kt || "Khác";
                        if (!viTriMap.has(viTri)) {
                            viTriMap.set(viTri, []);
                            viTriOrder.push(viTri);
                        }
                        viTriMap.get(viTri).push(item);
                    });

                    return (
                        <div key={gIdx} className="bg-white border border-gray-300 rounded-xl overflow-hidden shadow-sm mb-5">
                            {/* Tiêu đề Group (Hạng mục) */}
                            <div 
                                onClick={() => toggleGroup(groupName)}
                                className="bg-blue-100 hover:bg-blue-200 cursor-pointer px-4 md:px-5 py-3 flex justify-between items-center transition-colors border-b border-gray-300"
                            >
                                <h3 className="font-black text-blue-900 uppercase text-base">{groupName}</h3>
                                <span className="text-blue-900 text-2xl font-black leading-none">{isExpanded ? '−' : '+'}</span>
                            </div>
                            
                            {isExpanded && (
                                <div className="flex flex-col">
                                    {/* TIÊU ĐỀ CÁC CỘT */}
                                    <div className="hidden lg:flex bg-gray-50 border-b border-gray-200 text-[11px] font-black text-gray-500 uppercase tracking-widest">
                                        <div className="w-[20%] p-4 border-r border-gray-200 flex items-center justify-center text-center">Vị trí kiểm tra</div>
                                        <div className="w-[20%] p-4 border-r border-gray-200 flex items-center justify-center text-blue-600 text-center">Khoản mục</div>
                                        <div className="w-[60%] flex">
                                            <div className="flex-1 p-3 text-center border-r border-gray-200">1 Điểm</div>
                                            <div className="flex-1 p-3 text-center border-r border-gray-200">2 Điểm</div>
                                            <div className="flex-1 p-3 text-center border-r border-gray-200">3 Điểm</div>
                                            <div className="flex-1 p-3 text-center border-r border-gray-200">4 Điểm</div>
                                            <div className="flex-1 p-3 text-center">5 Điểm</div>
                                        </div>
                                    </div>

                                    {/* DANH SÁCH THEO TỪNG NHÓM VỊ TRÍ */}
                                    {viTriOrder.map((viTriName, vIdx) => {
                                        const viTriItems = viTriMap.get(viTriName);

                                        return (
                                            <div key={vIdx} className="flex flex-col lg:flex-row border-b border-gray-200 last:border-b-0 bg-white">
                                                
                                                {/* Ô VỊ TRÍ */}
                                                <div className="w-full lg:w-[20%] p-4 lg:border-r border-gray-200 flex flex-col justify-center items-center text-center">
                                                    <span className="lg:hidden font-black text-[10px] text-gray-400 uppercase mb-1">Vị trí:</span>
                                                    <span className="text-[13px] font-black text-gray-900 leading-tight">
                                                        {viTriName}
                                                    </span>
                                                </div>

                                                {/* KHỐI KHOẢN MỤC & ĐIỂM */}
                                                <div className="w-full lg:w-[80%] flex flex-col">
                                                    {viTriItems.map((item, localIdx) => {
                                                        const idx = item.originalIndex;
                                                        const currentScoreObj = scores[idx];
                                                        const isNG = currentScoreObj && currentScoreObj.diem <= 3;
                                                        const isLastItem = localIdx === viTriItems.length - 1;

                                                        return (
                                                            <div key={idx} className={`flex flex-col lg:flex-row transition-colors ${!isLastItem ? 'border-b border-gray-200' : ''} ${isNG ? 'bg-red-50' : 'hover:bg-blue-50/30'}`}>
                                                                
                                                                {/* CỘT KHOẢN MỤC */}
                                                                <div className="w-full lg:w-[25%] p-4 lg:border-r border-gray-200 flex flex-col justify-center">
                                                                    <div>
                                                                        <span className="lg:hidden font-black text-[10px] text-blue-400 uppercase mr-2">Khoản mục:</span>
                                                                        <span className="text-[13px] font-bold text-blue-800 leading-snug">
                                                                            {item.khoan_muc}
                                                                        </span>
                                                                    </div>
                                                                    
                                                                    {currentScoreObj && isNG && currentScoreObj.ly_do && (
                                                                        <div className="mt-2 bg-white p-2.5 rounded border border-red-300 shadow-sm text-xs text-red-800 flex flex-col gap-1">
                                                                            <span className="font-black text-[11px]">⚠️ {currentScoreObj.ly_do}</span>
                                                                            {currentScoreObj.anh_file && <span className="italic text-blue-600 text-[10px] underline">Đã đính kèm ảnh</span>}
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                {/* CỘT 5 LỰA CHỌN ĐIỂM */}
                                                                <div className="w-full lg:w-[75%] p-3 lg:p-0 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 lg:gap-0 bg-gray-50 lg:bg-transparent">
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
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}

                {/* NÚT TỔNG KẾT & LƯU */}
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

        {/* MÀN HÌNH 2: GỌI COMPONENT LỊCH SỬ VÀO VÀ TRUYỀN NĂM XUỐNG */}
        {activeTab === 'HISTORY' && (
            <LichSuQuanly16tieuchi targetDept={targetDept} filterYear={filterYear} />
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
                <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">Vị trí kiểm tra</p>
                <p className="text-sm font-black text-red-900 mt-1">{criteriaData[detailModal.itemIndex]?.vi_tri_kt}</p>
              </div>
              
              <div>
                <label className="block text-[11px] font-black text-gray-700 uppercase tracking-widest mb-1.5">Mô tả vi phạm thực tế <span className="text-red-600 text-base">*</span></label>
                <textarea 
                  value={detailModal.ly_do} onChange={e => setDetailModal(prev => ({...prev, ly_do: e.target.value}))} 
                  className="w-full border border-gray-400 rounded-lg p-3 text-sm font-bold outline-none focus:border-red-500 focus:ring-1 focus:ring-red-200 transition-all text-gray-900" 
                  rows={3} placeholder="Mô tả cụ thể vấn đề (Ví dụ: Dầu loang dưới sàn, đồ đạc để ngoài vạch...)"
                />
              </div>

              <div className="grid grid-cols-1 gap-4">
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

export default Quanly16tieuchi;