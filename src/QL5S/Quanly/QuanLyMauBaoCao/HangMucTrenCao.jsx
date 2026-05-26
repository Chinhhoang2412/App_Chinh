import React, { useState, useEffect, useMemo, useRef } from 'react';
import LichSuHangMucTrenCao from './LichSuHangMucTrenCao';
import ModelQuanLyHangMucTrenCao from './ModelQuanLyHangMucTrenCao';

// --- CẤU HÌNH API CHUẨN ---
const MASTER_API_URL = "https://apps.htmp.vn:444/api/resource/QL Hang muc tren cao";
const API_URL = "https://apps.htmp.vn:444/api/resource/CS 5S Hang muc tren cao";
const EMP_API_URL = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_employee_list";
const DEPT_API_URL = "https://apps.htmp.vn:444/api/resource/HCNS - Bo phan";
const UPLOAD_TEMP_URL = "https://apps.htmp.vn:445/api/upload-temp-kaizen";
const COMMIT_IMAGE_URL = "https://apps.htmp.vn:445/api/commit-kaizen-image";
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

// --- CẤU HÌNH QUYỀN ADMIN ---
const ADMIN_ID = "HP3804";
const ADMIN_DEPARTMENTS = [
  "Bảo Vệ", "Bếp Ăn", "Ca A", "Ca B", "Ca C", "Cải tiến", "Cơ Điện", "HCNS", 
  "In + Hot", "Iso", "IT", "Kế Toán - XNK", "Kho", "Kho - NVL", "Kho - Vật tư", 
  "Khuôn", "Kinh Doanh", "Kỹ thuật", "Mua Hàng", "Nguyên Vật Liệu Sản Xuất", 
  "PC", "QA", "QC", "Văn phòng sản xuất", "Sorting + Lắp Ráp", "Tạp Vụ", 
  "Tổ Xe", "Tự Động Hóa", "Văn Phòng Kho", "Kỹ thuật line", "Kỹ thuật sản xuất", 
  "Đào tạo", "Quản lý sản xuất", "Văn phòng QC", "BOD Office & NMD"
];

// --- HÀM TÍNH TUẦN ISO CHUẨN (Dựa trên Thứ 5) ---
const getWeeksInMonth = (month, year) => {
  const weeks = [];
  const firstDate = new Date(year, month - 1, 1);
  const lastDate = new Date(year, month, 0);

  for (let d = new Date(firstDate); d <= lastDate; d.setDate(d.getDate() + 1)) {
    if (d.getDay() === 4) { // Nếu ngày đó là Thứ 5
      const date = new Date(d.getTime());
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
      const week1 = new Date(date.getFullYear(), 0, 4);
      const weekNum = 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
      weeks.push(weekNum);
    }
  }
  return weeks;
};

