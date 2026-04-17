import React, { useState, useEffect } from 'react';
import ModelQuanLy10PhutDauNgay from './ModelQuanLy10PhutDauNgay'; // 🟢 Import file vừa tạo

// --- CẤU HÌNH ---
const BASE_URL = "https://apps.htmp.vn:444"; 
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
const DOCTYPE_NAME = "CS 5s 10 phut dau ngay";
const API_DSNV = "https://ungdung.htmp.vn/api/dsnvall";
const API_HISTORY = "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_employee_5s_history"; // API cho Heatmap

const QuanLy5S10Phut = () => {
  // ==========================================
  // 0. LẤY THÔNG TIN TỪ LOCAL STORAGE (MỚI)
  // ==========================================
  const [currentUserMaNv, setCurrentUserMaNv] = useState("");
  const [currentUserBoPhan, setCurrentUserBoPhan] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem('employee');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        
        // Lấy mã nhân viên
        const maNv = parsed.ma_nv || parsed.manv || ""; 
        setCurrentUserMaNv(maNv);

        // Lấy bộ phận (ưu tiên bo_phan, sau đó đến phong_ban)
        const currentDept = parsed.bo_phan || parsed.phong_ban || "";
        setCurrentUserBoPhan(currentDept);
      } catch (e) {
        console.error("Lỗi parse JSON từ localStorage:", e);
      }
    }
  }, []);

  const getDefaultRange = () => {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 là Chủ nhật, 1 là Thứ 2, ...
    
    // Tính số ngày cần lùi về Thứ 2 của TUẦN NÀY
    // Nếu hôm nay là Chủ nhật (0) thì lùi 6 ngày. Các ngày khác thì lùi (dayOfWeek - 1) ngày.
    const diffToCurrentMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    
    const currentMonday = new Date(now);
    currentMonday.setDate(now.getDate() - diffToCurrentMonday); // Đưa về Thứ 2 của tuần này
    
    const currentSunday = new Date(currentMonday);
    currentSunday.setDate(currentMonday.getDate() + 6); // Tiến lên 6 ngày để ra Chủ Nhật
    
    return {
      start: currentMonday.toISOString().split('T')[0],
      end: currentSunday.toISOString().split('T')[0]
    };
  };

  const defaultRange = getDefaultRange();
  const [startDate, setStartDate] = useState(defaultRange.start);
  const [endDate, setEndDate] = useState(defaultRange.end);
  const [isExpanded, setIsExpanded] = useState(false);
  const [summaryData, setSummaryData] = useState({});
  const [weekDays, setWeekDays] = useState([]);
  const [loadingSummary, setLoadingSummary] = useState(false);

  // ==========================================
  // 2. STATE GỐC
  // ==========================================
  const currentDate = new Date();
  const [month, setMonth] = useState(currentDate.getMonth() + 1);
  const [year, setYear] = useState(currentDate.getFullYear());
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [allStaff, setAllStaff] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [masterHangMuc, setMasterHangMuc] = useState([]);

  const [selectedImg, setSelectedImg] = useState(null);
  const [editingRow, setEditingRow] = useState(null);
  const [showConfigModal, setShowConfigModal] = useState(false);

  // ==========================================
  // 3. LOGIC LẤY DỮ LIỆU HEATMAP
  // ==========================================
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
    if (!currentUserBoPhan) return; // Chỉ chạy khi đã có bộ phận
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
    } catch (e) { console.error("Lỗi fetch Heatmap:", e); }
    finally { setLoadingSummary(false); }
  };

  useEffect(() => {
    fetchSummary();
  }, [startDate, endDate, currentUserBoPhan]); // Tự động chạy lại khi currentUserBoPhan thay đổi

  // ==========================================
  // 4. LOGIC GỐC
  // ==========================================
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
      } catch (e) {
        console.error("Lỗi lấy dữ liệu ban đầu:", e);
      }
    };
    fetchInitialData();
  }, []);

  const fetchData = async () => {
    if (!currentUserBoPhan) return; // Chỉ fetch khi đã xác định được người dùng
    setLoading(true);
    setError(null);
    try {
      const startOfMonth = `${year}-${String(month).padStart(2, '0')}-01`;
      const endOfMonth = `${year}-${String(month).padStart(2, '0')}-${new Date(year, month, 0).getDate()}`;

      const filters = JSON.stringify([
        ["date_kt", ">=", startOfMonth],
        ["date_kt", "<=", endOfMonth],
        ["so_vd", ">", 0]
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

  useEffect(() => { fetchData(); }, [month, year, currentUserBoPhan]);

  const handleLeaderInput = (val) => {
    setEditingRow({ ...editingRow, formData: { ...editingRow.formData, ma_ld: val.toUpperCase() } });
    if (val.length > 1) {
      const suggestions = allStaff
        .filter(s => s.manv && s.manv.toUpperCase().includes(val.toUpperCase()))
        .slice(0, 10);
      setFilteredStaff(suggestions);
    } else {
      setFilteredStaff([]);
    }
  };

  const handleSaveUpdate = async () => {
    if (!editingRow) return;
    setLoading(true);
    try {
      const originalDoc = data.find(d => d.name === editingRow.docName);
      const updatedTable = originalDoc.bang_10_phut.map((item, idx) => {
        if (idx === editingRow.rowIndex) return { ...item, ...editingRow.formData };
        return item;
      });

      const payload = { 
        bang_10_phut: updatedTable,
        trang_thai: "Leader đã tiếp nhận" 
      };

      const response = await fetch(`${BASE_URL}/api/resource/${encodeURIComponent(DOCTYPE_NAME)}/${editingRow.docName}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert("Cập nhật thành công!");
        setEditingRow(null);
        fetchData();
      } else {
        alert("Lỗi từ server!");
      }
    } catch (err) { 
      alert("Lỗi kết nối khi lưu!"); 
    }
    finally { setLoading(false); }
  };

  const getImageUrl = (anh) => {
    if (!anh) return "";
    if (anh.startsWith("http")) return anh;
    const cleanPath = anh.startsWith('/') ? anh : `/${anh}`;
    return `https://apps.htmp.vn:445${cleanPath}`; 
  };

  const displayDataMain = currentUserBoPhan 
    ? data.filter(ticket => ticket.bo_phan === currentUserBoPhan)
    : data;

  // Render bảng Heatmap cho từng nhân viên
  const renderEmployeeMatrix = (maNv, info) => {
    const allHangMuc = new Set();
    info.lich_su_check.forEach(check => {
      check.chi_tiet.forEach(item => {
        if (item.hang_muc) allHangMuc.add(item.hang_muc);
      });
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
                    const status = itemDetail?.tinh_trang;

                    return (
                      <td key={d.dateStr} className="text-center">
                        <div className={`w-2.5 h-2.5 rounded-full mx-auto shadow-sm ${
                          status === 'OK' ? 'bg-green-500' : 
                          status === 'NG' ? 'bg-red-500' : 
                          'bg-gray-200'
                        }`} title={`${d.dateStr}: ${status || 'Chưa check'}`}></div>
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

  // Màn hình loading tạm thời khi chưa parse xong thông tin User từ Local Storage
  if (!currentUserBoPhan) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-blue-600 font-bold animate-pulse text-lg">
          Đang tải thông tin người dùng...
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-7xl mx-auto font-sans text-gray-800 bg-gray-50 min-h-screen relative">
      
      {!isExpanded ? (
        /* =========================================================
           GIAO DIỆN 1: TỔNG QUAN MA TRẬN 5S
           ========================================================= */
        <div className="animate-in fade-in duration-500">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 bg-white p-6 rounded-2xl shadow-sm border">
            <div>
              <h1 className="text-2xl font-black text-blue-900 uppercase tracking-tight m-0">Bảng Theo Dõi - BP {currentUserBoPhan}</h1>
              <div className="flex items-center gap-3 mt-4">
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

            <button 
              onClick={() => { setIsExpanded(true); fetchData(); }}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold shadow-md hover:bg-blue-700 active:scale-95 transition-all"
            >
              Xem chi tiết lỗi NG
            </button>
          </div>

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
        /* =========================================================
           GIAO DIỆN 2: GIAO DIỆN CHI TIẾT GỐC
           ========================================================= */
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
            <button 
              onClick={() => setShowConfigModal(true)}
              className="absolute right-0 bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-bold hover:bg-blue-200 transition-colors shadow-sm text-sm border border-blue-200"
            >
              ⚙️ Quản lý hạng mục
            </button>
          </div>

          <div className="bg-white p-4 rounded-xl shadow-sm mb-6 flex gap-4 justify-center border">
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
            ) : displayDataMain.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                <p className="text-gray-400 text-lg">Không có lỗi NG nào được ghi nhận cho bộ phận <strong className="text-blue-600">{currentUserBoPhan}</strong> trong tháng này.</p>
              </div>
            ) : (
              displayDataMain.map((ticket) => (
                <div key={ticket.name} className="bg-white rounded-xl shadow border overflow-hidden">
                  <div className="bg-blue-900 text-white p-3 flex justify-between items-center">
                    <span className="font-bold">{ticket.ten_nv} ({ticket.ma_nv}) - {ticket.bo_phan}</span>
                    <span className="bg-blue-700 px-3 py-1 rounded text-sm font-mono">{ticket.date_kt}</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr className="text-[10px] text-gray-500 uppercase border-b">
                          <th className="p-3 text-center w-12">#</th>
                          <th className="p-3 text-left">Hạng mục vi phạm</th>
                          <th className="p-3 text-left w-1/3">Vấn đề</th>
                          <th className="p-3 text-center w-28">Ảnh chứng minh</th>
                          <th className="p-3 text-left bg-blue-50/50 w-64">Phản hồi khắc phục (Click sửa)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {ticket.bang_10_phut?.filter(item => item.tinh_trang === 'NG').map((item, idx) => (
                          <tr 
                            key={idx} 
                            className={`group transition-colors ${
                              !item.ma_ld 
                                ? 'bg-red-50 hover:bg-red-100' 
                                : 'bg-white hover:bg-blue-50/30'
                            }`}
                          >
                            <td className={`p-3 text-center font-bold ${!item.ma_ld ? 'text-red-400' : 'text-gray-400'}`}>
                              {idx + 1}
                            </td>
                            <td className="p-3 font-bold text-gray-800">{item.hang_muc}</td>
                            <td className="p-3 text-red-600 italic">⚠️ {item.van_de}</td>
                            <td className="p-3 text-center">
                              {item.anh ? (
                                <img 
                                  src={getImageUrl(item.anh)} 
                                  className="w-16 h-16 object-cover rounded shadow-sm border cursor-zoom-in inline-block bg-white hover:scale-105 transition-transform"
                                  onClick={() => setSelectedImg(getImageUrl(item.anh))}
                                  alt="Ảnh lỗi"
                                  onError={(e) => { e.target.src = 'https://via.placeholder.com/80?text=Lỗi+Ảnh'; }}
                                />
                              ) : (
                                <span className="text-[10px] text-gray-400">Không có ảnh</span>
                              )}
                            </td>
                            <td 
                              className={`p-3 cursor-pointer transition-colors border-l ${!item.ma_ld ? 'bg-red-100/50 hover:bg-red-200' : 'bg-blue-50/30 hover:bg-blue-100'}`}
                              onClick={() => setEditingRow({
                                docName: ticket.name,
                                rowIndex: ticket.bang_10_phut.indexOf(item),
                                formData: { bien_phap: item.bien_phap || '', ma_ld: item.ma_ld || '', han_dinh: item.han_dinh || '' }
                              })}
                            >
                              <div className="text-xs space-y-1">
                                <p>
                                  <span className="text-gray-500">BP:</span> 
                                  <span className="font-medium text-gray-800 ml-1">{item.bien_phap || '...'}</span>
                                </p>
                                <p>
                                  <span className="text-gray-500">Leader:</span> 
                                  {item.ma_ld ? (
                                    <span className="text-blue-700 font-bold ml-1">{item.ma_ld}</span>
                                  ) : (
                                    <span className="text-red-500 font-bold italic ml-1">(Chưa xác nhận)</span>
                                  )}
                                </p>
                                <p>
                                  <span className="text-gray-500">Hạn:</span> 
                                  <span className="text-orange-600 font-bold ml-1">{item.han_dinh || '...'}</span>
                                </p>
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

      {/* --- CÁC MODAL --- */}
      {selectedImg && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100] p-4" onClick={() => setSelectedImg(null)}>
          <img src={selectedImg} className="max-h-[90vh] max-w-full rounded-xl shadow-2xl border-4 border-white/20" alt="Phóng to" />
        </div>
      )}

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
                <textarea 
                  className="w-full border-2 rounded-xl p-3 outline-none focus:border-blue-500" rows="3"
                  value={editingRow.formData.bien_phap}
                  onChange={(e) => setEditingRow({...editingRow, formData: {...editingRow.formData, bien_phap: e.target.value}})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4 relative">
                <div className="relative">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Mã Leader xác nhận</label>
                  <input 
                    type="text" className="w-full border-2 rounded-xl p-2 outline-none focus:border-blue-500 font-bold text-blue-700"
                    placeholder="VD: HP..."
                    value={editingRow.formData.ma_ld}
                    onChange={(e) => handleLeaderInput(e.target.value)}
                  />
                  {filteredStaff.length > 0 && (
                    <div className="absolute left-0 right-0 top-[105%] bg-white border rounded-xl shadow-xl z-50 max-h-40 overflow-y-auto">
                      {filteredStaff.map((staff, i) => (
                        <div 
                          key={i} className="p-2 hover:bg-blue-50 cursor-pointer text-sm border-b last:border-0"
                          onClick={() => {
                            setEditingRow({...editingRow, formData: {...editingRow.formData, ma_ld: staff.manv}});
                            setFilteredStaff([]);
                          }}
                        >
                          <strong className="text-blue-800">{staff.manv}</strong> - <span className="text-gray-500 text-xs">{staff.tennv}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Hạn định khắc phục</label>
                  <input 
                    type="date" className="w-full border-2 rounded-xl p-2 outline-none focus:border-blue-500 font-bold text-gray-700"
                    value={editingRow.formData.han_dinh}
                    onChange={(e) => setEditingRow({...editingRow, formData: {...editingRow.formData, han_dinh: e.target.value}})}
                  />
                </div>
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-b-2xl flex gap-3 border-t">
              <button onClick={() => setEditingRow(null)} className="flex-1 py-2 font-bold text-gray-500 bg-white border rounded-xl hover:bg-gray-100">Hủy</button>
              <button onClick={handleSaveUpdate} className="flex-1 py-2 font-bold bg-blue-600 text-white rounded-xl shadow-md hover:bg-blue-700">Lưu Cập Nhật</button>
            </div>
          </div>
        </div>
      )}

      {showConfigModal && (
        <ModelQuanLy10PhutDauNgay 
          onClose={() => setShowConfigModal(false)}
          allStaff={allStaff}
          currentUserBoPhan={currentUserBoPhan}
          masterHangMuc={masterHangMuc}
        />
      )}

    </div>
  );
};

export default QuanLy5S10Phut;