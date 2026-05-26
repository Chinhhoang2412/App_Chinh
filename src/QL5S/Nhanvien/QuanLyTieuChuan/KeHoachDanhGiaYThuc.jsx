import React, { useState, useEffect } from 'react';

// --- COMPONENT HIỂN THỊ ẢNH ---
const SecureImage = ({ path, apiToken, label, heightClass = "h-40" }) => {
  const [imgSrc, setImgSrc] = useState(null);
  
  useEffect(() => {
    if (!path) {
      setImgSrc(null);
      return;
    }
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

  return (
    <div className="space-y-1 w-full">
      {label && <p className="text-[10px] font-bold text-slate-500 uppercase px-1">{label}</p>}
      {path ? (
        imgSrc ? <img src={imgSrc} className={`w-full object-cover rounded-lg border border-slate-200 shadow-sm ${heightClass}`} alt={label || "Ảnh"} /> 
        : <div className={`animate-pulse bg-slate-100 rounded-lg w-full ${heightClass}`}></div>
      ) : (
        <div className={`flex flex-col items-center justify-center bg-slate-50 rounded-lg border border-dashed border-slate-300 w-full ${heightClass}`}>
          <i className="fa-regular fa-image text-slate-300 text-2xl mb-2"></i>
          <span className="text-[10px] text-slate-400 italic">Chưa có ảnh</span>
        </div>
      )}
    </div>
  );
};

const KeHoachDanhGiaYThuc = ({ employeeCode, onBack }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [data, setData] = useState([]);
  const [masterDoc, setMasterDoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // State quản lý Modal
  const [selectedRowIdx, setSelectedRowIdx] = useState(null);

  // --- CẤU HÌNH API Ý THỨC ---
  const API_URL = "https://apps.htmp.vn:444/api/resource/CS Ke hoach danh gia y thuc";
  const UPLOAD_URL = "https://apps.htmp.vn:445/api/upload-temp-kaizen";
  const COMMIT_URL = "https://apps.htmp.vn:445/api/commit-kaizen-image";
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
        
        // 1. LỌC DỮ LIỆU: Của nhân viên đăng nhập VÀ 3 trạng thái
        const allowedStatuses = ["Chờ nhân viên xử lý", "Chờ leader đánh giá", "Đã hoàn thiện"];
        const myLines = (detailJson.data.bang_kh || []).filter(line => 
          String(line.ma_nv1).trim() === String(employeeCode).trim() && 
          allowedStatuses.includes(line.trang_thai)
        );
        
        // 2. SẮP XẾP: Theo ngày giảm dần
        const sortedData = myLines.sort((a, b) => {
          const dateA = new Date(a.ngay || 0);
          const dateB = new Date(b.ngay || 0);
          return dateB - dateA;
        });

        setData(sortedData);
      } else { 
        setData([]); 
        setMasterDoc(null); 
      }
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [selectedMonth]);

  const handleUpdateField = (idx, field, value) => {
    const newData = [...data];
    newData[idx][field] = value;
    setData(newData);
  };

  const handleUploadImage = async (idx, file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    try {
      const upRes = await fetch(UPLOAD_URL, { method: "POST", body: formData });
      const temp = await upRes.json();
      
      const cmRes = await fetch(COMMIT_URL, { 
        method: "POST", headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileName: temp.fileName }) 
      });
      const cm = await cmRes.json();
      
      handleUpdateField(idx, 'anh_kp', cm.imagePath);
    } catch (e) { alert("Lỗi tải ảnh lên hệ thống!"); }
  };

  const saveSingleEvaluation = async () => {
    if (selectedRowIdx === null) return;
    const currentItem = data[selectedRowIdx];
    
    // Validate trước khi lưu
    if (currentItem.trang_thai === "Chờ nhân viên xử lý") {
      if (!currentItem.thuc_te || !currentItem.anh_kp) {
        alert("Vui lòng nhập đầy đủ 'Ngày thực tế' và 'Chụp ảnh khắc phục'!");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      let updatedBangKh = [...masterDoc.bang_kh].map(line => {
        if (line.name === currentItem.name) {
          // Chuyển trạng thái sang Chờ leader đánh giá
          const newStatus = currentItem.trang_thai === "Chờ nhân viên xử lý" ? "Chờ leader đánh giá" : currentItem.trang_thai;
          return { ...currentItem, trang_thai: newStatus };
        }
        return line;
      });

      const res = await fetch(`${API_URL}/${masterDoc.name}`, {
        method: 'PUT',
        headers: { 'Authorization': `token ${API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ bang_kh: updatedBangKh })
      });

      if (res.ok) { 
        alert("Đã gửi kết quả khắc phục thành công! Đang chờ Leader đánh giá."); 
        fetchData(); 
        setSelectedRowIdx(null); // Đóng modal
      } else { alert("Lỗi khi lưu dữ liệu."); }
    } catch (e) { alert("Lỗi kết nối."); } finally { setIsSubmitting(false); }
  };

  // --- HÀM TÍNH TOÁN MÀU SẮC THEO TRẠNG THÁI ---
  const getRowStyle = (status) => {
    if (status === "Chờ nhân viên xử lý") return "bg-red-100 hover:bg-red-200 border-red-200";
    if (status === "Chờ leader đánh giá") return "bg-orange-100 hover:bg-orange-200 border-orange-200";
    if (status === "Đã hoàn thiện") return "bg-green-100 hover:bg-green-200 border-green-200";
    return "bg-white hover:bg-slate-50 border-slate-200";
  };

  const getBadgeStyle = (status) => {
    if (status === "Chờ nhân viên xử lý") return "bg-red-100 text-red-800 border-red-300 animate-pulse";
    if (status === "Chờ leader đánh giá") return "bg-orange-100 text-orange-800 border-orange-300";
    if (status === "Đã hoàn thiện") return "bg-green-100 text-green-800 border-green-300";
    return "bg-slate-100 text-slate-600 border-slate-300";
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Header */}
      <div className="bg-blue-700 text-white p-4 shadow-md shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="w-8 h-8 flex items-center justify-center bg-blue-800 rounded hover:bg-blue-900 transition-colors">
            <i className="fa-solid fa-chevron-left text-sm"></i>
          </button>
          <h1 className="text-base font-bold uppercase tracking-wide">Khắc phục Ý thức</h1>
        </div>
        <div className="text-[11px] font-bold bg-blue-600 px-3 py-1 rounded border border-blue-500 uppercase">
          {getBoPhan()}
        </div>
      </div>

      {/* Bộ lọc */}
      <div className="p-3 bg-white shadow-sm border-b border-slate-200 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2 text-slate-600 font-bold text-xs uppercase">
          <i className="fa-solid fa-calendar-days text-blue-600"></i>
          Tháng báo cáo
        </div>
        <select 
          className="bg-slate-50 border border-slate-300 text-blue-700 font-bold text-xs rounded px-3 py-1.5 outline-none hover:border-blue-400 cursor-pointer" 
          value={selectedMonth} 
          onChange={(e)=>setSelectedMonth(e.target.value)}
        >
          {[...Array(12)].map((_, i) => <option key={i+1} value={i+1}>Tháng {i+1}</option>)}
        </select>
      </div>

      {/* Main Content: Bảng Dữ Liệu */}
      <div className="flex-1 p-2 overflow-auto">
        {loading ? ( 
          <div className="flex flex-col items-center justify-center h-40 text-blue-600">
            <i className="fa-solid fa-circle-notch fa-spin text-3xl mb-2"></i>
            <span className="text-xs font-bold uppercase">Đang tải dữ liệu...</span>
          </div> 
        ) : data.length > 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap min-w-[800px]">
              <thead className="bg-slate-100 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="p-3 text-[11px] uppercase font-bold text-center w-12 border-r border-slate-200">STT</th>
                  <th className="p-3 text-[11px] uppercase font-bold w-24 border-r border-slate-200">Ngày</th>
                  <th className="p-3 text-[11px] uppercase font-bold w-48 border-r border-slate-200">Vị trí</th>
                  <th className="p-3 text-[11px] uppercase font-bold min-w-[200px] border-r border-slate-200">Vấn đề</th>
                  <th className="p-3 text-[11px] uppercase font-bold text-center w-16 border-r border-slate-200">Số VĐ</th>
                  <th className="p-3 text-[11px] uppercase font-bold w-24 border-r border-slate-200">Hạn định</th>
                  <th className="p-3 text-[11px] uppercase font-bold w-40">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((item, idx) => (
                  <tr 
                    key={idx} 
                    onClick={() => setSelectedRowIdx(idx)}
                    className={`hover:bg-blue-50 cursor-pointer transition-colors group border-b ${getRowStyle(item.trang_thai)}`}
                  >
                    <td className="p-3 text-xs font-bold text-slate-500 text-center border-r border-slate-100">{idx + 1}</td>
                    <td className="p-3 text-xs font-bold text-slate-700 border-r border-slate-100">{item.ngay}</td>
                    <td className="p-3 text-xs font-bold text-blue-600 border-r border-slate-100 truncate max-w-[150px]">{item.vi_tri}</td>
                    <td className="p-3 text-xs text-slate-700 border-r border-slate-100 truncate max-w-[250px]">{item.van_de || '---'}</td>
                    <td className="p-3 text-xs font-bold text-slate-500 text-center border-r border-slate-100">1</td>
                    <td className="p-3 text-xs text-orange-600 font-bold border-r border-slate-100">{item.han_dinh || '---'}</td>
                    <td className="p-3">
                      <span className={`inline-block text-[10px] font-bold px-2 py-1 rounded border shadow-sm ${getBadgeStyle(item.trang_thai)}`}>
                        {item.trang_thai || 'N/A'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <i className="fa-solid fa-folder-open text-4xl mb-3 opacity-50"></i>
            <p className="text-xs font-bold uppercase">Không có dữ liệu tháng {selectedMonth}</p>
          </div>
        )}
      </div>

      {/* --- MODAL XỬ LÝ LỖI --- */}
      {selectedRowIdx !== null && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden animate-fade-in">
            
            <div className="bg-blue-600 px-4 py-3 flex justify-between items-center text-white shrink-0">
              <h2 className="font-bold text-sm uppercase tracking-wide flex items-center gap-2">
                <i className="fa-solid fa-pen-to-square"></i> Chi tiết vấn đề
              </h2>
              <button 
                onClick={() => setSelectedRowIdx(null)} 
                className="w-8 h-8 flex items-center justify-center bg-blue-700 hover:bg-blue-800 rounded text-white"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-4">
              
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Vị trí vi phạm</p>
                  <p className="text-sm font-bold text-blue-600">{data[selectedRowIdx].vi_tri}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Hạn định</p>
                  <p className="text-sm font-bold text-orange-600">{data[selectedRowIdx].han_dinh || 'Chưa thiết lập'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Nội dung vấn đề (NG)</p>
                  <p className="text-sm text-slate-800 font-medium">{data[selectedRowIdx].van_de || 'Không có ghi chú'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <SecureImage path={data[selectedRowIdx].anh} apiToken={API_TOKEN} label="Ảnh vi phạm" heightClass="h-48" />
                <SecureImage path={data[selectedRowIdx].anh_kp} apiToken={API_TOKEN} label="Ảnh khắc phục" heightClass="h-48" />
              </div>

              <div className={`p-4 rounded-lg border ${data[selectedRowIdx].trang_thai === "Chờ nhân viên xử lý" ? "bg-blue-50 border-blue-200" : "bg-slate-50 border-slate-200 grayscale"}`}>
                <h3 className="text-xs font-bold text-blue-700 uppercase mb-3 border-b border-blue-200 pb-2">Thông tin khắc phục</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Ngày thực tế <span className="text-red-500">*</span></label>
                    <input 
                      type="date" 
                      disabled={data[selectedRowIdx].trang_thai !== "Chờ nhân viên xử lý"} 
                      value={data[selectedRowIdx].thuc_te || ""} 
                      onChange={(e) => handleUpdateField(selectedRowIdx, 'thuc_te', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded p-2.5 text-sm font-bold text-blue-700 outline-none focus:border-blue-500 disabled:bg-slate-100" 
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Tải ảnh lên <span className="text-red-500">*</span></label>
                    <input 
                      type="file" 
                      accept="image/*" 
                      capture="environment" 
                      disabled={data[selectedRowIdx].trang_thai !== "Chờ nhân viên xử lý"}
                      onChange={(e) => handleUploadImage(selectedRowIdx, e.target.files[0])}
                      className="w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded file:border-0 file:bg-blue-600 file:text-white file:font-bold hover:file:bg-blue-700 cursor-pointer disabled:opacity-50" 
                    />
                  </div>
                </div>
              </div>

            </div>

            <div className="p-3 border-t border-slate-200 bg-slate-50 flex justify-end gap-3 shrink-0">
              <button 
                onClick={() => setSelectedRowIdx(null)} 
                className="px-5 py-2 bg-white border border-slate-300 text-slate-600 rounded font-bold text-xs hover:bg-slate-100 transition-colors"
              >
                ĐÓNG
              </button>
              
              {data[selectedRowIdx].trang_thai === "Chờ nhân viên xử lý" && (
                <button 
                  onClick={saveSingleEvaluation} 
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-blue-600 text-white rounded font-bold text-xs hover:bg-blue-700 disabled:bg-slate-400 transition-colors flex items-center gap-2 shadow-sm"
                >
                  {isSubmitting ? (
                    <><i className="fa-solid fa-spinner fa-spin"></i> ĐANG LƯU...</>
                  ) : (
                    <><i className="fa-solid fa-paper-plane"></i> LƯU KẾT QUẢ</>
                  )}
                </button>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default KeHoachDanhGiaYThuc;