export default function HangMucTrenCao() {
  const [currentUserMaNv, setCurrentUserMaNv] = useState("");
  const [serverData, setServerData] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFetchingMaster, setIsFetchingMaster] = useState(false);
  const [selectedRecordName, setSelectedRecordName] = useState(null);

  const [isPlanningMode, setIsPlanningMode] = useState(false);
  const [viewMode, setViewMode] = useState('matrix'); 
  
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [deptOptions, setDeptOptions] = useState([]);

  const [allStaff, setAllStaff] = useState([]);
  const [masterHangMuc, setMasterHangMuc] = useState([]);

  const [evalModal, setEvalModal] = useState({
    isOpen: false, rowIndex: null, week: null, danh_gia_tinh_trang: '', vi_tri: '', van_de: '', anh: null, file: null,
    bien_phap: '', bo_phan_xl: '', ma_ld: '', han_dinh: ''
  });

  const currentMonth = new Date().getMonth() + 1;
  const initialKy = currentMonth <= 6 ? 1 : 2;
  const reportingYear = 2026; // Có thể đổi thành new Date().getFullYear() nếu muốn chạy năm hiện tại

  const [formData, setFormData] = useState({
    bo_phan: '', 
    ky: initialKy, 
    bang_kh: [] 
  });

  const cachedAllEmployees = useRef(null); 

  // --- LOGIC TÍNH NHÓM THÁNG VÀ TUẦN TỰ ĐỘNG ---
  const dynamicMonthGroups = useMemo(() => {
    const months = formData.ky === 1 ? [1, 2, 3, 4, 5, 6] : [7, 8, 9, 10, 11, 12];
    return months.map(m => {
      const weeks = getWeeksInMonth(m, reportingYear);
      return {
        label: `Tháng ${m}`,
        weeks: weeks,
        span: weeks.length
      };
    });
  }, [formData.ky, reportingYear]);

  const weekArray = useMemo(() => {
    return dynamicMonthGroups.reduce((acc, curr) => [...acc, ...curr.weeks], []);
  }, [dynamicMonthGroups]);

  const ngRecords = useMemo(() => {
    const records = [];
    formData.bang_kh.forEach(row => {
      Object.keys(row.plannedWeeks).forEach(weekStr => {
        const data = row.plannedWeeks[weekStr];
        if (data.danh_gia_tinh_trang === 'NG') {
          records.push({
            ma_nv: row.ma_nv,
            ten_nv: row.ten_nv,
            ngay: parseInt(weekStr), 
            vi_tri: row.vi_tri,
            van_de: data.van_de,
            anh: data.anh,
            bien_phap: data.bien_phap,
            bo_phan_xl: data.bo_phan_xl, 
            ma_ld: data.ma_ld,
            han_dinh: data.han_dinh,
            trang_thai: data.trang_thai,
            thuc_te: data.thuc_te,
            danh_gia: data.danh_gia,
            ly_do_ng2: data.ly_do_ng2,
            anh_kp: data.anh_kp || '' 
          });
        }
      });
    });
    return records;
  }, [formData.bang_kh]);

  const fetchDepartments = async () => {
    try {
      const res = await fetch(`${DEPT_API_URL}?limit_page_length=none&fields=["name"]`, {
        headers: { 'Authorization': TOKEN }
      });
      const json = await res.json();
      if (json.data) setDeptOptions(json.data.map(d => d.name));
    } catch (err) { console.error("Lỗi lấy danh sách bộ phận:", err); }
  };

  const fetchAllStaff = async () => {
    try {
      const res = await fetch(EMP_API_URL, { headers: { 'Authorization': TOKEN } });
      const result = await res.json();
      const flatStaffList = [];
      if (result.message) {
         Object.entries(result.message).forEach(([deptName, deptArr]) => {
            const arrWithDept = deptArr.map(emp => ({
                ...emp,
                bo_phan: emp.bo_phan || emp.bophan || emp.phong_ban || deptName 
            }));
            flatStaffList.push(...arrWithDept);
         });
      }
      setAllStaff(flatStaffList);
    } catch (err) { console.error("Lỗi lấy allStaff:", err); }
  };

  const fetchMasterHangMuc = async () => {
    try {
      const res = await fetch(`https://apps.htmp.vn:444/api/resource/QL hang muc?fields=["name","hang_muc","cach_thuc"]&limit_page_length=None`, { headers: { 'Authorization': TOKEN } });
      const result = await res.json();
      if (result.data) setMasterHangMuc(result.data);
    } catch (err) { console.error("Lỗi lấy kho hạng mục:", err); }
  };

  useEffect(() => { 
    fetchRecords(); 
    fetchDepartments();
    fetchAllStaff();
    fetchMasterHangMuc();
  }, []);

  const fetchMasterData = async (dept) => {
    if (!dept) return [];
    setIsFetchingMaster(true);
    try {
      let allDepts;
      if (cachedAllEmployees.current) {
        allDepts = cachedAllEmployees.current;
      } else {
        const empRes = await fetch(EMP_API_URL, { headers: { 'Authorization': TOKEN } });
        const empResult = await empRes.json();
        allDepts = empResult.message || empResult;
        cachedAllEmployees.current = allDepts; 
      }

      const actualKey = Object.keys(allDepts).find(k => k.trim().toUpperCase() === dept.trim().toUpperCase());
      const employees = actualKey ? allDepts[actualKey] : [];
      const empMap = {};
      employees.forEach(e => { empMap[e.ma_nv] = e.ho_va_ten; });

      const filters = encodeURIComponent(JSON.stringify([["bo_phan", "=", dept]]));
      const masterRes = await fetch(`${MASTER_API_URL}?filters=${filters}&fields=["name","ten_nv","ma_nv"]&limit_page_length=none`, { headers: { 'Authorization': TOKEN } });
      const masterList = await masterRes.json();
      
      let combinedRows = [];

      if (masterList.data && masterList.data.length > 0) {
        const detailPromises = masterList.data.map(m => 
          fetch(`${MASTER_API_URL}/${m.name}`, { headers: { 'Authorization': TOKEN } }).then(res => res.json())
        );

        const allDetails = await Promise.all(detailPromises);

        allDetails.forEach(docData => {
          if (docData.data && docData.data.hang_muc_bp) {
            const rows = docData.data.hang_muc_bp.map(item => {
                const finalMaNv = item.ma_nv || docData.data.ma_nv;
                return {
                    ma_nv: finalMaNv,
                    ten_nv: item.ten_nv || docData.data.ten_nv || empMap[finalMaNv] || finalMaNv,
                    vi_tri: item.hang_muc, 
                    plannedWeeks: {} 
                };
            });
            combinedRows.push(...rows);
          }
        });
      }

      const uniqueRows = combinedRows.filter((value, index, self) =>
        index === self.findIndex((t) => (
          t.ma_nv === value.ma_nv && t.vi_tri === value.vi_tri
        ))
      );

      return uniqueRows;
    } catch (err) { 
      console.error("Lỗi fetchMasterData:", err);
      return []; 
    } finally { setIsFetchingMaster(false); }
  };

  const handleSelectHistory = async (name, currentKy) => {
    setIsLoadingList(true);
    setIsPlanningMode(false); 
    setViewMode('matrix');
    try {
      const response = await fetch(`${API_URL}/${name}`, { headers: { 'Authorization': TOKEN } });
      const result = await response.json();
      const doc = result.data;

      if (doc) {
        setSelectedRecordName(doc.name);
        const baseRows = await fetchMasterData(doc.bo_phan);
        
        const updatedBangKh = baseRows.map(row => {
          const weeksForThisRow = {};
          doc.bang_kh.forEach(item => {
            if (item.ma_nv1 === row.ma_nv && item.vi_tri === row.vi_tri && item.ngay) {
              const week = parseInt(item.ngay);
              weeksForThisRow[week] = { ...item, anh_kp: item.anh_kp || '' }; 
            }
          });
          return { ...row, plannedWeeks: weeksForThisRow };
        });

        setFormData({ bo_phan: doc.bo_phan, ky: doc.thang, bang_kh: updatedBangKh });
      }
    } catch (err) { alert("Lỗi tải chi tiết"); }
    finally { setIsLoadingList(false); }
  };

  const fetchRecords = async (deptToLoad = null, kyToLoad = null) => {
    setIsLoadingList(true);
    try {
      const stored = localStorage.getItem('employee');
      let maNv = "";
      let currentUnit = "";

      if (stored) {
        const parsed = JSON.parse(stored);
        maNv = parsed.ma_nv || parsed.manv || "";
        setCurrentUserMaNv(maNv);
        currentUnit = maNv === ADMIN_ID ? (deptToLoad || formData.bo_phan || "Cải tiến") : (parsed.bo_phan || parsed.phong_ban || "");
      }

      let url = `${API_URL}?limit_page_length=none&fields=["name","thang","bo_phan"]&order_by=creation desc`;
      if (currentUnit) {
          url += `&filters=${encodeURIComponent(JSON.stringify([["bo_phan", "=", currentUnit]]))}`;
      }

      const response = await fetch(url, { headers: { 'Authorization': TOKEN } });
      const result = await response.json();
      
      if (result.data) {
        setServerData(result.data);
        const targetKy = kyToLoad || formData.ky || initialKy;
        const currentRecord = result.data.find(item => item.thang === targetKy);
        if (currentRecord) handleSelectHistory(currentRecord.name, targetKy); 
        else handleAddNew(currentUnit, targetKy);
      }
    } catch (err) { console.error(err); } 
    finally { setIsLoadingList(false); }
  };

  const handleAddNew = async (unitOverride = null, kyOverride = null) => {
    setSelectedRecordName(null);
    setIsPlanningMode(true); 
    setViewMode('matrix');
    const stored = localStorage.getItem('employee');
    const unit = unitOverride || (stored ? JSON.parse(stored).bo_phan : "");
    const currentKy = kyOverride || initialKy;
    setFormData(prev => ({ ...prev, bo_phan: unit, ky: currentKy, bang_kh: [] }));
    if (unit) {
      const baseRows = await fetchMasterData(unit);
      setFormData(prev => ({ ...prev, bang_kh: baseRows }));
    }
  };

  const handleKyChange = (newKy) => {
    setFormData(prev => ({ ...prev, ky: newKy }));
    const existingRecord = serverData.find(item => item.thang === newKy);
    if (existingRecord) handleSelectHistory(existingRecord.name, newKy); 
    else handleAddNew(formData.bo_phan, newKy);
  };

  const handleAdminDeptChange = (e) => fetchRecords(e.target.value, formData.ky);

  const handleCellClick = (rowIndex, week) => {
    const row = formData.bang_kh[rowIndex];
    const isPlanned = !!row.plannedWeeks[week];

    if (isPlanningMode) {
      const newBangKh = [...formData.bang_kh];
      if (isPlanned) delete newBangKh[rowIndex].plannedWeeks[week]; 
      else newBangKh[rowIndex].plannedWeeks[week] = { danh_gia_tinh_trang: '', van_de: '', anh: '', bien_phap: '', bo_phan_xl: '', ma_ld: '', han_dinh: '', trang_thai: '', thuc_te: '', danh_gia: '', ly_do_ng2: '', anh_kp: '' };
      setFormData(prev => ({ ...prev, bang_kh: newBangKh }));
    } else if (isPlanned) {
      const cellData = row.plannedWeeks[week];
      const stored = localStorage.getItem('employee');
      setEvalModal({
        isOpen: true, rowIndex, week,
        danh_gia_tinh_trang: cellData.danh_gia_tinh_trang || '',
        vi_tri: row.vi_tri, 
        van_de: cellData.van_de || '', 
        anh: cellData.anh || '', 
        bien_phap: cellData.bien_phap || '',
        bo_phan_xl: cellData.bo_phan_xl || formData.bo_phan, 
        ma_ld: cellData.ma_ld || (stored ? JSON.parse(stored).ma_nv : ''), 
        han_dinh: cellData.han_dinh || '', 
        file: null
      });
    }
  };

  const handleSubmitEvaluation = async () => {
    if (evalModal.danh_gia_tinh_trang === 'NG') {
      if (!evalModal.van_de?.trim()) return alert("Vui lòng nhập Vấn đề/Lý do!");
      if (!evalModal.bo_phan_xl) return alert("Vui lòng chọn Bộ phận xử lý!");
    }
    setIsSaving(true);
    let finalImageUrl = evalModal.anh;
    try {
      if (evalModal.danh_gia_tinh_trang === 'NG' && evalModal.file) {
        const fd = new FormData(); fd.append("image", evalModal.file);
        const upRes = await fetch(UPLOAD_TEMP_URL, { method: "POST", body: fd });
        const temp = await upRes.json();
        const cmRes = await fetch(COMMIT_IMAGE_URL, { method: "POST", headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: temp.fileName }) });
        const cm = await cmRes.json();
        finalImageUrl = cm.imagePath;
      } else if (evalModal.danh_gia_tinh_trang === 'OK') {
        evalModal.van_de = ''; evalModal.bien_phap = ''; evalModal.ma_ld = ''; evalModal.han_dinh = '';
        finalImageUrl = '';
      }
      
      const computedTrangThai = evalModal.danh_gia_tinh_trang === 'NG' ? 'Chờ nhân viên xử lý' : 'Đã hoàn thiện';
      const newBangKh = [...formData.bang_kh];
      newBangKh[evalModal.rowIndex].plannedWeeks[evalModal.week] = {
        ...newBangKh[evalModal.rowIndex].plannedWeeks[evalModal.week],
        danh_gia_tinh_trang: evalModal.danh_gia_tinh_trang,
        van_de: evalModal.van_de, 
        anh: finalImageUrl,
        bien_phap: evalModal.bien_phap, 
        bo_phan_xl: evalModal.bo_phan_xl,
        ma_ld: evalModal.ma_ld, 
        han_dinh: evalModal.han_dinh,
        trang_thai: computedTrangThai
      };
      setFormData(prev => ({ ...prev, bang_kh: newBangKh }));
      setEvalModal({ isOpen: false, rowIndex: null, week: null, danh_gia_tinh_trang: '', vi_tri: '', van_de: '', anh: '', file: null, bien_phap: '', bo_phan_xl: '', ma_ld: '', han_dinh: '' });
      await handleSaveData(newBangKh);
    } catch (err) { alert("Lỗi: " + err.message); } 
    finally { setIsSaving(false); }
  };

  const handleSaveData = async (bangKhData = formData.bang_kh) => {
    setIsSaving(true);
    try {
      const finalBangKh = [];
      bangKhData.forEach(row => {
        Object.keys(row.plannedWeeks).forEach(weekStr => {
          const week = parseInt(weekStr);
          const data = row.plannedWeeks[week];
          finalBangKh.push({
            ngay: week, 
            ma_nv1: row.ma_nv, 
            ten_nv1: row.ten_nv,
            vi_tri: row.vi_tri,
            ...data
          });
        });
      });
      const url = selectedRecordName ? `${API_URL}/${selectedRecordName}` : API_URL;
      const res = await fetch(url, {
        method: selectedRecordName ? 'PUT' : 'POST',
        headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ bo_phan: formData.bo_phan, thang: formData.ky, bang_kh: finalBangKh })
      });
      if (res.ok) {
        alert("Thao tác thành công!");
        if (isPlanningMode) fetchRecords();
        return true;
      } else { alert("Lỗi khi gửi dữ liệu."); return false; }
    } catch (error) { console.error(error); return false; }
    finally { setIsSaving(false); }
  };

  const handleSaveFromChild = async (updatedItem) => {
    const newBangKh = [...formData.bang_kh];
    const empIndex = newBangKh.findIndex(e => e.ma_nv === updatedItem.ma_nv);
    if (empIndex > -1) {
      const weekInt = parseInt(updatedItem.ngay); 
      if (newBangKh[empIndex].plannedWeeks[weekInt]) {
          newBangKh[empIndex].plannedWeeks[weekInt] = {
            ...newBangKh[empIndex].plannedWeeks[weekInt],
            trang_thai: "Đã hoàn thiện", 
            danh_gia: updatedItem.danh_gia_leader,
            ly_do_ng2: updatedItem.ly_do_ng2_leader
          };
          if (updatedItem.danh_gia_leader === 'NG') {
             newBangKh[empIndex].plannedWeeks[weekInt] = {
               danh_gia_tinh_trang: 'NG',
               vi_tri: updatedItem.vi_tri,
               van_de: `[LÀM LẠI]: ${updatedItem.ly_do_ng2_leader}`,
               anh: updatedItem.anh_kp || updatedItem.anh, 
               bien_phap: '',
               bo_phan_xl: updatedItem.bo_phan_xl_leader,
               ma_ld: updatedItem.ma_ld,
               han_dinh: updatedItem.han_dinh_moi_leader, 
               trang_thai: 'Chờ nhân viên xử lý', 
               thuc_te: '', danh_gia: '', ly_do_ng2: '', anh_kp: ''
             };
          }
      }
    }
    const success = await handleSaveData(newBangKh);
    if (success) setFormData(prev => ({ ...prev, bang_kh: newBangKh }));
    return success;
  };

  return (
    <div className="flex h-screen bg-slate-100 p-2 gap-2 overflow-hidden font-sans text-slate-800">
      <div className="flex-1 bg-white rounded-lg shadow-lg border border-slate-200 flex flex-col overflow-hidden relative">
        <div className="px-4 py-2 border-b flex items-center justify-between bg-white shrink-0 gap-4 shadow-sm z-10">
          <div className="flex items-center gap-4 flex-1">
            <h2 className="text-sm font-black text-blue-700 uppercase border-l-4 border-blue-600 pl-3 tracking-tighter shrink-0">
              5S HẠNG MỤC TRÊN CAO
            </h2>
            {currentUserMaNv === ADMIN_ID ? (
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-black text-orange-500 uppercase tracking-widest">Admin Xem BP:</span>
                <select value={formData.bo_phan} onChange={handleAdminDeptChange} className="border border-orange-300 bg-orange-50 text-orange-700 rounded px-2 py-0.5 text-[11px] font-black uppercase outline-none focus:ring-1 focus:ring-orange-400">
                  {ADMIN_DEPARTMENTS.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                </select>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Bộ phận:</span>
                  <span className="text-[11px] font-black text-blue-600 uppercase tracking-tight italic">{formData.bo_phan}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Kỳ báo cáo:</span>
                <select value={formData.ky} onChange={(e) => handleKyChange(parseInt(e.target.value))} className="border border-slate-200 rounded px-2 py-0.5 text-xs font-black bg-white outline-none hover:border-blue-300 cursor-pointer">
                    <option value={1}>Kỳ 1 (Tháng 1 - 6)</option>
                    <option value={2}>Kỳ 2 (Tháng 7 - 12)</option>
                </select>
            </div>
          </div>
          <div className="flex gap-3">
            {viewMode === 'matrix' ? (
              <button onClick={() => setViewMode('details')} className="px-4 py-1.5 rounded-md font-black text-[10px] bg-red-50 text-red-600 border border-red-200 flex items-center gap-1 hover:bg-red-100 transition-colors">
                <span className="bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[8px]">{ngRecords.length}</span> CHI TIẾT LỖI
              </button>
            ) : (
              <>
                <button onClick={() => setIsManageModalOpen(true)} className="px-4 py-1.5 rounded-md font-black text-[10px] bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 uppercase">Quản lý hạng mục</button>
                <button onClick={() => setViewMode('matrix')} className="px-4 py-1.5 rounded-md font-black text-[10px] bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200 uppercase">QUAY LẠI BẢNG</button>
              </>
            )}
            {selectedRecordName && viewMode === 'matrix' && (
              <button onClick={() => setIsPlanningMode(!isPlanningMode)} className={`px-4 py-1.5 rounded-md font-black text-[10px] border ${isPlanningMode ? 'bg-orange-100 text-orange-700 border-orange-300' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
                {isPlanningMode ? 'HỦY SỬA' : 'SỬA KẾ HOẠCH'}
              </button>
            )}
            {isPlanningMode && viewMode === 'matrix' && (
              <button onClick={() => handleSaveData()} disabled={isSaving} className="bg-blue-600 text-white px-6 py-1.5 rounded-md font-black text-xs hover:bg-blue-700 active:scale-95 transition-transform">LƯU KẾ HOẠCH</button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col p-2 bg-slate-50">
          {viewMode === 'matrix' ? (
            <div className="flex-1 border border-slate-200 rounded-md overflow-auto bg-white">
              <table className="w-full border-collapse table-fixed min-w-[1200px]">
                <thead className="sticky top-0 z-10 bg-slate-800 text-white shadow-md">
                  <tr className="text-[10px] uppercase font-bold">
                    <th rowSpan={2} className="p-2 border border-slate-700 w-10 text-center align-middle">STT</th>
                    <th rowSpan={2} className="p-2 border border-slate-700 w-48 text-left align-middle">Hạng Mục (Vị trí)</th>
                    <th rowSpan={2} className="p-2 border border-slate-700 w-36 text-left align-middle">Nhân sự</th>
                    {dynamicMonthGroups.map((month, i) => <th key={i} colSpan={month.span} className="border border-slate-700 text-center py-1.5 bg-slate-900 text-blue-300">{month.label}</th>)}
                  </tr>
                  <tr className="text-[10px] uppercase font-bold">
                    {weekArray.map(week => <th key={week} className="border border-slate-700 text-center w-10 text-[9px] py-1 bg-slate-700">T.{week}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isFetchingMaster || isLoadingList ? (
                    <tr><td colSpan={weekArray.length + 3} className="p-10 text-center text-slate-400 uppercase text-[10px]">Đang tải...</td></tr>
                  ) : formData.bang_kh.map((row, rowIndex) => (
                    <tr key={rowIndex} className="hover:bg-blue-50/30 group h-9">
                      <td className="border-r border-slate-100 text-center text-[10px] text-slate-300 font-bold">{rowIndex + 1}</td>
                      <td className="p-2 border-r border-slate-100 sticky left-0 bg-white group-hover:bg-blue-50/30 z-[1] shadow-[2px_0_5px_rgba(0,0,0,0.02)]">
                        <span className="text-[11px] font-black text-blue-700 uppercase line-clamp-2 leading-tight">{row.vi_tri}</span>
                      </td>
                      <td className="p-2 border-r border-slate-100 bg-white group-hover:bg-blue-50/30 align-middle">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[11px] font-bold text-blue-900 truncate">{row.ten_nv}</span>
                          <span className="text-[9px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded w-fit border border-slate-200">{row.ma_nv}</span>
                        </div>
                      </td>
                      {weekArray.map(week => {
                        const cellData = row.plannedWeeks[week];
                        let cellClass = 'bg-white';
                        let cellContent = cellData ? (cellData.danh_gia_tinh_trang === 'OK' ? 'OK' : cellData.danh_gia_tinh_trang === 'NG' ? 'NG' : 'X') : '';
                        if (cellData) cellClass = cellData.danh_gia_tinh_trang === 'OK' ? 'bg-green-500 text-white' : cellData.danh_gia_tinh_trang === 'NG' ? 'bg-red-500 text-white' : 'bg-slate-300 text-white';
                        if (isPlanningMode) cellClass += " hover:opacity-70 cursor-pointer border border-dashed border-slate-300";
                        else if (!!cellData) cellClass += " cursor-pointer hover:ring-2 hover:ring-blue-400 hover:z-10 relative shadow-inner";
                        return <td key={week} onClick={() => handleCellClick(rowIndex, week)} className={`border-r border-slate-100 text-center text-[10px] font-black ${cellClass}`}>{cellContent}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <LichSuHangMucTrenCao ngRecords={ngRecords} token={TOKEN} thang={formData.ky} onSaveRecord={handleSaveFromChild} isSaving={isSaving} deptOptions={deptOptions} />
          )}
        </div>
      </div>

      {evalModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm flex flex-col overflow-hidden max-h-screen shadow-2xl">
            <div className="bg-blue-600 text-white px-4 py-3 flex justify-between items-center shrink-0"><h3 className="font-bold text-sm uppercase">Đánh giá Tuần {evalModal.week}</h3><button onClick={() => setEvalModal(prev => ({...prev, isOpen: false}))} className="text-xl hover:text-red-200">&times;</button></div>
            <div className="p-4 space-y-4 overflow-y-auto">
              <div className="bg-blue-50 p-3 rounded-lg text-xs font-bold text-blue-900 border border-blue-100"><p className="mb-1 text-[10px] text-blue-500 uppercase">Hạng mục</p><p className="mb-2 line-clamp-2 leading-tight">{evalModal.vi_tri}</p><div className="flex items-center gap-2 border-t border-blue-200/50 pt-2"><span className="text-[10px] font-black text-slate-400 uppercase">Phụ trách:</span><span>{formData.bang_kh[evalModal.rowIndex]?.ten_nv}</span></div></div>
              <div><label className="block text-[10px] font-bold text-slate-600 uppercase mb-2">Kết quả:</label><div className="flex gap-2"><button onClick={() => setEvalModal(prev => ({...prev, danh_gia_tinh_trang: 'OK'}))} className={`flex-1 py-2.5 rounded-lg font-black text-xs transition-all ${evalModal.danh_gia_tinh_trang === 'OK' ? 'bg-green-600 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}>OK</button><button onClick={() => setEvalModal(prev => ({...prev, danh_gia_tinh_trang: 'NG'}))} className={`flex-1 py-2.5 rounded-lg font-black text-xs transition-all ${evalModal.danh_gia_tinh_trang === 'NG' ? 'bg-red-500 text-white shadow-md' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}>NG</button></div></div>
              {evalModal.danh_gia_tinh_trang === 'NG' && (
                <div className="space-y-3 animate-fade-in border-t border-slate-100 pt-3">
                  <div><label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Vấn đề / Lý do <span className="text-red-500">*</span></label><textarea value={evalModal.van_de} onChange={e => setEvalModal(prev => ({...prev, van_de: e.target.value}))} className="w-full border border-red-200 bg-red-50 rounded-lg p-2.5 text-xs outline-none" rows={2} placeholder="Mô tả lỗi..."/></div>
                  <div><label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Biện pháp khắc phục</label><textarea value={evalModal.bien_phap} onChange={e => setEvalModal(prev => ({...prev, bien_phap: e.target.value}))} className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-xs outline-none" rows={2} placeholder="Nhập biện pháp..."/></div>
                  <div><label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Bộ phận xử lý <span className="text-red-500">*</span></label><select value={evalModal.bo_phan_xl} onChange={e => setEvalModal(prev => ({...prev, bo_phan_xl: e.target.value}))} className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-xs outline-none"><option value="">-- Chọn bộ phận --</option>{deptOptions.map((dept, idx) => <option key={idx} value={dept}>{dept}</option>)}</select></div>
                  <div className="flex gap-2"><div className="flex-1"><label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Mã NV Đánh giá</label><input type="text" value={evalModal.ma_ld} readOnly className="w-full border border-slate-200 bg-slate-100 rounded-lg p-2.5 text-xs text-slate-500 cursor-not-allowed"/></div><div className="flex-1"><label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Hạn định</label><input type="date" value={evalModal.han_dinh} onChange={e => setEvalModal(prev => ({...prev, han_dinh: e.target.value}))} className="w-full border border-slate-200 bg-white rounded-lg p-2.5 text-xs outline-none shadow-sm"/></div></div>
                  <div><label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Đính kèm ảnh</label><input type="file" accept="image/*" capture="environment" onChange={e => setEvalModal(prev => ({...prev, file: e.target.files[0]}))} className="w-full text-[10px] file:mr-2 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700 cursor-pointer"/></div>
                </div>
              )}
            </div>
            <div className="p-3 border-t bg-slate-50 flex gap-2 shrink-0"><button onClick={() => setEvalModal(prev => ({...prev, isOpen: false}))} className="flex-1 py-2.5 bg-slate-200 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-300">HỦY</button><button onClick={handleSubmitEvaluation} disabled={isSaving} className="flex-[2] py-2.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shadow-md flex justify-center items-center">{isSaving ? "ĐANG LƯU..." : "LƯU KẾT QUẢ"}</button></div>
          </div>
        </div>
      )}

      <ModelQuanLyHangMucTrenCao isOpen={isManageModalOpen} onClose={() => setIsManageModalOpen(false)} boPhan={formData.bo_phan} ky={formData.ky} token={TOKEN} allStaff={allStaff} masterHangMuc={masterHangMuc} />
    </div>
  );
}