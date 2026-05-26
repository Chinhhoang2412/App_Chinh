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

const HangMucTrenCao = ({ employeeCode, onBack }) => {
  const currentMonth = new Date().getMonth() + 1;
  const initialKy = currentMonth <= 6 ? 1 : 2;

  const [selectedKy, setSelectedKy] = useState(initialKy);
  const [data, setData] = useState([]);
  const [masterDoc, setMasterDoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // State quản lý Modal
  const [selectedRowIdx, setSelectedRowIdx] = useState(null);

  const API_URL = "https://apps.htmp.vn:444";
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
        ["thang", "=", parseInt(selectedKy)], 
        ["bo_phan", "=", getBoPhan()]
      ]);
      const res = await fetch(`${API_URL}/api/resource/CS 5S Hang muc tren cao?filters=${filters}&limit_page_length=none`, {
        headers: { 'Authorization': `token ${API_TOKEN}` }
      });
      const json = await res.json();

      if (json.data && json.data.length > 0) {
        const detail = await fetch(`${API_URL}/api/resource/CS 5S Hang muc tren cao/${json.data[0].name}`, {
          headers: { 'Authorization': `token ${API_TOKEN}` }
        });
        const detailJson = await detail.json();
        setMasterDoc(detailJson.data);
        
        // 1. LỌC DỮ LIỆU: Chỉ lấy nhân viên VÀ 3 trạng thái chỉ định
        const allowedStatuses = ["Chờ nhân viên xử lý", "Chờ leader đánh giá", "Đã hoàn thiện"];
        const myLines = (detailJson.data.bang_kh || []).filter(line => 
          String(line.ma_nv1).trim() === String(employeeCode).trim() && 
          allowedStatuses.includes(line.trang_thai)
        );
        
        // 2. SẮP XẾP DỮ LIỆU: Tuần giảm dần (Mới nhất lên trên)
        const sortedData = myLines.sort((a, b) => {
          return (b.ngay || 0) - (a.ngay || 0); 
        });

        setData(sortedData);
      } else { 
        setData([]); 
        setMasterDoc(null); 
      }
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [selectedKy]);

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
          const newStatus = currentItem.trang_thai === "Chờ nhân viên xử lý" ? "Chờ leader đánh giá" : currentItem.trang_thai;
          return { ...currentItem, trang_thai: newStatus };
        }
        return line;
      });

      const res = await fetch(`${API_URL}/api/resource/CS 5S Hang muc tren cao/${masterDoc.name}`, {
        method: 'PUT',
        headers: { 'Authorization': `token ${API_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ bang_kh: updatedBangKh })
      });

      if (res.ok) { 
        alert("Đã gửi kết quả khắc phục thành công! Đang chờ Leader đánh giá."); 
        fetchData(); 
        setSelectedRowIdx(null); 
      } else { alert("Lỗi khi lưu dữ liệu."); }
    } catch (e) { alert("Lỗi kết nối."); } finally { setIsSubmitting(false); }
  };

  // --- HÀM TÍNH TOÁN MÀU SẮC THEO TRẠNG THÁI (GÓC NHÌN NHÂN VIÊN) ---
  const getRowStyle = (status) => {
    if (status === "Chờ nhân viên xử lý") return "bg-red-50 hover:bg-red-100 border-red-200";
    if (status === "Chờ leader đánh giá") return "bg-orange-50 hover:bg-orange-100 border-orange-200";
    if (status === "Đã hoàn thiện") return "bg-green-50 hover:bg-green-100 border-green-200";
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
      {/* HEADER (CYAN) */}
      <div className="bg-cyan-600 text-white p-4 shadow-md shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="w-8 h-8 flex items-center justify-center bg-cyan-700 rounded hover:bg-cyan-800 transition-colors">
            <i className="fa-solid fa-chevron-left text-sm"></i>
          </button>
          <h1 className="text-base font-bold uppercase tracking-wide">Hạng mục Trên cao</h1>
        </div>
        <div className="text-[11px] font-bold bg-cyan-500 px-3 py-1 rounded border border-cyan-400 uppercase shadow-inner">
          {getBoPhan()}
        </div>
      </div>

      {/* BỘ LỌC KỲ */}
      <div className="p-3 bg-white shadow-sm border-b border-slate-200 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2 text-slate-600 font-bold text-xs uppercase">
          <i className="fa-solid fa-calendar-days text-cyan-600"></i>
          Kỳ báo cáo
        </div>
        <select 
          className="bg-slate-50 border border-slate-300 text-cyan-700 font-bold text-xs rounded px-3 py-1.5 outline-none hover:border-cyan-400 cursor-pointer" 
          value={selectedKy} 
          onChange={(e)=>setSelectedKy(e.target.value)}
        >
          <option value={1}>Kỳ 1 (Tháng 1 - 6)</option>
          <option value={2}>Kỳ 2 (Tháng 7 - 12)</option>
        </select>
      </div>

      {/* MAIN CONTENT: BẢNG DỮ LIỆU */}
      <div className="flex-1 p-2 overflow-auto">
        {loading ? ( 
          <div className="flex flex-col items-center justify-center h-40 text-cyan-600">
            <i className="fa-solid fa-circle-notch fa-spin text-3xl mb-2"></i>
            <span className="text-xs font-bold uppercase">Đang tải dữ liệu...</span>
          </div> 
        ) : data.length > 0 ? (
          
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap min-w-[800px]">
              <thead className="bg-slate-800 text-white">
                <tr>
                  <th className="p-3 text-[11px] uppercase font-bold text-center w-12 border-r border-slate-700">STT</th>
                  <th className="p-3 text-[11px] uppercase font-bold w-20 border-r border-slate-700 text-center">Tuần</th>
                  <th className="p-3 text-[11px] uppercase font-bold w-48 border-r border-slate-700">Vị trí (Hạng mục)</th>
                  <th className="p-3 text-[11px] uppercase font-bold w-36 border-r border-slate-700">Bộ phận xử lý</th>
                  <th className="p-3 text-[11px] uppercase font-bold min-w-[200px] border-r border-slate-700">Vấn đề</th>
                  <th className="p-3 text-[11px] uppercase font-bold w-24 border-r border-slate-700">Hạn định</th>
                  <th className="p-3 text-[11px] uppercase font-bold w-40">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/50">
                {data.map((item, idx) => (
                  <tr 
                    key={idx} 
                    onClick={() => setSelectedRowIdx(idx)}
                    className={`cursor-pointer transition-colors group border-b ${getRowStyle(item.trang_thai)}`}
                  >
                    <td className="p-3 text-xs font-bold text-slate-500 text-center border-r border-slate-200/50">{idx + 1}</td>
                    <td className="p-3 text-xs font-black text-cyan-700 text-center border-r border-slate-200/50">T.{item.ngay}</td>
                    <td className="p-3 text-xs font-bold truncate max-w-[180px] border-r border-slate-200/50">{item.vi_tri}</td>
                    <td className="p-3 text-xs font-bold text-orange-600 border-r border-slate-200/50"><i className="fa-solid fa-wrench mr-1"></i>{item.bo_phan_xl || '---'}</td>
                    <td className="p-3 text-xs truncate max-w-[250px] font-medium border-r border-slate-200/50">{item.van_de || '---'}</td>
                    <td className="p-3 text-xs font-bold border-r border-slate-200/50">{item.han_dinh || '---'}</td>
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
            <p className="text-xs font-bold uppercase">Kỳ {selectedKy} không có việc cần xử lý</p>
          </div>
        )}
      </div>

      {/* --- MODAL XỬ LÝ LỖI DÀNH CHO NHÂN VIÊN --- */}
      {selectedRowIdx !== null && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col overflow-hidden animate-fade-in">
            
            {/* Header Modal */}
            <div className="bg-cyan-600 px-4 py-3 flex justify-between items-center text-white shrink-0">
              <h2 className="font-bold text-sm uppercase tracking-wide flex items-center gap-2">
                <i className="fa-solid fa-pen-to-square"></i> Báo cáo khắc phục - Tuần {data[selectedRowIdx].ngay}
              </h2>
              <button onClick={() => setSelectedRowIdx(null)} className="w-8 h-8 flex items-center justify-center bg-cyan-700 hover:bg-cyan-800 rounded text-white">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1 space-y-4">
              
              {/* Box 1: Thông tin từ Leader */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Vị trí vi phạm</p>
                  <p className="text-sm font-bold text-cyan-700">{data[selectedRowIdx].vi_tri}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Bộ phận xử lý</p>
                  <p className="text-sm font-bold text-orange-600">{data[selectedRowIdx].bo_phan_xl || 'Chưa xác định'}</p>
                </div>
                <div className="col-span-2 border-t border-slate-200 pt-2">
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-[10px] font-bold text-red-500 uppercase">Nội dung yêu cầu (NG)</p>
                    <p className="text-[10px] font-bold text-slate-500 bg-slate-200 px-2 py-0.5 rounded border border-slate-300">Hạn: {data[selectedRowIdx].han_dinh || '---'}</p>
                  </div>
                  <p className="text-sm text-slate-800 font-medium">{data[selectedRowIdx].van_de || 'Không có ghi chú'}</p>
                  {data[selectedRowIdx].bien_phap && (
                     <p className="text-xs italic text-slate-500 mt-2 border-l-2 border-cyan-300 pl-2">Gợi ý: {data[selectedRowIdx].bien_phap}</p>
                  )}
                </div>
              </div>

              {/* Box 2: Ảnh Tham chiếu */}
              <div className="grid grid-cols-2 gap-4">
                <SecureImage path={data[selectedRowIdx].anh} apiToken={API_TOKEN} label="Ảnh vi phạm" heightClass="h-48" />
                <SecureImage path={data[selectedRowIdx].anh_kp} apiToken={API_TOKEN} label="Ảnh khắc phục" heightClass="h-48" />
              </div>

              {/* Box 3: Form nhập của Nhân viên */}
              <div className={`p-4 rounded-lg border ${data[selectedRowIdx].trang_thai === "Chờ nhân viên xử lý" ? "bg-cyan-50 border-cyan-200" : "bg-slate-50 border-slate-200 grayscale"}`}>
                <h3 className="text-xs font-bold text-cyan-700 uppercase mb-3 border-b border-cyan-200 pb-2">Gửi bằng chứng khắc phục</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Ngày thực tế <span className="text-red-500">*</span></label>
                    <input 
                      type="date" 
                      disabled={data[selectedRowIdx].trang_thai !== "Chờ nhân viên xử lý"} 
                      value={data[selectedRowIdx].thuc_te || ""} 
                      onChange={(e) => handleUpdateField(selectedRowIdx, 'thuc_te', e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded p-2.5 text-sm font-bold text-cyan-700 outline-none focus:border-cyan-500 disabled:bg-slate-100" 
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
                      className="w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded file:border-0 file:bg-cyan-600 file:text-white file:font-bold hover:file:bg-cyan-700 cursor-pointer disabled:opacity-50" 
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-slate-200 bg-slate-50 flex justify-end gap-3 shrink-0">
              <button onClick={() => setSelectedRowIdx(null)} className="px-5 py-2 bg-white border border-slate-300 text-slate-600 rounded font-bold text-xs hover:bg-slate-100 transition-colors">
                ĐÓNG
              </button>
              
              {data[selectedRowIdx].trang_thai === "Chờ nhân viên xử lý" && (
                <button onClick={saveSingleEvaluation} disabled={isSubmitting} className="px-6 py-2 bg-cyan-600 text-white rounded font-bold text-xs hover:bg-cyan-700 disabled:bg-slate-400 transition-colors flex items-center gap-2 shadow-sm">
                  {isSubmitting ? <><i className="fa-solid fa-spinner fa-spin"></i> ĐANG LƯU...</> : <><i className="fa-solid fa-paper-plane"></i> LƯU KẾT QUẢ</>}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HangMucTrenCao;