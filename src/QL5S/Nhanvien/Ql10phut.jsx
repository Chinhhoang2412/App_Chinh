import React, { useState, useEffect } from 'react';
import Lichsu10phut from './Lichsu10phut';
import KeHoachDanhGiaNoBo from './QuanLyTieuChuan/KeHoachDanhGiaNoBo';
import KeHoachDanhGiaYThuc from './QuanLyTieuChuan/KeHoachDanhGiaYThuc';
import DanhGiaNangLuc from './QuanLyTieuChuan/DanhGiaNangLuc';
import DaoTaoThayDoiCaiTien from './QuanLyTieuChuan/DaoTaoThayDoiCaiTien';
import HangMucTrenCao from './QuanLyTieuChuan/HangMucTrenCaoNv';
import Danhgia16tieuchi from './QuanLyTieuChuan/Danhgia16tieuchi'; 
import Danhgia10phuthangngay from './QuanLyTieuChuan/Danhgia10phuthangngay'; 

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

  if (isError) return <div className="w-full h-40 flex items-center justify-center text-[10px] text-red-400 bg-red-50 rounded-2xl">Lỗi ảnh</div>;
  if (!imgSrc) return <div className="w-full h-40 flex items-center justify-center text-[10px] text-blue-400 animate-pulse bg-blue-50 rounded-2xl">Đang tải ảnh...</div>;
  return <img src={imgSrc} alt="Tham chiếu" className="w-full h-auto object-contain rounded-2xl" />;
};

// --- COMPONENT HIỂN THỊ THÔNG BÁO BADGE (ÉP SIZE CỨNG) ---
const Badge = ({ count }) => {
  const numCount = Number(count);
  if (isNaN(numCount) || numCount <= 0) return null;
  return (
    <div 
      className="absolute bg-red-500 text-white font-black flex items-center justify-center rounded-full border-2 border-white animate-bounce shadow-md z-10"
      style={{ 
        width: '28px',    
        height: '28px',   
        top: '-10px',      
        right: '-10px',    
        fontSize: '14px'   
      }}
    >
      {numCount}
    </div>
  );
};

