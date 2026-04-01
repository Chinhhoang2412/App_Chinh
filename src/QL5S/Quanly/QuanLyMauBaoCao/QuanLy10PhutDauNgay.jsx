import React, { useState, useEffect } from 'react';
import ModelQuanLy10PhutDauNgay from './ModelQuanLy10PhutDauNgay'; // 🟢 Import file vừa tạo

// --- CẤU HÌNH ---
const BASE_URL = "https://apps.htmp.vn:444"; 
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
const DOCTYPE_NAME = "CS 5s 10 phut dau ngay";
const API_DSNV = "https://ungdung.htmp.vn/api/dsnvall";

const QuanLy5S10Phut = () => {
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

  // State điều khiển mở Modal cấu hình
  const [showConfigModal, setShowConfigModal] = useState(false);

// 1. Lấy mã nhân viên (theo đúng yêu cầu của bạn)
  const [employeeCode, setEmployeeCode] = useState(() => {
    const data = localStorage.getItem('employee');
    if (data) {
      try {
        return JSON.parse(data).ma_nv || "";
      } catch (e) { return ""; }
    }
    return "";
  });

  // 2. Gán lại tên biến để code bên dưới dùng được luôn mà không cần sửa
  const currentUserMaNv = employeeCode;

  // 3. Xử lý lấy bộ phận (bo_phan) đồng bộ với cục 'employee'
  const currentUserBoPhan = (() => {
    const data = localStorage.getItem('employee');
    let bp = "";
    if (data) {
      try { 
        // Lấy bo_phan hoặc bophan tùy vào cách bạn đặt tên key trong JSON
        bp = JSON.parse(data).bo_phan || JSON.parse(data).bophan || ""; 
      } catch(e) {}
    }
    // Nếu trong JSON không có bộ phận, thì tự động dò trong mảng allStaff từ API
    return bp || allStaff.find(s => s.manv === currentUserMaNv)?.bophan || "";
  })();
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
    setLoading(true);
    setError(null);
    try {
      const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
      const endDate = `${year}-${String(month).padStart(2, '0')}-${new Date(year, month, 0).getDate()}`;

      const filters = JSON.stringify([
        ["date_kt", ">=", startDate],
        ["date_kt", "<=", endDate],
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

  useEffect(() => { fetchData(); }, [month, year]);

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

  return (
    <div className="p-4 max-w-7xl mx-auto font-sans text-gray-800 bg-gray-50 min-h-screen relative">
      
      {/* HEADER */}
      <div className="relative flex items-center justify-center mb-6 mt-2">
        <div className="absolute left-0 bg-white border px-3 py-1 rounded-lg text-sm text-gray-500 font-bold shadow-sm">
          BP: <span className="text-blue-700">{currentUserBoPhan || '...'}</span>
        </div>
        <h1 className="text-2xl font-black text-blue-900 uppercase tracking-tight m-0">Kiểm soát lỗi 5S - HTMP</h1>
        <button 
          onClick={() => setShowConfigModal(true)}
          className="absolute right-0 bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-bold hover:bg-blue-200 transition-colors shadow-sm text-sm border border-blue-200"
        >
          ⚙️ Quản lý hạng mục
        </button>
      </div>

      {/* --- FILTER --- */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6 flex gap-4 justify-center border">
        <select value={month} onChange={(e) => setMonth(parseInt(e.target.value))} className="border rounded-lg p-2 font-bold text-gray-700">
          {Array.from({ length: 12 }, (_, i) => <option key={i+1} value={i+1}>Tháng {i+1}</option>)}
        </select>
        <select value={year} onChange={(e) => setYear(parseInt(e.target.value))} className="border rounded-lg p-2 font-bold text-gray-700">
          {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <button onClick={fetchData} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 shadow-md transition-all active:scale-95">Lọc NG</button>
      </div>

      {/* --- DATA TABLE --- */}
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
                            ? 'bg-red-200 hover:bg-red-300' 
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

      {/* --- MODAL XEM ẢNH LỚN --- */}
      {selectedImg && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100] p-4" onClick={() => setSelectedImg(null)}>
          <img src={selectedImg} className="max-h-[90vh] max-w-full rounded-xl shadow-2xl border-4 border-white/20" alt="Phóng to" />
        </div>
      )}

      {/* --- MODAL FORM CẬP NHẬT 5S NG --- */}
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

      {/* --- GỌI MODAL CẤU HÌNH --- */}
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