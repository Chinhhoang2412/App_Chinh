import React, { useState, useEffect } from 'react';
import ModelQuanLy10PhutDauNgay from './ModelQuanLy10PhutDauNgay'; 

// --- CẤU HÌNH ---
const BASE_URL = "https://apps.htmp.vn:444"; 
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
const DOCTYPE_NAME = "CS 5s 10 phut dau ngay";
const API_DSNV = "https://ungdung.htmp.vn/api/dsnvall";
const API_HISTORY = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_employee_5s_history"; 

// --- CẬP NHẬT ĐÚNG ĐƯỜNG DẪN API PORT 8000 CỦA BẠN ---
const API_EMP_LIST = "http://apps.htmp.vn:8000/api/method/ql_cong_viec_htmp.api.5s1.get_employee_list_by_dept";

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

// URL CHO UPLOAD ẢNH
const UPLOAD_TEMP_URL = "https://apps.htmp.vn:445/api/upload-temp-kaizen";
const COMMIT_IMAGE_URL = "https://apps.htmp.vn:445/api/commit-kaizen-image";

const QuanLy5S10Phut = () => {
  const [currentUserMaNv, setCurrentUserMaNv] = useState("");
  const [currentUserBoPhan, setCurrentUserBoPhan] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [summaryData, setSummaryData] = useState({});
  const [weekDays, setWeekDays] = useState([]);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const currentDate = new Date();
  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [year, setYear] = useState(currentDate.getFullYear());
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [allStaff, setAllStaff] = useState([]);
  const [masterHangMuc, setMasterHangMuc] = useState([]);
  const [dsBoPhan, setDsBoPhan] = useState([]); 
  const [filteredBoPhan, setFilteredBoPhan] = useState([]);

  const [selectedImg, setSelectedImg] = useState(null);
  const [editingRow, setEditingRow] = useState(null);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [isUploadingKP, setIsUploadingKP] = useState(false);

  // --- THÊM STATE CHO TÍNH NĂNG ĐĂNG KÝ NGHỈ ---
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveStaffList, setLeaveStaffList] = useState([]);
  const [empSearchTerm, setEmpSearchTerm] = useState("");
  const [showEmpDropdown, setShowEmpDropdown] = useState(false);
  const [leaveEmployee, setLeaveEmployee] = useState(null);
  
  const [leaveDates, setLeaveDates] = useState([]);
  const [leaveMode, setLeaveMode] = useState("range"); 
  const [leaveStart, setLeaveStart] = useState("");
  const [leaveEnd, setLeaveEnd] = useState("");
  const [leaveSingle, setLeaveSingle] = useState("");
  const [isSubmittingLeave, setIsSubmittingLeave] = useState(false);

  useEffect(() => {
    const getDefaultRange = () => {
      const now = new Date();
      const dayOfWeek = now.getDay(); 
      const diffToCurrentMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const currentMonday = new Date(now);
      currentMonday.setDate(now.getDate() - diffToCurrentMonday); 
      const currentSunday = new Date(currentMonday);
      currentSunday.setDate(currentMonday.getDate() + 6); 
      return {
        start: currentMonday.toISOString().split('T')[0],
        end: currentSunday.toISOString().split('T')[0]
      };
    };

    const range = getDefaultRange();
    setStartDate(range.start);
    setEndDate(range.end);

    const stored = localStorage.getItem('employee');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        const maNv = parsed.ma_nv || parsed.manv || ""; 
        setCurrentUserMaNv(maNv);
        
        if (maNv === ADMIN_ID) {
          setCurrentUserBoPhan("IT"); 
        } else {
          const currentDept = parsed.bo_phan || parsed.phong_ban || "";
          setCurrentUserBoPhan(currentDept);
        }

      } catch (e) {
        console.error("Lỗi parse JSON từ localStorage:", e);
      }
    }
  }, []);

  const generateDateArray = (start, end) => {
    const arr = [];
    let dt = new Date(start);
    const endDt = new Date(end);
    while (dt <= endDt) {
      arr.push({ 
        dateStr: dt.toISOString().split('T')[0], 
        dayName: dt.getDay() === 0 ? 'CN' : `T${dt.getDay() + 1}` 
      });
      dt.setDate(dt.getDate() + 1);
    }
    return arr;
  };

  const fetchSummary = async () => {
    if (!currentUserBoPhan || !startDate || !endDate) return; 
    setLoadingSummary(true);
    const days = generateDateArray(startDate, endDate);
    setWeekDays(days);
    try {
      const res = await fetch(`${API_HISTORY}?bo_phan=${currentUserBoPhan}&tu_ngay=${startDate}&den_ngay=${endDate}`, {
        headers: { 'Authorization': TOKEN }
      });
      const result = await res.json();
      if (result.message?.status === "success") {
        setSummaryData(result.message.data);
      }
    } catch (e) { 
      console.error("Lỗi fetch Heatmap:", e); 
    } finally { 
      setLoadingSummary(false); 
    }
  };

  useEffect(() => { 
    if(startDate && endDate) {
      fetchSummary(); 
    }
  }, [startDate, endDate, currentUserBoPhan]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const resStaff = await fetch(API_DSNV);
        const dataStaff = await resStaff.json();
        setAllStaff(dataStaff || []);

        const resHm = await fetch(`${BASE_URL}/api/resource/QL hang muc?fields=["hang_muc","cach_thuc"]&limit_page_length=None`, {
          headers: { 'Authorization': TOKEN }
        });
        const dataHm = await resHm.json();
        setMasterHangMuc(dataHm.data || []);

        const resBp = await fetch(`${BASE_URL}/api/resource/HCNS - Bo phan?fields=["name"]&limit_page_length=None`, {
          headers: { 'Authorization': TOKEN }
        });
        const dataBp = await resBp.json();
        setDsBoPhan(dataBp.data || []);
      } catch (e) { 
        console.error("Lỗi lấy dữ liệu ban đầu:", e); 
      }
    };
    fetchInitialData();
  }, []);

  // Gọi API lấy DS nhân viên khi mở Modal đăng ký nghỉ
  useEffect(() => {
    if (showLeaveModal && currentUserBoPhan) {
      setEmpSearchTerm("");
      setLeaveEmployee(null);
      fetch(`${API_EMP_LIST}?bo_phan=${currentUserBoPhan}`, {
        headers: { 
          'Authorization': TOKEN,
          'Content-Type': 'application/json' 
        }
      })
      .then(async res => {
        if (!res.ok) {
           const errData = await res.text();
           console.error("Lỗi API NV:", errData);
           throw new Error("Không thể tải danh sách nhân viên");
        }
        return res.json();
      })
      .then(data => {
        if (data.message?.status === "success") {
          setLeaveStaffList(data.message.data || []);
        }
      })
      .catch(err => console.error("Lỗi fetch employee list:", err));
    }
  }, [showLeaveModal, currentUserBoPhan]);

  const fetchData = async () => {
    if (!currentUserBoPhan) return; 
    setLoading(true);
    try {
      const startOfMonth = `${year}-${String(month).padStart(2, '0')}-01`;
      const endOfMonth = `${year}-${String(month).padStart(2, '0')}-${new Date(year, month, 0).getDate()}`;
      
      const filters = JSON.stringify([
        ["date_kt", ">=", startOfMonth], 
        ["date_kt", "<=", endOfMonth], 
        ["so_vd", ">", 0],
        ["bo_phan", "=", currentUserBoPhan] 
      ]);
      
      const url = `${BASE_URL}/api/resource/${encodeURIComponent(DOCTYPE_NAME)}?filters=${filters}&fields=["*"]&limit_page_length=None`;
      const response = await fetch(url, { headers: { 'Authorization': TOKEN } });
      const result = await response.json();
      
      const fullDetails = await Promise.all(
        (result.data || []).map(async (doc) => {
          const res = await fetch(`${BASE_URL}/api/resource/${encodeURIComponent(DOCTYPE_NAME)}/${doc.name}`, { 
            headers: { 'Authorization': TOKEN } 
          });
          const detail = await res.json();
          return detail.data;
        })
      );
      setData(fullDetails);
    } catch (err) { 
      setError("Lỗi kết nối Server."); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { 
    if (isExpanded) {
      fetchData(); 
    }
  }, [month, year, currentUserBoPhan, isExpanded]);

  const handleBoPhanInput = (val) => {
    setEditingRow({ ...editingRow, formData: { ...editingRow.formData, bo_phan_xl: val } });
    if (val.length > 0) {
      const suggestions = dsBoPhan.filter(bp => bp.name.toLowerCase().includes(val.toLowerCase())).slice(0, 10);
      setFilteredBoPhan(suggestions);
    } else {
      setFilteredBoPhan(dsBoPhan.slice(0, 10));
    }
  };

  const handleUploadImageKP = async (file) => {
    if (!file) return;
    setIsUploadingKP(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const upRes = await fetch(UPLOAD_TEMP_URL, { method: "POST", body: fd });
      const tempObj = await upRes.json();

      const cmRes = await fetch(COMMIT_IMAGE_URL, {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: tempObj.fileName })
      });
      const finalImg = await cmRes.json();

      setEditingRow({
        ...editingRow,
        formData: { ...editingRow.formData, anh_sau_kp: finalImg.imagePath } 
      });
    } catch (err) {
      alert("Lỗi khi upload ảnh khắc phục: " + err.message);
    } finally {
      setIsUploadingKP(false);
    }
  };

  const handleSaveUpdate = async () => {
    if (!editingRow) return;

    setLoading(true);
    try {
      const originalDoc = data.find(d => d.name === editingRow.docName);
      if (!originalDoc) throw new Error("Không tìm thấy bản ghi gốc.");

      const updatedTable = originalDoc.bang_10_phut.map((item, idx) => {
        if (idx === editingRow.rowIndex) {
            return { 
                ...item, 
                bien_phap: editingRow.formData.bien_phap,
                bo_phan_xl: editingRow.formData.bo_phan_xl, 
                han_dinh: editingRow.formData.han_dinh,
                anh_sau_kp: editingRow.formData.anh_sau_kp 
            };
        }
        return item;
      });

      const payload = { 
          bang_10_phut: updatedTable
      };

      const allNgItems = updatedTable.filter(item => item.tinh_trang === 'NG');

      const isAllResolved = allNgItems.every(item => 
          item.bien_phap && item.bo_phan_xl && item.han_dinh && item.anh_sau_kp
      );

      const isCurrentRowFull = editingRow.formData.bien_phap && 
                               editingRow.formData.bo_phan_xl && 
                               editingRow.formData.han_dinh && 
                               editingRow.formData.anh_sau_kp;

      if (isAllResolved) {
          payload.trang_thai = "Chờ nhân viên đánh giá";
      }

      const response = await fetch(`${BASE_URL}/api/resource/${encodeURIComponent(DOCTYPE_NAME)}/${editingRow.docName}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        if (isAllResolved) {
            alert("Tuyệt vời! Đã xử lý TOÀN BỘ lỗi trong phiếu. Trạng thái đã chuyển sang: Chờ nhân viên đánh giá.");
        } else if (isCurrentRowFull) {
            alert("Đã hoàn tất xử lý cho lỗi này. Phiếu vẫn còn lỗi khác cần xử lý!");
        } else {
            alert("Đã lưu nháp. Bạn vẫn cần bổ sung thông tin cho lỗi này.");
        }
        setEditingRow(null);
        fetchData();
      } else { 
        const errJson = await response.json();
        alert("Lỗi từ server: " + (errJson._server_messages || "Không rõ nguyên nhân")); 
      }
    } catch (err) { 
      alert("Lỗi kết nối khi lưu!"); 
    } finally { 
      setLoading(false); 
    }
  };

  // --- LOGIC XỬ LÝ ĐĂNG KÝ NGHỈ ---
  const handleAddDatesToList = () => {
    let newDates = [];
    if (leaveMode === "range" && leaveStart && leaveEnd) {
      let current = new Date(leaveStart);
      const end = new Date(leaveEnd);
      if (current > end) {
        alert("Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu!");
        return;
      }
      while (current <= end) {
        newDates.push(current.toISOString().split('T')[0]);
        current.setDate(current.getDate() + 1);
      }
    } else if (leaveMode === "single" && leaveSingle) {
      newDates.push(leaveSingle);
    } else {
      alert("Vui lòng chọn ngày hợp lệ!");
      return;
    }

    setLeaveDates(prev => {
      const merged = [...new Set([...prev, ...newDates])];
      return merged.sort();
    });
    setLeaveSingle("");
  };

  const handleRemoveDate = (dateToRemove) => {
    setLeaveDates(prev => prev.filter(d => d !== dateToRemove));
  };

  const submitLeaveRegistration = async () => {
    if (!leaveEmployee) return alert("Vui lòng chọn nhân viên!");
    if (leaveDates.length === 0) return alert("Vui lòng chọn ít nhất 1 ngày nghỉ!");

    setIsSubmittingLeave(true);
    let successCount = 0;
    
    try {
      // Map mảng danh_sach_hang_muc để đẩy vào bảng con
      const bangConData = (leaveEmployee.danh_sach_hang_muc || []).map(item => ({
        hang_muc: item.hang_muc
      }));

      for (const date of leaveDates) {
        const payload = {
          ma_nv: leaveEmployee.ma_nv,
          ten_nv: leaveEmployee.ten_nv, 
          bo_phan: leaveEmployee.bo_phan || currentUserBoPhan, 
          date_kt: date,
          so_vd: 0, 
          trang_thai: "Nghỉ",
          bang_10_phut: bangConData // Chèn dữ liệu mảng hạng mục tương ứng của NV vào Doctype
        };

        const res = await fetch(`${BASE_URL}/api/resource/${encodeURIComponent(DOCTYPE_NAME)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
           successCount++;
        } else {
           const errText = await res.text();
           console.error("FRAPPE ERROR (500):", errText);
           throw new Error(`Frappe báo lỗi (F12 Console để xem chi tiết): ${res.status}`);
        }
      }
      
      alert(`Đăng ký nghỉ thành công ${successCount}/${leaveDates.length} ngày!`);
      setShowLeaveModal(false);
      setLeaveDates([]);
      setLeaveEmployee(null);
      setEmpSearchTerm("");
      fetchSummary();
    } catch (e) {
      alert("Có lỗi xảy ra khi lưu ngày nghỉ: " + e.message);
    } finally {
      setIsSubmittingLeave(false);
    }
  };

  const getImageUrl = (anh) => {
    if (!anh) return "";
    if (anh.startsWith("http")) return anh;
    const cleanPath = anh.startsWith('/') ? anh : `/${anh}`;
    return `https://apps.htmp.vn:445${cleanPath}`; 
  };

  const renderEmployeeMatrix = (maNv, info) => {
    const allHangMuc = new Set();
    info.lich_su_check.forEach(check => {
      check.chi_tiet.forEach(item => { if (item.hang_muc) allHangMuc.add(item.hang_muc); });
    });
    return (
      <div key={maNv} className="bg-white border border-blue-100 rounded-xl shadow-sm overflow-hidden mb-4">
        <div className="bg-blue-50 px-4 py-2 border-b border-blue-100 flex justify-between items-center">
          <span className="font-bold text-blue-900 text-xs">{maNv} - {info.ho_va_ten}</span>
          <span className="text-[10px] font-bold text-blue-500 uppercase">Ma trận 5S</span>
        </div>
        <div className="p-2 overflow-x-auto">
          <table className="w-full text-[10px]">
            <thead>
              <tr className="text-gray-500 font-bold uppercase">
                <th className="text-left pb-2 pl-2">Hạng mục</th>
                {weekDays.map(d => ( 
                    <th key={d.dateStr} className="text-center pb-2 w-8">{d.dayName}</th> 
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[...allHangMuc].map(hmName => (
                <tr key={hmName} className="hover:bg-gray-50">
                  <td className="py-1.5 pl-2 font-medium text-gray-700 truncate max-w-[120px]" title={hmName}>{hmName}</td>
                  {weekDays.map(d => {
                    const dayCheck = info.lich_su_check.find(c => c.ngay_kt === d.dateStr);
                    const itemDetail = dayCheck?.chi_tiet.find(i => i.hang_muc === hmName);
                    const status = itemDetail?.tinh_trang || dayCheck?.trang_thai; 
                    
                    let dotColorClass = 'bg-gray-200';
                    let tooltipText = `${d.dateStr}: Chưa check`;

                    if (status === 'OK') {
                      dotColorClass = 'bg-green-500';
                      tooltipText = `${d.dateStr}: OK`;
                    } else if (status === 'NG-Đã xử lý') {
                      dotColorClass = 'bg-yellow-400';
                      tooltipText = `${d.dateStr}: NG - Đã xử lý`;
                    } else if (status === 'NG') {
                      dotColorClass = 'bg-red-500';
                      tooltipText = `${d.dateStr}: NG`;
                    } else if (status === 'Nghỉ' || status === 'Nghi') {
                      dotColorClass = 'bg-purple-500'; 
                      tooltipText = `${d.dateStr}: Nghỉ`;
                    } else if (!status && d.dayName === 'CN') {
                      dotColorClass = 'bg-gray-500';
                      tooltipText = `${d.dateStr}: Chủ nhật (Trống)`;
                    }

                    return (
                      <td key={d.dateStr} className="text-center">
                        <div className={`w-2.5 h-2.5 rounded-full mx-auto shadow-sm ${dotColorClass}`} title={tooltipText}></div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  if (!currentUserBoPhan) {
    return ( 
      <div className="flex items-center justify-center min-h-screen bg-gray-50"> 
        <div className="text-blue-600 font-bold animate-pulse text-lg">Đang tải thông tin người dùng...</div> 
      </div> 
    );
  }

  // --- HÀM TÌM KIẾM NHÂN VIÊN TRONG MODAL NGHỈ (Sử dụng key ten_nv) ---
  const filteredLeaveEmps = leaveStaffList.filter(emp => 
    emp.ma_nv.toLowerCase().includes(empSearchTerm.toLowerCase()) || 
    (emp.ten_nv && emp.ten_nv.toLowerCase().includes(empSearchTerm.toLowerCase()))
  );

  return (
    <div className="p-4 max-w-7xl mx-auto font-sans text-gray-800 bg-gray-50 min-h-screen relative">
      {!isExpanded ? (
        <div className="animate-in fade-in duration-500">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 bg-white p-6 rounded-2xl shadow-sm border">
            <div>
              <h1 className="text-2xl font-black text-blue-900 uppercase tracking-tight m-0">Bảng Theo Dõi - BP {currentUserBoPhan}</h1>
              <div className="flex items-center gap-3 mt-4 flex-wrap">
                
                {currentUserMaNv === ADMIN_ID && (
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-orange-500 uppercase ml-1">Admin: Chọn BP Xem</span>
                    <select 
                      value={currentUserBoPhan} 
                      onChange={(e) => setCurrentUserBoPhan(e.target.value)}
                      className="border-2 border-orange-300 rounded-lg p-2 text-sm font-bold text-orange-700 outline-none focus:ring-2 focus:ring-orange-200 bg-orange-50 cursor-pointer"
                    >
                      {ADMIN_DEPARTMENTS.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 uppercase ml-1">Từ ngày</span>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="border rounded-lg p-2 text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-200"/>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-gray-400 uppercase ml-1">Đến ngày</span>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="border rounded-lg p-2 text-sm font-bold text-gray-700 outline-none focus:ring-2 focus:ring-blue-200"/>
                </div>
                <button onClick={fetchSummary} className="mt-4 p-2 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm">🔄</button>
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <button onClick={() => { setIsExpanded(true); fetchData(); }} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold shadow-md hover:bg-blue-700 active:scale-95 transition-all text-sm"> 
                  Xem chi tiết lỗi NG 
              </button>
              <button onClick={() => setShowLeaveModal(true)} className="bg-purple-600 text-white px-6 py-2 rounded-lg font-bold shadow-md hover:bg-purple-700 active:scale-95 transition-all text-sm"> 
                  🛌 Đăng ký Nghỉ 
              </button>
            </div>
          </div>
          
          {/* --- BẢNG CHÚ GIẢI (LEGEND) --- */}
          {!loadingSummary && Object.entries(summaryData).length > 0 && (
            <div className="mb-4 flex items-center justify-center sm:justify-start gap-4 text-[11px] font-bold text-gray-600 bg-white p-3 rounded-xl border shadow-sm w-fit mx-auto sm:mx-0 flex-wrap">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-green-500 shadow-sm"></div> OK</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-red-500 shadow-sm"></div> NG</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-yellow-400 shadow-sm"></div> NG - Đã xử lý</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-purple-500 shadow-sm"></div> Nghỉ</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-gray-500 shadow-sm"></div> Chủ nhật (Trống)</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-gray-200 shadow-sm border border-gray-300"></div> Chưa check</div>
            </div>
          )}

          {loadingSummary ? ( 
            <div className="text-center py-20 text-gray-500 font-bold animate-pulse">Đang tải ma trận dữ liệu...</div> 
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(summaryData).length > 0 ? ( 
                  Object.entries(summaryData).map(([maNv, info]) => renderEmployeeMatrix(maNv, info)) 
              ) : (
                <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-gray-300"> 
                    <p className="text-gray-400">Không có dữ liệu check 5S trong khoảng thời gian này.</p> 
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="animate-in slide-in-from-right-5 duration-300">
          <div className="relative flex items-center justify-center mb-6 mt-2">
            <div className="absolute left-0 flex items-center gap-2">
              <button onClick={() => setIsExpanded(false)} className="bg-white border px-3 py-1 rounded-lg text-sm text-gray-500 font-bold shadow-sm hover:bg-gray-100"> 
                ⬅️ Trở lại 
              </button>
              <div className="bg-white border px-3 py-1 rounded-lg text-sm text-gray-500 font-bold shadow-sm"> 
                BP: <span className="text-blue-700">{currentUserBoPhan || '...'}</span> 
              </div>
            </div>
            <h1 className="text-2xl font-black text-blue-900 uppercase tracking-tight m-0">Kiểm soát lỗi 5S - HTMP</h1>
            <button onClick={() => setShowConfigModal(true)} className="absolute right-0 bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-bold hover:bg-blue-200 transition-colors shadow-sm text-sm border border-blue-200"> 
                ⚙️ Quản lý hạng mục 
            </button>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm mb-6 flex gap-4 justify-center items-center border flex-wrap">
            
            {currentUserMaNv === ADMIN_ID && (
              <select 
                value={currentUserBoPhan} 
                onChange={(e) => setCurrentUserBoPhan(e.target.value)}
                className="border-2 border-orange-300 rounded-lg p-2 font-bold text-orange-700 outline-none focus:ring-2 focus:ring-orange-200 bg-orange-50 cursor-pointer mr-4"
              >
                {ADMIN_DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            )}

            <select value={month} onChange={(e) => setMonth(parseInt(e.target.value))} className="border rounded-lg p-2 font-bold text-gray-700"> 
                {Array.from({ length: 12 }, (_, i) => <option key={i+1} value={i+1}>Tháng {i+1}</option>)} 
            </select>
            <select value={year} onChange={(e) => setYear(parseInt(e.target.value))} className="border rounded-lg p-2 font-bold text-gray-700"> 
                {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)} 
            </select>
            <button onClick={fetchData} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 shadow-md transition-all active:scale-95">Lọc NG</button>
          </div>

          <div className="space-y-4">
            {loading ? ( 
                <div className="text-center py-10 text-gray-500 animate-pulse font-bold">Đang tải dữ liệu...</div> 
            ) : data.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300"> 
                  <p className="text-gray-400 text-lg">Không có lỗi NG nào được ghi nhận cho bộ phận <strong className="text-blue-600">{currentUserBoPhan}</strong> trong tháng này.</p> 
              </div>
            ) : (
              data.map((ticket) => (
                <div key={ticket.name} className="bg-white rounded-xl shadow border overflow-hidden">
                  <div className="bg-blue-900 text-white p-3 flex justify-between items-center">
                    <span className="font-bold">{ticket.ten_nv} ({ticket.ma_nv}) - {ticket.bo_phan}</span>
                    <div className="flex gap-2 items-center">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                          ticket.trang_thai === "Chờ leader tiếp nhận" ? "bg-orange-500" : 
                          ticket.trang_thai === "Chờ nhân viên đánh giá" ? "bg-blue-500" : 
                          ticket.trang_thai === "Đã xử lý" ? "bg-green-500" : "bg-gray-500"
                      }`}>
                          {ticket.trang_thai || "Mới"}
                      </span>
                      <span className="bg-blue-700 px-3 py-1 rounded text-sm font-mono">{ticket.date_kt}</span>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr className="text-[10px] text-gray-500 uppercase border-b">
                          <th className="p-3 text-center w-12">#</th>
                          <th className="p-3 text-left">Hạng mục vi phạm</th>
                          <th className="p-3 text-left w-1/4">Vấn đề</th>
                          <th className="p-3 text-center w-28">Ảnh vi phạm</th>
                          <th className="p-3 text-center w-28">Ảnh khắc phục</th>
                          <th className="p-3 text-left bg-blue-50/50 w-64">Phản hồi (Click sửa)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {ticket.bang_10_phut?.filter(item => item.tinh_trang === 'NG').map((item, idx) => (
                          <tr key={idx} className={`group transition-colors ${!item.bo_phan_xl ? 'bg-red-50 hover:bg-red-100' : 'bg-white hover:bg-blue-50/30'}`}>
                            <td className={`p-3 text-center font-bold ${!item.bo_phan_xl ? 'text-red-400' : 'text-gray-400'}`}>{idx + 1}</td>
                            <td className="p-3 font-bold text-gray-800">{item.hang_muc}</td>
                            <td className="p-3 text-red-600 italic">⚠️ {item.van_de}</td>
                            <td className="p-3 text-center">
                              {item.anh ? ( 
                                  <img src={getImageUrl(item.anh)} className="w-16 h-16 object-cover rounded shadow-sm border cursor-zoom-in inline-block hover:scale-105 transition-transform" onClick={() => setSelectedImg(getImageUrl(item.anh))} alt="Ảnh lỗi" onError={(e) => { e.target.src = 'https://via.placeholder.com/80?text=Lỗi+Ảnh'; }} /> 
                              ) : ( 
                                  <span className="text-[10px] text-gray-400">Không có ảnh</span> 
                              )}
                            </td>
                            <td className="p-3 text-center border-l">
                              {item.anh_sau_kp ? ( 
                                  <img src={getImageUrl(item.anh_sau_kp)} className="w-16 h-16 object-cover rounded shadow-sm border cursor-zoom-in inline-block hover:scale-105 transition-transform" onClick={() => setSelectedImg(getImageUrl(item.anh_sau_kp))} alt="Ảnh KP" onError={(e) => { e.target.src = 'https://via.placeholder.com/80?text=Lỗi+Ảnh'; }} /> 
                              ) : ( 
                                  <span className="text-[10px] text-gray-400">Chưa có ảnh</span> 
                              )}
                            </td>
                            <td 
                                className={`p-3 cursor-pointer transition-colors border-l ${ticket.trang_thai === 'Chờ leader tiếp nhận' ? (!item.bo_phan_xl ? 'bg-red-100/50 hover:bg-red-200' : 'bg-blue-50/30 hover:bg-blue-100') : 'bg-gray-100 cursor-not-allowed opacity-60'}`} 
                                onClick={() => {
                                    if (ticket.trang_thai === "Chờ leader tiếp nhận") {
                                        setEditingRow({ 
                                            docName: ticket.name, 
                                            rowIndex: ticket.bang_10_phut.indexOf(item), 
                                            formData: { 
                                                bien_phap: item.bien_phap || '', 
                                                bo_phan_xl: item.bo_phan_xl || '', 
                                                han_dinh: item.han_dinh || '', 
                                                anh_sau_kp: item.anh_sau_kp || '' 
                                            } 
                                        });
                                    } else {
                                        alert(`Bạn không thể sửa phiếu này vì trạng thái hiện tại là: "${ticket.trang_thai}".`);
                                    }
                                }}
                            >
                              <div className="text-xs space-y-1">
                                <p><span className="text-gray-500">BP:</span> <span className="font-medium text-gray-800 ml-1">{item.bien_phap || '...'}</span></p>
                                <p><span className="text-gray-500">BP Xử lý:</span> {item.bo_phan_xl ? ( <span className="text-blue-700 font-bold ml-1">{item.bo_phan_xl}</span> ) : ( <span className="text-red-500 font-bold italic ml-1">(Chưa chọn)</span> )}</p>
                                <p><span className="text-gray-500">Hạn:</span> <span className="text-orange-600 font-bold ml-1">{item.han_dinh || '...'}</span></p>
                                {item.anh_sau_kp && <p className="text-[10px] text-green-600 font-bold">✓ Đã có ảnh KP</p>}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {selectedImg && ( 
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100] p-4" onClick={() => setSelectedImg(null)}> 
              <img src={selectedImg} className="max-h-[90vh] max-w-full rounded-xl shadow-2xl border-4 border-white/20" alt="Phóng to" /> 
          </div> 
      )}

      {/* --- MODAL ĐĂNG KÝ NGHỈ THÔNG MINH --- */}
      {showLeaveModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[101] p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="bg-purple-700 p-4 text-white font-bold flex justify-between rounded-t-2xl items-center"> 
                <span>🛌 ĐĂNG KÝ NGHỈ (TẠO PHIẾU 5S)</span> 
                <button onClick={() => { setShowLeaveModal(false); setLeaveDates([]); setLeaveEmployee(null); setEmpSearchTerm(""); }} className="text-2xl leading-none hover:text-red-200">&times;</button> 
            </div>
            
            <div className="p-5 space-y-5">
              {/* Box Autocomplete tìm kiếm nhân viên */}
              <div className="relative">
                <label className="text-[11px] font-bold text-gray-500 uppercase block mb-1">
                  Chọn Nhân viên (Bộ phận: {currentUserBoPhan})
                </label>
                <input 
                  type="text"
                  className="w-full border-2 rounded-xl p-2.5 outline-none focus:border-purple-500 font-medium text-gray-700"
                  placeholder="Nhập mã hoặc tên NV..."
                  value={empSearchTerm}
                  onChange={(e) => {
                    setEmpSearchTerm(e.target.value);
                    setLeaveEmployee(null);
                    setShowEmpDropdown(true);
                  }}
                  onFocus={() => setShowEmpDropdown(true)}
                />
                
                {/* Dropdown gợi ý */}
                {showEmpDropdown && empSearchTerm && (
                  <div className="absolute left-0 right-0 top-[100%] mt-1 bg-white border rounded-xl shadow-xl z-50 max-h-48 overflow-y-auto">
                    {filteredLeaveEmps.length > 0 ? (
                      filteredLeaveEmps.map(emp => (
                        <div 
                          key={emp.ma_nv} 
                          className="p-3 hover:bg-purple-50 cursor-pointer text-sm font-medium border-b border-gray-100 last:border-0"
                          onMouseDown={(e) => { 
                            e.preventDefault(); 
                            setLeaveEmployee(emp);
                            setEmpSearchTerm(`${emp.ma_nv} - ${emp.ten_nv}`);
                            setShowEmpDropdown(false);
                          }}
                        >
                          <span className="font-bold text-purple-700">{emp.ma_nv}</span> - {emp.ten_nv}
                        </div>
                      ))
                    ) : (
                      <div className="p-3 text-sm text-gray-400 italic text-center">Không tìm thấy kết quả</div>
                    )}
                  </div>
                )}
              </div>

              <div className="bg-purple-50 p-3 rounded-xl border border-purple-100">
                <div className="flex gap-4 mb-3 border-b border-purple-200 pb-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-purple-800">
                    <input type="radio" name="leaveMode" checked={leaveMode === 'range'} onChange={() => setLeaveMode('range')} className="accent-purple-600"/>
                    Nghỉ theo khoảng
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-purple-800">
                    <input type="radio" name="leaveMode" checked={leaveMode === 'single'} onChange={() => setLeaveMode('single')} className="accent-purple-600"/>
                    Nghỉ ngày lẻ
                  </label>
                </div>

                {leaveMode === 'range' ? (
                  <div className="flex gap-3 items-end">
                    <div className="flex-1">
                      <label className="text-[10px] font-bold text-purple-600 uppercase">Từ ngày</label>
                      <input type="date" className="w-full border rounded-lg p-2 text-sm outline-none focus:border-purple-500" value={leaveStart} onChange={e => setLeaveStart(e.target.value)} />
                    </div>
                    <div className="flex-1">
                      <label className="text-[10px] font-bold text-purple-600 uppercase">Đến ngày</label>
                      <input type="date" className="w-full border rounded-lg p-2 text-sm outline-none focus:border-purple-500" value={leaveEnd} onChange={e => setLeaveEnd(e.target.value)} />
                    </div>
                    <button onClick={handleAddDatesToList} className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-purple-700 h-[38px]">Thêm</button>
                  </div>
                ) : (
                  <div className="flex gap-3 items-end">
                    <div className="flex-1">
                      <label className="text-[10px] font-bold text-purple-600 uppercase">Chọn ngày cụ thể</label>
                      <input type="date" className="w-full border rounded-lg p-2 text-sm outline-none focus:border-purple-500" value={leaveSingle} onChange={e => setLeaveSingle(e.target.value)} />
                    </div>
                    <button onClick={handleAddDatesToList} className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-purple-700 h-[38px]">Thêm</button>
                  </div>
                )}
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-500 uppercase block mb-2">Danh sách ngày sẽ đăng ký ({leaveDates.length})</label>
                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 border rounded-xl bg-gray-50 min-h-[50px]">
                  {leaveDates.length === 0 ? (
                    <span className="text-xs text-gray-400 italic m-auto">Chưa có ngày nào được chọn</span>
                  ) : (
                    leaveDates.map(d => (
                      <span key={d} className="bg-white border border-purple-200 text-purple-700 text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1 shadow-sm">
                        {d.split('-').reverse().join('/')} 
                        <button onClick={() => handleRemoveDate(d)} className="text-red-400 hover:text-red-600 ml-1 font-black">&times;</button>
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-b-2xl flex gap-3 border-t">
              <button onClick={() => { setShowLeaveModal(false); setLeaveDates([]); setLeaveEmployee(null); setEmpSearchTerm(""); }} className="flex-1 py-2 font-bold text-gray-500 bg-white border rounded-xl hover:bg-gray-100">Đóng</button>
              <button onClick={submitLeaveRegistration} disabled={isSubmittingLeave || leaveDates.length === 0 || !leaveEmployee} className="flex-1 py-2 font-bold bg-purple-600 text-white rounded-xl shadow-md hover:bg-purple-700 disabled:bg-purple-300">
                {isSubmittingLeave ? "Đang xử lý..." : "Lưu Đăng Ký Nghỉ"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CẬP NHẬT ẢNH KP */}
      {editingRow && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[101] p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="bg-blue-700 p-4 text-white font-bold flex justify-between rounded-t-2xl"> 
                <span>CẬP NHẬT XỬ LÝ VI PHẠM</span> 
                <button onClick={() => setEditingRow(null)} className="text-2xl leading-none hover:text-red-200">&times;</button> 
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase">Biện pháp khắc phục</label>
                <textarea className="w-full border-2 rounded-xl p-3 outline-none focus:border-blue-500" rows="2" value={editingRow.formData.bien_phap} onChange={(e) => setEditingRow({...editingRow, formData: {...editingRow.formData, bien_phap: e.target.value}})} />
              </div>
              <div className="grid grid-cols-2 gap-4 relative">
                <div className="relative">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Bộ phận xử lý</label>
                  <input type="text" className="w-full border-2 rounded-xl p-2 outline-none focus:border-blue-500 font-bold text-blue-700 cursor-pointer" placeholder="Chọn BP..." value={editingRow.formData.bo_phan_xl} onChange={(e) => handleBoPhanInput(e.target.value)} onClick={() => handleBoPhanInput(editingRow.formData.bo_phan_xl || '')} onBlur={() => setTimeout(() => setFilteredBoPhan([]), 200)} />
                  {filteredBoPhan.length > 0 && (
                    <div className="absolute left-0 right-0 top-[105%] bg-white border rounded-xl shadow-xl z-50 max-h-48 overflow-y-auto">
                      {filteredBoPhan.map((bp, i) => ( 
                          <div key={i} className="p-3 hover:bg-blue-50 cursor-pointer text-sm font-medium border-b border-gray-100 last:border-0 text-gray-700" onMouseDown={(e) => { e.preventDefault(); setEditingRow({...editingRow, formData: {...editingRow.formData, bo_phan_xl: bp.name}}); setFilteredBoPhan([]); }}> 
                              {bp.name} 
                          </div> 
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Hạn định</label>
                  <input type="date" className="w-full border-2 rounded-xl p-2 outline-none focus:border-blue-500 font-bold text-gray-700" value={editingRow.formData.han_dinh} onChange={(e) => setEditingRow({...editingRow, formData: {...editingRow.formData, han_dinh: e.target.value}})} />
                </div>
              </div>

              <div className="border-t pt-4">
                <label className="text-[10px] font-bold text-gray-400 uppercase block mb-2">Ảnh khắc phục (Cần đủ 4 mục để đổi trạng thái)</label>
                <div className="flex items-center gap-3">
                  {editingRow.formData.anh_sau_kp ? (
                    <img src={getImageUrl(editingRow.formData.anh_sau_kp)} className="w-12 h-12 object-cover rounded border" alt="Preview" />
                  ) : (
                    <div className="w-12 h-12 bg-gray-100 rounded border border-dashed flex items-center justify-center text-[10px] text-gray-400">Trống</div>
                  )}
                  <input 
                    type="file" accept="image/*"
                    className="text-[10px] flex-1 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-bold file:bg-blue-50 file:text-blue-700"
                    onChange={(e) => handleUploadImageKP(e.target.files[0])}
                  />
                  {isUploadingKP && <span className="text-[10px] text-orange-500 animate-pulse font-bold">Đang tải...</span>}
                </div>
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-b-2xl flex gap-3 border-t">
              <button onClick={() => setEditingRow(null)} className="flex-1 py-2 font-bold text-gray-500 bg-white border rounded-xl hover:bg-gray-100">Hủy</button>
              <button onClick={handleSaveUpdate} disabled={loading} className="flex-1 py-2 font-bold bg-blue-600 text-white rounded-xl shadow-md hover:bg-blue-700 disabled:bg-blue-400">
                {loading ? "Đang lưu..." : "Lưu Cập Nhật"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfigModal && ( 
          <ModelQuanLy10PhutDauNgay onClose={() => setShowConfigModal(false)} allStaff={allStaff} currentUserBoPhan={currentUserBoPhan} masterHangMuc={masterHangMuc} /> 
      )}
    </div>
  );
};

export default QuanLy5S10Phut;