import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef, useMemo } from 'react';
import * as XLSX from 'xlsx';

const DinhMuc = forwardRef((props, ref) => {
  const [dataList, setDataList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 100;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', 
    ma_gop: '', ma_hq: '', ma_kt: '', ma_con: '', so_lk: '', 
    ten_lh: '', trong_luong: '', so_luong: '', quy_nhua: '', ngay_ad: '', kt_tp: '',
    ma_xnk: '' // THÊM MỚI
  });

  const fileInputRef = useRef(null);

  const API_BASE_URL = "https://apps.htmp.vn:444/api/resource/Quan ly dinh muc";
  const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

  useEffect(() => { fetchData(); }, []);
  useEffect(() => { setCurrentPage(1); }, [searchTerm]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const url = `${API_BASE_URL}?fields=["*"]&limit_page_length=0`;
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Authorization': TOKEN }
      });
      const result = await response.json();
      const finalData = result.data || [];
      setDataList(finalData);
    } catch (error) { 
      console.error("Lỗi lấy dữ liệu Doctype:", error); 
    } finally { 
      setLoading(false); 
    }
  };

  useImperativeHandle(ref, () => ({
    triggerFileInput: () => fileInputRef.current?.click(),
    triggerAddNew: () => {
      setFormData({ 
        name: '', ma_gop: '', ma_hq: '', ma_kt: '', ma_con: '', so_lk: '', 
        ten_lh: '', trong_luong: '', so_luong: '', quy_nhua: '', ngay_ad: '', kt_tp: '',
        ma_xnk: '' 
      });
      setIsModalOpen(true);
    }
  }));

  const handleEdit = (item) => {
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleDelete = async (e, name) => {
    e.stopPropagation();
    if (!window.confirm("Bạn có chắc chắn muốn xóa định mức này?")) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/${name}`, {
        method: 'DELETE',
        headers: { 'Authorization': TOKEN }
      });
      if (res.ok) {
        alert("Xóa thành công!");
        fetchData();
      }
    } catch (error) { alert("Lỗi khi xóa!"); }
    finally { setLoading(false); }
  };

  const handleSaveManual = async (e) => {
    e.preventDefault();
    setLoading(true);
    const isUpdate = formData.name && formData.name !== '';
    const url = isUpdate ? `${API_BASE_URL}/${formData.name}` : API_BASE_URL;
    const method = isUpdate ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN },
        body: JSON.stringify({
          ...formData,
          so_lk: parseInt(formData.so_lk) || 0
        })
      });

      if (response.ok) {
        alert(isUpdate ? "Cập nhật thành công!" : "Thêm mới thành công!");
        setIsModalOpen(false);
        fetchData();
      } else {
        const errJson = await response.json();
        alert("Lỗi từ Server: " + (errJson._server_messages || "Không thể lưu"));
      }
    } catch (err) { alert("Lỗi kết nối!"); }
    finally { setLoading(false); }
  };

  const filteredData = useMemo(() => {
    return dataList.filter(item =>
      (item.ma_kt?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (item.kt_tp?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (item.ma_gop?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (item.ma_con?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (item.ma_xnk?.toLowerCase() || "").includes(searchTerm.toLowerCase()) // TÌM THEO MÃ XNK
    );
  }, [dataList, searchTerm]);

  const currentTableData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [currentPage, filteredData]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary', cellDates: true });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rawData = XLSX.utils.sheet_to_json(ws, { header: 1 });
        
        const cleanData = rawData.slice(4).filter(row => row[3] || row[4]).map(row => {
          let ngay_ad_convert = null;
          if (row[54]) {
            const d = new Date(row[54]);
            if (!isNaN(d.getTime())) {
              const year = d.getFullYear();
              const month = String(d.getMonth() + 1).padStart(2, '0');
              const day = String(d.getDate()).padStart(2, '0');
              ngay_ad_convert = `${year}-${month}-${day}`;
            }
          }

          return {
            ma_gop: `${row[3] || ''}${row[4] || ''}`,
            ma_hq: String(row[3] || '').trim(),
            ma_kt: String(row[4] || '').trim(),
            ma_xnk: String(row[9] || '').trim(), // CỘT J TRONG EXCEL LÀ INDEX 9
            ma_con: String(row[6] || '').trim(),
            so_lk: parseInt(row[7]) || 0,
            kt_tp: String(row[8] || '').trim(),
            ten_lh: String(row[10] || '').trim(),
            trong_luong: String(row[12] || '').trim(),
            so_luong: String(row[13] || '').trim(),
            quy_nhua: String(row[14] || '').trim(),
            ngay_ad: ngay_ad_convert
          };
        });

        if (window.confirm(`Xác nhận tải lên ${cleanData.length} dòng?`)) {
          setLoading(true);
          let success = 0;
          for (const item of cleanData) {
            const res = await fetch(API_BASE_URL, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN },
              body: JSON.stringify(item)
            });
            if (res.ok) success++;
          }
          alert(`Đã hoàn tất! Thành công: ${success}/${cleanData.length}`);
          fetchData();
        }
      } catch (err) { 
        console.error(err);
        alert("Lỗi xử lý file Excel!"); 
      }
      finally { setLoading(false); fileInputRef.current.value = ""; }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="bg-white rounded-lg shadow-2xl border-2 border-slate-400 flex flex-col h-[85vh] text-slate-900 overflow-hidden">
      <div className="bg-slate-700 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="text-white">
          <h2 className="font-black tracking-tighter uppercase text-base">QUẢN LÝ ĐỊNH MỨC (RESOURCE MODE)</h2>
          <p className="text-[10px] text-blue-300 italic">* Dữ liệu được đồng bộ trực tiếp từ Doctype</p>
        </div>
        <div className="flex gap-2">
          <input 
            type="text" placeholder="Tìm Mã KT, TP, XNK..."
            className="px-4 py-1.5 rounded border-none bg-slate-50 text-xs w-64 outline-none focus:ring-2 focus:ring-blue-400"
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button onClick={fetchData} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-1.5 px-4 rounded text-xs transition-colors">LÀM MỚI</button>
        </div>
      </div>

      <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".xlsx, .xls" className="hidden" />

      <div className="overflow-auto flex-grow bg-slate-50">
        <table className="w-[2200px] border-collapse bg-white">
          <thead className="sticky top-0 z-10 shadow-md bg-slate-200 text-[10px] font-black uppercase">
            <tr>
              <th className="p-3 border border-slate-300 w-40">Mã Gộp</th>
              <th className="p-3 border border-slate-300 w-32">Mã HQ</th>
              <th className="p-3 border border-slate-300 w-32 bg-green-50">Mã KT</th>
              <th className="p-3 border border-slate-300 w-32 bg-yellow-50 text-yellow-800">Mã XNK (J)</th>
              <th className="p-3 border border-slate-300 w-32 bg-orange-50">Mã Con</th>
              <th className="p-3 border border-slate-300 w-20">Số LK</th>
              <th className="p-3 border border-slate-300 w-48 bg-blue-100 text-blue-800">Mã Kế Toán TP (kt_tp)</th>
              <th className="p-3 border border-slate-300 w-48">Tên Loại Hình</th>
              <th className="p-3 border border-slate-300 w-28 text-right">T.Lượng</th>
              <th className="p-3 border border-slate-300 w-28 text-right">S.Lượng</th>
              <th className="p-3 border border-slate-300 w-28">Quy Nhựa</th>
              <th className="p-3 border border-slate-300 w-32">Ngày AD</th>
              <th className="p-3 border border-slate-300 w-20 text-red-600">Xóa</th>
            </tr>
          </thead>
          <tbody className="text-[12px]">
            {currentTableData.map((item, idx) => (
              <tr 
                key={item.name || idx} 
                onClick={() => handleEdit(item)}
                className="hover:bg-blue-50 cursor-pointer border-b border-slate-100 transition-colors"
              >
                <td className="p-2 border-r font-bold">{item.ma_gop}</td>
                <td className="p-2 border-r text-center">{item.ma_hq}</td>
                <td className="p-2 border-r text-center font-mono text-green-700 font-bold">{item.ma_kt}</td>
                <td className="p-2 border-r text-center font-bold text-yellow-700 bg-yellow-50">{item.ma_xnk}</td>
                <td className="p-2 border-r text-center text-orange-700">{item.ma_con}</td>
                <td className="p-2 border-r text-center">{item.so_lk}</td>
                <td className="p-2 border-r text-center font-black text-blue-700 bg-blue-50">
                  {item.kt_tp || <span className="text-slate-300">---</span>}
                </td>
                <td className="p-2 border-r truncate">{item.ten_lh}</td>
                <td className="p-2 border-r text-right font-mono">{item.trong_luong}</td>
                <td className="p-2 border-r text-right font-mono">{item.so_luong}</td>
                <td className="p-2 border-r text-center">{item.quy_nhua}</td>
                <td className="p-2 border-r text-center italic">{item.ngay_ad}</td>
                <td className="p-2 text-center" onClick={(e) => e.stopPropagation()}>
                  <button onClick={(e) => handleDelete(e, item.name)} className="text-red-500 hover:scale-110 transition-transform font-bold">XÓA</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && (
          <div className="absolute inset-0 bg-white/50 flex items-center justify-center font-bold text-blue-600 animate-pulse">
            ĐANG TẢI DỮ LIỆU...
          </div>
        )}
      </div>

      <div className="bg-slate-100 px-6 py-2 border-t flex justify-between items-center text-[11px] font-bold">
        <span>Hiển thị {currentTableData.length} / {filteredData.length} dòng</span>
        <div className="flex items-center gap-4">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="px-3 py-1 bg-white border rounded disabled:opacity-30">TRƯỚC</button>
          <span className="text-blue-600">Trang {currentPage} / {totalPages || 1}</span>
          <button disabled={currentPage >= totalPages} onClick={() => setCurrentPage(p => p + 1)} className="px-3 py-1 bg-white border rounded disabled:opacity-30">SAU</button>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl border-t-8 border-blue-600 overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
              <h3 className="font-black text-slate-800 uppercase text-sm">Thông tin chi tiết</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-2xl hover:text-red-500">✕</button>
            </div>
            <form onSubmit={handleSaveManual} className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Mã Kế Toán TP (kt_tp)" value={formData.kt_tp} onChange={v => setFormData({...formData, kt_tp: v})} />
              <Field label="Mã Gộp" value={formData.ma_gop} onChange={v => setFormData({...formData, ma_gop: v})} />
              <Field label="Mã HQ" value={formData.ma_hq} onChange={v => setFormData({...formData, ma_hq: v})} />
              <Field label="Mã KT" value={formData.ma_kt} onChange={v => setFormData({...formData, ma_kt: v})} />
              <Field label="Mã XNK" value={formData.ma_xnk} onChange={v => setFormData({...formData, ma_xnk: v})} />
              <Field label="Mã Con" value={formData.ma_con} onChange={v => setFormData({...formData, ma_con: v})} />
              <Field label="Số LK" value={formData.so_lk} onChange={v => setFormData({...formData, so_lk: v})} type="number" />
              <Field label="Tên Loại Hình" value={formData.ten_lh} onChange={v => setFormData({...formData, ten_lh: v})} />
              <Field label="Trọng Lượng" value={formData.trong_luong} onChange={v => setFormData({...formData, trong_luong: v})} />
              <Field label="Số Lượng" value={formData.so_luong} onChange={v => setFormData({...formData, so_luong: v})} />
              <Field label="Quy Nhựa" value={formData.quy_nhua} onChange={v => setFormData({...formData, quy_nhua: v})} />
              <Field label="Ngày Áp Dụng" value={formData.ngay_ad} onChange={v => setFormData({...formData, ngay_ad: v})} type="date" />
              
              <div className="md:col-span-3 flex justify-end gap-3 mt-4 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 bg-slate-100 font-bold rounded">HỦY</button>
                <button type="submit" className="px-10 py-2 bg-blue-600 text-white font-black rounded shadow-lg uppercase text-xs">
                  {formData.name ? 'CẬP NHẬT' : 'LƯU MỚI'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
});

const Field = ({ label, value, onChange, type = "text" }) => (
  <div className="flex flex-col gap-1">
    <label className="text-[10px] font-black text-slate-500 uppercase">{label}</label>
    <input 
      type={type} className="border-2 border-slate-200 rounded p-2 text-xs focus:border-blue-500 outline-none" 
      value={value || ''} onChange={e => onChange(e.target.value)} 
    />
  </div>
);

export default DinhMuc;