const Ql10Phut = () => {
  const [view, setView] = useState('welcome');
  const [currentDate, setCurrentDate] = useState('');
  const [realDate, setRealDate] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [checklistItems, setChecklistItems] = useState([]);
  const [matrixData, setMatrixData] = useState([]);
  const [weekDays, setWeekDays] = useState([]);
  const [isLoadingMatrix, setIsLoadingMatrix] = useState(false);
  const [referenceImages, setReferenceImages] = useState([]);

  // Modal State NG
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [currentErrorItemIndex, setCurrentErrorItemIndex] = useState(null);
  const [tempErrorNote, setTempErrorNote] = useState('');
  const [tempErrorFile, setTempErrorFile] = useState(null);

  // Modal Sửa Thời Gian Hạng Mục
  const [employeeMasterDocName, setEmployeeMasterDocName] = useState('');
  const [rawCategories, setRawCategories] = useState([]);
  const [showEditTimeModal, setShowEditTimeModal] = useState(false);
  const [editingTimes, setEditingTimes] = useState([]);
  const [isSavingTime, setIsSavingTime] = useState(false);

  // Lấy User từ LocalStorage
  const [employeeCode, setEmployeeCode] = useState(() => {
    const data = localStorage.getItem('employee');
    if (data) {
      try { return JSON.parse(data).ma_nv || ""; } catch (e) { return ""; }
    }
    return "";
  });

  const [departmentCode, setDepartmentCode] = useState(() => {
    const data = localStorage.getItem('employee');
    if (data) {
      try { return JSON.parse(data).bo_phan || "IT"; } catch (e) { return "IT"; }
    }
    return "IT";
  });

  // State lưu thông tin Badge
  const [badges, setBadges] = useState({
    danh_gia_noi_bo: 0,
    hang_muc_tren_cao: 0,
    y_thuc: 0,
    nang_luc: 0,
    dao_tao: 0,
    tong_vde: 0
  });

  const API_URL = "https://apps.htmp.vn:444"; 
  const API_TOKEN = "422e900aa1fee43:d0cc88ed0f4c948";
  const UPLOAD_TEMP_URL = "https://apps.htmp.vn:445/api/upload-temp-kaizen";
  const COMMIT_IMAGE_URL = "https://apps.htmp.vn:445/api/commit-kaizen-image";

  const Icons = {
    Clipboard: (p) => <svg {...p} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>,
    User: (p) => <svg {...p} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
    History: (p) => <svg {...p} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    ArrowLeft: (p) => <svg {...p} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path d="M15 19l-7-7 7-7" /></svg>,
    Check: (p) => <svg {...p} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path d="M5 13l4 4L19 7" /></svg>,
    X: (p) => <svg {...p} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path d="M6 18L18 6M6 6l12 12" /></svg>,
    BookOpen: (p) => <svg {...p} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>,
    Ladder: (p) => <svg {...p} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 21V3m16 18V3M4 7h16M4 12h16M4 17h16" /></svg>,
    ListCheck: (p) => <svg {...p} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg> // Icon mới
  };

  useEffect(() => {
    const today = new Date();
    setCurrentDate(today.toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
    setRealDate(today.toISOString().split('T')[0]);
    if (view === 'welcome' && employeeCode) {
      fetchMatrixData();
      fetchBadges();
    }
  }, [view, employeeCode, departmentCode]);

  // Fetch API lấy Badge CÓ TRUYỀN TOKEN
  const fetchBadges = async () => {
    if (!employeeCode) return;
    try {
      const res = await fetch(`https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_tieuchuan_badge?ma_nv=${employeeCode}&bo_phan=${departmentCode}`, {
        method: 'GET',
        headers: { 
          'Authorization': `token ${API_TOKEN}`,
          'Content-Type': 'application/json'
        }
      });
      const result = await res.json();
      if (result.message?.status === "success" && result.message.data) {
        setBadges(result.message.data);
      }
    } catch (e) {
      // Fallback thử gọi lại bằng http nếu https thất bại
      try {
        const resHttp = await fetch(`https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_tieuchuan_badge?ma_nv=${employeeCode}&bo_phan=${departmentCode}`, {
          method: 'GET',
          headers: { 
            'Authorization': `token ${API_TOKEN}`,
            'Content-Type': 'application/json'
          }
        });
        const resultHttp = await resHttp.json();
        if (resultHttp.message?.status === "success" && resultHttp.message.data) {
          setBadges(resultHttp.message.data);
        }
      } catch (e2) {
        console.error("Lỗi fetch badge:", e2);
      }
    }
  };

  const fetchMatrixData = async () => {
    if (!employeeCode) return;
    setIsLoadingMatrix(true);
    try {
      const today = new Date();
      const d = new Date(today);
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const startOfWeek = new Date(d.setDate(diff));

      const days = Array.from({ length: 7 }, (_, i) => {
        const temp = new Date(startOfWeek);
        temp.setDate(startOfWeek.getDate() + i);
        return { dateStr: temp.toISOString().split('T')[0], dayName: i === 6 ? 'CN' : `T${i + 2}` };
      });
      setWeekDays(days);

      const searchRes = await fetch(`${API_URL}/api/resource/QL nhan vien va hang muc?filters=[["ma_nv","=","${employeeCode}"]]&fields=["name"]`, { headers: { 'Authorization': `token ${API_TOKEN}` } });
      const searchData = await searchRes.json();
      
      if (searchData.data?.[0]) {
        const detailRes = await fetch(`${API_URL}/api/resource/QL nhan vien va hang muc/${searchData.data[0].name}`, { headers: { 'Authorization': `token ${API_TOKEN}` } });
        const detailData = await detailRes.json();
        const masterItems = detailData.data?.hang_muc_ql?.map(i => i.hang_muc) || [];

        const logRes = await fetch(`${API_URL}/api/resource/CS 5s 10 phut dau ngay?filters=[["ma_nv","=","${employeeCode}"],["date_kt",">=","${days[0].dateStr}"],["date_kt","<=","${days[6].dateStr}"]]&fields=["date_kt","name"]`, { headers: { 'Authorization': `token ${API_TOKEN}` } });
        const logData = await logRes.json();

        let dailyDetails = {};
        await Promise.all((logData.data || []).map(async (log) => {
          const detailLogRes = await fetch(`${API_URL}/api/resource/CS 5s 10 phut dau ngay/${log.name}`, { headers: { 'Authorization': `token ${API_TOKEN}` } });
          const dLog = await detailLogRes.json();
          dailyDetails[log.date_kt] = dLog.data?.bang_10_phut?.reduce((acc, curr) => ({ ...acc, [curr.hang_muc]: curr.tinh_trang }), {});
        }));
        setMatrixData(masterItems.map(name => ({ name, statuses: days.map(d => dailyDetails[d.dateStr]?.[name] || 'pending') })));
      }
    } catch (e) { console.error(e); } finally { setIsLoadingMatrix(false); }
  };

  const fetchChecklistData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/resource/QL nhan vien va hang muc?filters=[["ma_nv","=","${employeeCode}"]]`, { headers: { 'Authorization': `token ${API_TOKEN}` } });
      const data = await res.json();
      if (data.data?.[0]) {
        const detail = await fetch(`${API_URL}/api/resource/QL nhan vien va hang muc/${data.data[0].name}`, { headers: { 'Authorization': `token ${API_TOKEN}` } });
        const detailData = await detail.json();
        
        setEmployeeMasterDocName(detailData.data.name);
        setRawCategories(detailData.data.hang_muc_ql || []);

        setChecklistItems(detailData.data.hang_muc_ql.map((it, idx) => ({ 
          id: idx, 
          hang_muc: it.hang_muc, 
          cach_thuc: it.cach_thuc, 
          thoi_gian: it.thoi_gian || 0, 
          tinh_trang: '', 
          error_note: '', 
          error_file: null 
        })));
        setReferenceImages(detailData.data.table_anh?.map(item => item.anh) || []);
        setView('grading');
      }
    } catch (e) { alert("Lỗi tải hạng mục!"); } finally { setIsLoading(false); }
  };

  const saveTimeData = async () => {
    setIsSavingTime(true);
    try {
      const updatedTable = rawCategories.map((raw, i) => ({
        ...raw,
        thoi_gian: editingTimes[i].thoi_gian
      }));

      const res = await fetch(`${API_URL}/api/resource/QL nhan vien va hang muc/${employeeMasterDocName}`, {
        method: 'PUT',
        headers: { 'Authorization': `token ${API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ hang_muc_ql: updatedTable })
      });

      if (res.ok) {
        setShowEditTimeModal(false);
        fetchChecklistData(); 
      } else {
        alert("Lỗi máy chủ khi cập nhật!");
      }
    } catch (e) {
      alert("Lỗi kết nối");
    } finally {
      setIsSavingTime(false);
    }
  };

  const handleSave = async () => {
    if (checklistItems.some(i => i.tinh_trang === '')) return alert("Hãy chấm điểm hết các mục!");
    setIsLoading(true);
    try {
      const childData = await Promise.all(checklistItems.map(async (it) => {
        let imgUrl = null;
        if (it.tinh_trang === 'NG' && it.error_file) {
          const fd = new FormData(); fd.append("image", it.error_file);
          const up = await fetch(UPLOAD_TEMP_URL, { method: "POST", body: fd });
          const temp = await up.json();
          const cm = await fetch(COMMIT_IMAGE_URL, { method: "POST", headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: temp.fileName }) });
          const resImg = await cm.json(); imgUrl = resImg.imagePath;
        }
        return { hang_muc: it.hang_muc, cach_thuc: it.cach_thuc, tinh_trang: it.tinh_trang, van_de: it.error_note, anh: imgUrl };
      }));
      const res = await fetch(`${API_URL}/api/resource/CS 5s 10 phut dau ngay`, {
        method: 'POST', headers: { 'Authorization': `token ${API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ma_nv: employeeCode, date_kt: realDate, bang_10_phut: childData, so_vd: checklistItems.filter(i => i.tinh_trang === 'NG').length, trang_thai: "Chờ leader tiếp nhận" })
      });
      if (res.ok) { alert("Thành công!"); setView('welcome'); }
    } catch (e) { alert(e.message); } finally { setIsLoading(false); }
  };

  // --- RENDERING ROUTER ---
  if (view === 'history') return <Lichsu10phut employeeCode={employeeCode} onBack={() => setView('welcome')} />;
  
  if (view === 'ke_hoach_danh_gia') return <KeHoachDanhGiaNoBo employeeCode={employeeCode} onBack={() => setView('tieuchuan_menu')} />;
  if (view === 'ke_hoach_y_thuc') return <KeHoachDanhGiaYThuc employeeCode={employeeCode} onBack={() => setView('tieuchuan_menu')} />;
  if (view === 'danh_gia_nang_luc') return <DanhGiaNangLuc employeeCode={employeeCode} onBack={() => setView('tieuchuan_menu')} />;
  if (view === 'dao_tao_cai_tien') return <DaoTaoThayDoiCaiTien onBack={() => setView('tieuchuan_menu')} />;
  if (view === 'hang_muc_tren_cao') return <HangMucTrenCao employeeCode={employeeCode} onBack={() => setView('tieuchuan_menu')} />;
  
  // 🟢 KẾT NỐI ROUTER ĐẾN 2 MÀN HÌNH MỚI
  if (view === 'danh_gia_16_tieu_chi') return <Danhgia16tieuchi onBack={() => setView('tieuchuan_menu')} />;
  if (view === 'danh_gia_10_phut_hang_ngay') return <Danhgia10phuthangngay onBack={() => setView('tieuchuan_menu')} />;

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex flex-col font-sans items-center w-full overflow-x-hidden">
      
      {/* Header */}
      <div className="bg-blue-600 text-white p-6 md:px-8 lg:px-12 rounded-b-[24px] md:rounded-b-[32px] shadow-lg shrink-0 w-full z-20 relative">
        <div className="w-full mx-auto">
          <div className="flex justify-between items-center mb-4">
            {view === 'welcome' ? (
              <div className="bg-blue-700/50 px-4 py-1.5 rounded-full text-xs flex items-center gap-2 font-bold shadow-sm">
                  <Icons.User className="w-4 h-4" /><span>{employeeCode}</span>
              </div>
            ) : (
              <button onClick={() => setView(view === 'tieuchuan_menu' ? 'welcome' : 'welcome')} className="p-2.5 bg-white/20 rounded-xl active:scale-90 transition-all hover:bg-white/30 backdrop-blur-sm">
                  <Icons.ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="bg-white text-blue-600 text-xs font-black px-3 py-1.5 rounded-lg shadow-sm uppercase tracking-wider">HTMP 5S</div>
          </div>
          <h1 className="text-2xl md:text-4xl font-black italic tracking-tight">
              {view === 'welcome' ? 'QUẢN LÝ 10 PHÚT' : view === 'grading' ? 'CHẤM ĐIỂM 5S' : 'TIÊU CHUẨN'}
          </h1>
        </div>
      </div>

      {/* --- MÀN HÌNH WELCOME --- */}
      {view === 'welcome' && (
        <div className="p-4 md:p-6 lg:p-8 flex flex-col lg:flex-row gap-6 lg:gap-8 w-full">
          <div className="flex flex-col gap-4 w-full lg:w-1/4 shrink-0">
            <button onClick={fetchChecklistData} className="bg-blue-600 text-white p-6 lg:p-8 rounded-3xl shadow-xl flex items-center lg:flex-col lg:items-start lg:justify-center gap-4 hover:bg-blue-700 active:scale-95 transition-all group">
              <div className="bg-white/20 p-4 rounded-2xl group-hover:scale-110 transition-transform shadow-inner"><Icons.Clipboard className="w-8 h-8 lg:w-10 lg:h-10" /></div>
              <div className="text-left">
                  <p className="font-black text-xl lg:text-2xl leading-tight">Bắt đầu chấm</p>
                  <p className="text-[10px] lg:text-xs opacity-80 font-bold uppercase tracking-widest mt-1">{currentDate}</p>
              </div>
            </button>

            <div className="grid grid-cols-2 gap-3 lg:gap-4">
               <button onClick={() => setView('history')} className="bg-white p-5 lg:p-6 rounded-3xl border border-blue-50 flex flex-col items-center gap-2 shadow-sm hover:shadow-md active:bg-blue-50 transition-all">
                  <div className="bg-orange-50 p-3 rounded-2xl"><Icons.History className="w-6 h-6 lg:w-8 lg:h-8 text-orange-500"/></div>
                  <span className="text-xs lg:text-sm font-black text-slate-600 uppercase tracking-widest mt-1">Lịch sử</span>
              </button>

              <button onClick={() => setView('tieuchuan_menu')} className="relative bg-white p-5 lg:p-6 rounded-3xl border border-blue-50 flex flex-col items-center gap-2 shadow-sm hover:shadow-md active:bg-blue-50 transition-all">
                  <Badge count={badges.tong_vde} />
                  <div className="bg-blue-50 p-3 rounded-2xl"><Icons.Clipboard className="w-6 h-6 lg:w-8 lg:h-8 text-blue-600"/></div>
                  <span className="text-xs lg:text-sm font-black text-slate-600 uppercase tracking-widest mt-1">Tiêu chuẩn</span>
              </button>
            </div>
          </div>

          <div className="bg-white p-5 md:p-8 rounded-3xl border border-blue-50 shadow-sm overflow-hidden flex-1 h-fit">
             <div className="flex justify-between items-end mb-6 border-b border-blue-50 pb-4">
               <h3 className="font-black text-sm md:text-base text-blue-900 uppercase tracking-widest">Theo dõi tuần này</h3>
             </div>
             
             {isLoadingMatrix ? <div className="py-20 text-center text-xs font-bold text-slate-300 animate-pulse">ĐANG ĐỒNG BỘ DỮ LIỆU...</div> : 
             <div className="overflow-x-auto custom-scrollbar pb-4">
               <table className="w-full text-xs md:text-sm min-w-[500px]">
                 <thead>
                   <tr className="text-slate-400 font-black uppercase tracking-wider">
                     <th className="text-left pb-4 pl-2">Hạng mục</th>
                     {weekDays.map(d => <th key={d.dateStr} className="pb-4 text-center">{d.dayName}</th>)}
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-50">
                   {matrixData.map(r => (
                     <tr key={r.name} className="hover:bg-slate-50/50 transition-colors group">
                       <td className="py-4 pl-2 font-bold text-slate-700 truncate lg:max-w-none max-w-[150px]">{r.name}</td>
                       {r.statuses.map((s,i) => (
                         <td key={i} className="text-center py-4">
                           <div className={`w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7 rounded-full mx-auto shadow-sm group-hover:scale-110 transition-transform ${s==='OK'?'bg-green-500':s==='NG'?'bg-red-500':'bg-slate-100 border border-slate-200'}`}></div>
                         </td>
                       ))}
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>}
          </div>
        </div>
      )}

      {/* --- MÀN HÌNH MENU TIÊU CHUẨN --- */}
      {view === 'tieuchuan_menu' && (
        <div className="p-4 md:p-8 w-full max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-6">
            
            {/* 🟢 NÚT ĐÁNH GIÁ 16 TIÊU CHÍ */}
            <button onClick={() => setView('danh_gia_16_tieu_chi')} className="relative w-full bg-white p-6 rounded-3xl border-t-4 border-t-indigo-600 border-slate-100 shadow-sm text-left flex flex-col items-start gap-4 hover:shadow-lg hover:-translate-y-1 active:scale-95 transition-all">
                <div className="bg-indigo-50 p-4 rounded-2xl text-indigo-600 shrink-0"><Icons.ListCheck className="w-8 h-8"/></div>
                <div className="flex-1">
                    <p className="font-black text-slate-800 text-base uppercase leading-tight mb-1.5">Lịch sử 16 tiêu chí</p>
                    <p className="text-xs text-slate-400 font-bold">Xem kết quả đánh giá</p>
                </div>
            </button>

            {/* 🟢 NÚT ĐÁNH GIÁ 10 PHÚT HẰNG NGÀY */}
            <button onClick={() => setView('danh_gia_10_phut_hang_ngay')} className="relative w-full bg-white p-6 rounded-3xl border-t-4 border-t-emerald-500 border-slate-100 shadow-sm text-left flex flex-col items-start gap-4 hover:shadow-lg hover:-translate-y-1 active:scale-95 transition-all">
                <div className="bg-emerald-50 p-4 rounded-2xl text-emerald-600 shrink-0"><Icons.History className="w-8 h-8"/></div>
                <div className="flex-1">
                    <p className="font-black text-slate-800 text-base uppercase leading-tight mb-1.5">Lịch sử 10 phút</p>
                    <p className="text-xs text-slate-400 font-bold">Xem lại đánh giá hàng ngày</p>
                </div>
            </button>

            <button onClick={() => setView('ke_hoach_danh_gia')} className="relative w-full bg-white p-6 rounded-3xl border-t-4 border-t-blue-500 border-slate-100 shadow-sm text-left flex flex-col items-start gap-4 hover:shadow-lg hover:-translate-y-1 active:scale-95 transition-all">
                <Badge count={badges.danh_gia_noi_bo} />
                <div className="bg-blue-50 p-4 rounded-2xl text-blue-600 shrink-0"><Icons.Clipboard className="w-8 h-8"/></div>
                <div className="flex-1">
                    <p className="font-black text-slate-800 text-base uppercase leading-tight mb-1.5">Đánh giá Nội bộ</p>
                    <p className="text-xs text-slate-400 font-bold">Kế hoạch đánh giá 5S</p>
                </div>
            </button>
            
            <button onClick={() => setView('ke_hoach_y_thuc')} className="relative w-full bg-white p-6 rounded-3xl border-t-4 border-t-purple-500 border-slate-100 shadow-sm text-left flex flex-col items-start gap-4 hover:shadow-lg hover:-translate-y-1 active:scale-95 transition-all">
                <Badge count={badges.y_thuc} />
                <div className="bg-purple-50 p-4 rounded-2xl text-purple-600 shrink-0"><Icons.Clipboard className="w-8 h-8"/></div>
                <div className="flex-1">
                    <p className="font-black text-slate-800 text-base uppercase leading-tight mb-1.5">Đánh giá Ý thức</p>
                    <p className="text-xs text-slate-400 font-bold">Ghi nhận vi phạm kỷ luật</p>
                </div>
            </button>
            
            <button onClick={() => setView('hang_muc_tren_cao')} className="relative w-full bg-white p-6 rounded-3xl border-t-4 border-t-cyan-500 border-slate-100 shadow-sm text-left flex flex-col items-start gap-4 hover:shadow-lg hover:-translate-y-1 active:scale-95 transition-all">
                <Badge count={badges.hang_muc_tren_cao} />
                <div className="bg-cyan-50 p-4 rounded-2xl text-cyan-600 shrink-0"><Icons.Ladder className="w-8 h-8"/></div>
                <div className="flex-1">
                    <p className="font-black text-slate-800 text-base uppercase leading-tight mb-1.5">Hạng mục Trên cao</p>
                    <p className="text-xs text-slate-400 font-bold">Báo cáo & khắc phục</p>
                </div>
            </button>

            <button onClick={() => setView('danh_gia_nang_luc')} className="relative w-full bg-white p-6 rounded-3xl border-t-4 border-t-teal-500 border-slate-100 shadow-sm text-left flex flex-col items-start gap-4 hover:shadow-lg hover:-translate-y-1 active:scale-95 transition-all">
                <div className="bg-teal-50 p-4 rounded-2xl text-teal-600 shrink-0"><Icons.Clipboard className="w-8 h-8"/></div>
                <div className="flex-1">
                    <p className="font-black text-slate-800 text-base uppercase leading-tight mb-1.5">Đánh giá Năng lực</p>
                    <p className="text-xs text-slate-400 font-bold">Điểm thực hành 5S cá nhân</p>
                </div>
            </button>
            
            <button onClick={() => setView('dao_tao_cai_tien')} className="relative w-full bg-white p-6 rounded-3xl border-t-4 border-t-amber-500 border-slate-100 shadow-sm text-left flex flex-col items-start gap-4 hover:shadow-lg hover:-translate-y-1 active:scale-95 transition-all">
                <Badge count={badges.dao_tao} />
                <div className="bg-amber-50 p-4 rounded-2xl text-amber-600 shrink-0"><Icons.BookOpen className="w-8 h-8"/></div>
                <div className="flex-1">
                    <p className="font-black text-slate-800 text-base uppercase leading-tight mb-1.5">Đào tạo Cải tiến</p>
                    <p className="text-xs text-slate-400 font-bold">Xem và cập nhật lịch đào tạo</p>
                </div>
            </button>

          </div>
        </div>
      )}

      {/* --- MÀN HÌNH CHẤM ĐIỂM GRADING --- */}
      {view === 'grading' && (
        <div className="flex-1 w-full flex flex-col lg:flex-row h-[calc(100vh-120px)] lg:overflow-hidden">
          {referenceImages.length > 0 && (
            <div className="w-full lg:w-1/2 p-4 md:p-6 lg:p-8 lg:overflow-y-auto custom-scrollbar flex flex-col gap-4 lg:border-r border-slate-200">
              <div className="sticky top-0 bg-[#f1f5f9] z-10 py-2">
                 <h3 className="font-black text-sm md:text-base text-blue-900 uppercase tracking-widest">Ảnh tham chiếu chuẩn</h3>
              </div>
              <div className="flex flex-col gap-4">
                {referenceImages.map((img, idx) => (
                    <div key={idx} className="rounded-xl border-2 border-slate-200 overflow-hidden bg-white shadow-sm">
                      <SecureImage path={img} apiToken={API_TOKEN} />
                    </div>
                ))}
              </div>
            </div>
          )}

          <div className={`w-full ${referenceImages.length > 0 ? 'lg:w-1/2' : 'w-full'} flex flex-col p-4 md:p-6 lg:p-8 lg:overflow-y-auto custom-scrollbar pb-32 lg:pb-8 relative`}>
            <div className="sticky top-0 bg-[#f1f5f9] z-10 py-2 mb-1 flex justify-between items-center">
               <h3 className="font-black text-sm md:text-base text-blue-900 uppercase tracking-widest">Hạng mục kiểm tra</h3>
               <button 
                 onClick={() => { setEditingTimes(checklistItems.map(i => ({...i}))); setShowEditTimeModal(true); }} 
                 className="bg-white border border-blue-200 text-blue-600 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm hover:bg-blue-50 active:scale-95 transition-all"
               >
                 Sửa hạng mục
               </button>
            </div>
            
            <div className="flex flex-col gap-2 flex-1">
              {checklistItems.map((it, idx) => (
                <div key={idx} className={`p-2.5 md:p-3 rounded-xl border transition-all hover:shadow-sm flex flex-col sm:flex-row sm:items-center gap-2 justify-between ${it.tinh_trang==='OK'?'bg-blue-50 border-blue-200':it.tinh_trang==='NG'?'bg-red-50 border-red-200':'bg-white border-slate-200'}`}>
                  <div className="flex-1">
                    <p className="font-black text-xs md:text-sm text-slate-800 leading-tight">
                       {idx+1}. {it.hang_muc} 
                       <span className="text-blue-500 ml-1 text-[10px] md:text-xs">({it.thoi_gian || 0} phút)</span>
                    </p>
                    <p className="text-[9px] md:text-[10px] text-slate-500 font-medium mt-0.5 italic leading-tight">{it.cach_thuc || "Không có ghi chú."}</p>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button onClick={() => { const n = [...checklistItems]; n[idx].tinh_trang='OK'; n[idx].error_note=''; setChecklistItems(n); }} className={`w-9 h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center transition-all ${it.tinh_trang==='OK'?'bg-blue-600 text-white shadow-md scale-105':'bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-blue-600'}`}><Icons.Check className="w-4 h-4 md:w-5 md:h-5"/></button>
                    <button onClick={() => { setCurrentErrorItemIndex(idx); setTempErrorNote(it.error_note); setShowErrorModal(true); }} className={`w-9 h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center transition-all ${it.tinh_trang==='NG'?'bg-red-600 text-white shadow-md scale-105':'bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-red-600'}`}><Icons.X className="w-4 h-4 md:w-5 md:h-5"/></button>
                  </div>
                </div>
              ))}
            </div>

            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-xl border-t border-slate-200 z-40 lg:sticky lg:bg-transparent lg:border-none lg:p-0 lg:mt-6">
              <button onClick={handleSave} disabled={isLoading} className="w-full bg-blue-600 text-white py-3.5 md:py-4 rounded-xl md:rounded-full font-black text-xs md:text-sm shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all uppercase tracking-widest disabled:opacity-50">
                {isLoading ? "ĐANG LƯU KẾT QUẢ..." : "GỬI KẾT QUẢ CHẤM ĐIỂM"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL SỬA THỜI GIAN HẠNG MỤC --- */}
      {showEditTimeModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-end md:items-center justify-center p-0 md:p-4 transition-opacity">
          <div className="bg-white w-full md:max-w-lg rounded-t-[32px] md:rounded-[32px] p-6 md:p-8 animate-in slide-in-from-bottom md:zoom-in-95 duration-300 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center mb-6 shrink-0">
               <div>
                 <h3 className="font-black text-xl text-slate-800 uppercase tracking-tight">Sửa hạng mục</h3>
                 <p className="text-xs text-slate-400 mt-1 font-bold uppercase tracking-widest">Cập nhật thời gian kiểm tra</p>
               </div>
               <button onClick={()=>setShowEditTimeModal(false)} className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 font-bold text-xl hover:bg-slate-200 transition-colors">&times;</button>
            </div>
            
            <div className="overflow-y-auto space-y-3 px-1 pb-4 flex-1 custom-scrollbar">
              {editingTimes.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center bg-slate-50 p-3 rounded-2xl border border-slate-100">
                   <p className="text-xs font-bold text-slate-700 flex-1 pr-2 truncate">{idx+1}. {item.hang_muc}</p>
                   <div className="flex items-center gap-2 shrink-0">
                     <input 
                       type="number" 
                       min="0" 
                       value={item.thoi_gian} 
                       onChange={(e) => { 
                         const n = [...editingTimes]; 
                         n[idx].thoi_gian = parseInt(e.target.value) || 0; 
                         setEditingTimes(n); 
                       }} 
                       className="w-16 p-2 rounded-xl text-center text-xs font-black text-blue-600 border border-slate-200 outline-none focus:border-blue-400 bg-white" 
                     />
                     <span className="text-[10px] font-bold text-slate-400 uppercase">phút</span>
                   </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3 mt-4 shrink-0 pt-4 border-t border-slate-100">
              <button onClick={()=>setShowEditTimeModal(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-colors">Hủy Bỏ</button>
              <button onClick={saveTimeData} disabled={isSavingTime} className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-black text-xs shadow-xl shadow-blue-200 uppercase tracking-widest hover:bg-blue-700 transition-colors disabled:opacity-50">
                {isSavingTime ? "ĐANG LƯU..." : "LƯU CẬP NHẬT"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL LỖI NG --- */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-end md:items-center justify-center p-0 md:p-4 transition-opacity">
          <div className="bg-white w-full md:max-w-lg rounded-t-[32px] md:rounded-[32px] p-6 md:p-8 animate-in slide-in-from-bottom md:zoom-in-95 duration-300 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center mb-6 shrink-0">
               <div>
                 <h3 className="font-black text-xl text-slate-800 uppercase tracking-tight">Báo cáo lỗi NG</h3>
                 <p className="text-xs text-slate-400 mt-1 font-bold uppercase tracking-widest">Mô tả và chụp ảnh thực tế</p>
               </div>
               <button onClick={()=>setShowErrorModal(false)} className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 font-bold text-xl hover:bg-slate-200 transition-colors">&times;</button>
            </div>
            
            <div className="overflow-y-auto space-y-5 px-1 pb-4">
              <textarea className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-2xl text-sm md:text-base outline-none focus:border-red-400 focus:bg-white transition-all font-medium resize-none shadow-inner" rows={4} placeholder="Vui lòng mô tả chi tiết lỗi vi phạm tại đây..." value={tempErrorNote} onChange={e => setTempErrorNote(e.target.value)}/>
              
              <div className="bg-red-50/50 p-4 rounded-2xl border-2 border-dashed border-red-200">
                 <label className="block text-xs font-black text-red-600 uppercase tracking-widest mb-3">Tải ảnh chụp minh chứng</label>
                 <input type="file" accept="image/*" capture="environment" className="block w-full text-xs text-slate-500 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-white file:text-red-600 hover:file:bg-red-50 file:shadow-sm transition-all cursor-pointer" onChange={e => setTempErrorFile(e.target.files[0])}/>
              </div>
            </div>

            <div className="flex gap-3 mt-4 shrink-0 pt-4 border-t border-slate-100">
              <button onClick={()=>setShowErrorModal(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-colors">Hủy Bỏ</button>
              <button onClick={() => { 
                  const n = [...checklistItems]; 
                  n[currentErrorItemIndex].tinh_trang='NG'; n[currentErrorItemIndex].error_note=tempErrorNote; n[currentErrorItemIndex].error_file=tempErrorFile; 
                  setChecklistItems(n); setShowErrorModal(false); setTempErrorNote(''); setTempErrorFile(null);
              }} className="flex-[2] py-4 bg-red-600 text-white rounded-2xl font-black text-xs shadow-xl shadow-red-200 uppercase tracking-widest hover:bg-red-700 transition-colors">Xác Nhận Lỗi</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Ql10Phut;