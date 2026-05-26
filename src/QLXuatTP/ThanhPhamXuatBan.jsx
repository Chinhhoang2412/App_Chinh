import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef, useMemo } from 'react';
import * as XLSX from 'xlsx';

const ThanhPhamXuatBan = forwardRef((props, ref) => {
  const [dataList, setDataList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 100;
  const fileInputRef = useRef(null);

  // --- STATE MODAL ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', 
    so_tk: '', ngay_dk: '', ma_lh: '', ten_lh: '', 
    ma_kt: '', ma_gop: '', ma_hq: '', ten_hang: '', 
    tong_sl: '', ten_dt: '', ngay_hd: '',
    dgtt: '', dvt: '', ttg: '', shd: '' 
  });

  const API_URL = "https://apps.htmp.vn:444/api/resource/Quan ly thanh pham xuat ban";
  const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

  useEffect(() => { fetchData(); }, []);
  useEffect(() => { setCurrentPage(1); }, [searchTerm]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}?fields=["*"]&limit_page_length=99999&order_by=creation desc`, {
        method: 'GET',
        headers: { 'Authorization': TOKEN }
      });
      const result = await response.json();
      if (result.data) setDataList(result.data);
    } catch (error) { console.error("Lỗi lấy dữ liệu:", error); }
    finally { setLoading(false); }
  };

  useImperativeHandle(ref, () => ({
    triggerFileInput: () => fileInputRef.current.click(),
    triggerAddNew: () => {
      setFormData({ name: '', so_tk: '', ngay_dk: '', ma_lh: '', ten_lh: '', ma_kt: '', ma_gop: '', ma_hq: '', ten_hang: '', tong_sl: '', ten_dt: '', ngay_hd: '', dgtt: '', dvt: '', ttg: '', shd: '' });
      setIsModalOpen(true);
    }
  }));

  const handleEdit = (item) => {
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  const handleDelete = async (e, name) => {
    e.stopPropagation();
    if (!window.confirm("Bạn có chắc chắn muốn xóa bản ghi này?")) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/${name}`, {
        method: 'DELETE',
        headers: { 'Authorization': TOKEN }
      });
      if (response.ok) {
        alert("Xóa thành công!");
        fetchData();
      }
    } catch (err) { alert("Lỗi khi xóa!"); }
    finally { setLoading(false); }
  };

  const handleSaveManual = async (e) => {
    e.preventDefault();
    setLoading(true);
    const isUpdate = !!formData.name;
    const url = isUpdate ? `${API_URL}/${formData.name}` : API_URL;
    const method = isUpdate ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN },
        body: JSON.stringify({ 
            ...formData, 
            tong_sl: Number(formData.tong_sl || 0),
            dgtt: Number(formData.dgtt || 0),
            ttg: Number(formData.ttg || 0)
        })
      });

      if (response.ok) {
        alert(isUpdate ? "Cập nhật thành công!" : "Thêm mới thành công!");
        setIsModalOpen(false);
        fetchData();
      }
    } catch (err) { alert("Lỗi khi lưu dữ liệu!"); }
    finally { setLoading(false); }
  };

  // --- HÀM CHUẨN HÓA NGÀY "BỌC THÉP" ---
  const formatDate = (cellValue) => {
    if (!cellValue) return "";

    // Ép về chuỗi và cắt bỏ khoảng trắng thừa
    const textVal = String(cellValue).trim();

    // TRƯỜNG HỢP 1: Dạng Text có dấu "/" (Excel lừa là ngày nhưng thực chất là chuỗi)
    if (textVal.includes('/')) {
      const parts = textVal.split('/');
      if (parts.length >= 3) {
        const day = parts[0].trim().padStart(2, '0');
        const month = parts[1].trim().padStart(2, '0');
        const year = parts[2].trim().substring(0, 4);
        
        if (year.length === 4 && !isNaN(year)) {
             return `${year}-${month}-${day}`; 
        }
      }
    }

    // TRƯỜNG HỢP 2: Dạng Date chuẩn của Excel
    let d = new Date(cellValue);
    if (!isNaN(d.getTime())) {
      // Xử lý múi giờ: Nếu giờ >= 22h, cộng thêm để tránh bị lùi ngày
      if (d.getHours() >= 22) {
        d.setHours(d.getHours() + 3); 
      }

      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }

    return textVal; // Fallback
  };

  const filteredData = useMemo(() => {
    return dataList.filter(item =>
      (item.ma_kt?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (item.so_tk?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (item.ma_hq?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (item.shd?.toLowerCase() || "").includes(searchTerm.toLowerCase())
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
        // cellDates: true là quan trọng để formatDate hoạt động đúng với đối tượng Date
        const wb = XLSX.read(bstr, { type: 'binary', cellDates: true });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rawData = XLSX.utils.sheet_to_json(ws, { header: "A" });
        const excelRows = rawData.slice(3).filter(row => row.X || row.B);
        
        const cleanData = excelRows.map(row => ({
          so_tk: String(row.B || "").trim(),
          ngay_dk: formatDate(row.C), // Đã áp dụng chuẩn hóa ngày
          ma_lh: String(row.D || "").trim(),
          ten_lh: String(row.E || "").trim(),
          ma_kt: String(row.W || "").trim(),
          ma_gop: String(row.X || "").trim(),
          ma_hq: String(row.V || "").trim(), 
          ten_hang: String(row.Z || "").trim(), // ĐÃ GỠ BỎ LOGIC CẮT KÝ TỰ .substring(0, 140)
          tong_sl: Number(row.AD || 0),
          ten_dt: String(row.BA || "").trim(),
          ngay_hd: formatDate(row.BC), // Đã áp dụng chuẩn hóa ngày
          dgtt: Number(row.AC || 0),
          dvt: String(row.AE || ""),
          ttg: Number(row.AI || 0),
          shd: String(row.BB || "")
        }));

        if (window.confirm(`Xác nhận đẩy ${cleanData.length} bản ghi vào hệ thống?`)) {
          setLoading(true);
          let count = 0;
          for (const item of cleanData) {
            const res = await fetch(API_URL, { 
              method: 'POST', 
              headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN }, 
              body: JSON.stringify(item) 
            });
            if(res.ok) count++;
          }
          alert(`Import thành công ${count}/${cleanData.length} bản ghi!`); 
          fetchData();
        }
      } catch (err) { alert("Lỗi xử lý file!"); }
      finally { setLoading(false); fileInputRef.current.value = ""; }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="bg-white rounded-lg shadow-2xl border-2 border-slate-400 flex flex-col h-[85vh] relative text-slate-900">
      <div className="bg-slate-800 px-6 py-4 border-b-4 border-orange-500 flex flex-col md:flex-row justify-between items-center gap-4 text-white">
        <h2 className="font-black tracking-widest uppercase text-sm">THÀNH PHẨM XUẤT BÁN</h2>
        <div className="flex items-center gap-3">
          <input 
            type="text" placeholder="Tìm Số TK, Mã KT, Hải Quan, Số HĐ..."
            className="px-4 py-1.5 rounded border-2 border-slate-500 bg-slate-50 text-xs focus:border-orange-400 focus:outline-none w-64 text-slate-800"
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button onClick={fetchData} className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-1.5 px-4 rounded text-xs transition-all">LÀM MỚI</button>
        </div>
      </div>

      <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".xlsx, .xls" className="hidden" />

      <div className="overflow-auto flex-grow relative border-t border-slate-300 font-sans">
        <table className="w-[2400px] border-collapse table-fixed">
          <thead className="sticky top-0 z-10 shadow-sm bg-slate-200">
            <tr className="text-slate-800 text-[10px] font-black uppercase border-b-2 border-slate-400">
              <th className="p-2 border-r border-slate-400 w-32">Số TK</th>
              <th className="p-2 border-r border-slate-400 w-28 text-center">Ngày ĐK</th>
              <th className="p-2 border-r border-slate-400 w-32">Mã KT</th>
              <th className="p-2 border-r border-slate-400 w-32 text-emerald-700 bg-emerald-50">Hải Quan</th>
              <th className="p-2 border-r border-slate-400 w-64">Tên Hàng</th>
              <th className="p-2 border-r border-slate-400 w-32 text-right bg-blue-50">Đơn giá TT (AC)</th>
              <th className="p-2 border-r border-slate-400 w-28 text-right bg-orange-50">Tổng SL (AD)</th>
              <th className="p-2 border-r border-slate-400 w-20 text-center bg-blue-50">ĐVT (AE)</th>
              <th className="p-2 border-r border-slate-400 w-32 text-right font-bold bg-green-50">Tổng trị giá (AI)</th>
              <th className="p-2 border-r border-slate-400 w-48">Đối Tác</th>
              <th className="p-2 border-r border-slate-400 w-32 text-center bg-yellow-50">Số HĐ (BB)</th>
              <th className="p-2 border-r border-slate-400 w-28 text-center">Ngày HĐ</th>
              <th className="p-2 w-20 text-center bg-red-50 text-red-700">Xóa</th>
            </tr>
          </thead>
          <tbody className="text-[12px]">
            {currentTableData.map((item, idx) => (
              <tr key={idx} onClick={() => handleEdit(item)} className="hover:bg-orange-50 even:bg-slate-50 transition-colors border-b border-slate-200 cursor-pointer">
                <td className="p-2 border-r border-slate-300 font-bold truncate">{item.so_tk}</td>
                <td className="p-2 border-r border-slate-300 text-center">{item.ngay_dk}</td>
                <td className="p-2 border-r border-slate-300 font-mono font-bold text-blue-700 text-center">{item.ma_kt}</td>
                <td className="p-2 border-r border-slate-300 font-bold text-emerald-700 text-center">{item.ma_hq}</td>
                <td className="p-2 border-r border-slate-300 truncate">{item.ten_hang}</td>
                <td className="p-2 border-r border-slate-300 text-right">{Number(item.dgtt || 0).toLocaleString()}</td>
                <td className="p-2 border-r border-slate-300 text-right font-black text-orange-700">{Number(item.tong_sl || 0).toLocaleString()}</td>
                <td className="p-2 border-r border-slate-300 text-center font-bold text-slate-600">{item.dvt}</td>
                <td className="p-2 border-r border-slate-300 text-right font-bold text-green-700">{Number(item.ttg || 0).toLocaleString()}</td>
                <td className="p-2 border-r border-slate-300 truncate">{item.ten_dt}</td>
                <td className="p-2 border-r border-slate-300 text-center font-bold text-slate-800">{item.shd}</td>
                <td className="p-2 border-r border-slate-300 text-center italic">{item.ngay_hd}</td>
                <td className="p-2 text-center">
                  <button onClick={(e) => handleDelete(e, item.name)} className="bg-red-100 text-red-600 hover:bg-red-600 hover:text-white px-2 py-1 rounded text-[10px] font-black transition-all">XÓA</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="bg-slate-100 px-6 py-2 border-t-2 border-slate-400 flex justify-between items-center text-[11px] font-bold">
        <div>Hiển thị {currentTableData.length} / {filteredData.length} bản ghi</div>
        <div className="flex items-center gap-4">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} className="px-2 py-1 border rounded bg-white">TRƯỚC</button>
          <span className="text-orange-700 font-black">Trang {currentPage} / {totalPages || 1}</span>
          <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="px-2 py-1 border rounded bg-white">SAU</button>
        </div>
      </div>

      {/* --- MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl border-t-8 border-orange-500 max-h-[95vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
              <h3 className="font-black text-slate-800 uppercase text-sm">{formData.name ? 'Chỉnh sửa' : 'Thêm mới'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500 font-bold text-xl">✕</button>
            </div>
            <form onSubmit={handleSaveManual} className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-4 border-b pb-1 mb-1"><span className="text-[10px] font-black text-orange-600 uppercase">1. Chứng từ & Đối tác</span></div>
              <Field label="Số TK" value={formData.so_tk} onChange={v => setFormData({...formData, so_tk: v})} required />
              <Field label="Ngày ĐK" type="date" value={formData.ngay_dk} onChange={v => setFormData({...formData, ngay_dk: v})} />
              <Field label="Số HĐ (BB)" value={formData.shd} onChange={v => setFormData({...formData, shd: v})} />
              <Field label="Ngày HĐ" type="date" value={formData.ngay_hd} onChange={v => setFormData({...formData, ngay_hd: v})} />
              <Field label="Tên Đối Tác" value={formData.ten_dt} onChange={v => setFormData({...formData, ten_dt: v})} />

              <div className="md:col-span-4 border-b pb-1 mb-1 mt-2"><span className="text-[10px] font-black text-blue-600 uppercase">2. Thông tin hàng hóa</span></div>
              <Field label="Mã Kế Toán" value={formData.ma_kt} onChange={v => setFormData({...formData, ma_kt: v})} required />
              <Field label="Mã Gộp" value={formData.ma_gop} onChange={v => setFormData({...formData, ma_gop: v})} />
              <Field label="Mã Hải Quan" value={formData.ma_hq} onChange={v => setFormData({...formData, ma_hq: v})} />
              <Field label="Tên Hàng" value={formData.ten_hang} onChange={v => setFormData({...formData, ten_hang: v})} />
              <Field label="ĐVT (AE)" value={formData.dvt} onChange={v => setFormData({...formData, dvt: v})} />

              <div className="md:col-span-4 border-b pb-1 mb-1 mt-2"><span className="text-[10px] font-black text-emerald-600 uppercase">3. Số lượng & Trị giá</span></div>
              <Field label="Tổng SL (AD)" type="number" value={formData.tong_sl} onChange={v => setFormData({...formData, tong_sl: v})} required />
              <Field label="Đơn giá thuế (AC)" type="number" value={formData.dgtt} onChange={v => setFormData({...formData, dgtt: v})} />
              <Field label="Tổng trị giá (AI)" type="number" value={formData.ttg} onChange={v => setFormData({...formData, ttg: v})} />
              
              <div className="md:col-span-4 flex justify-end gap-3 mt-4 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 bg-slate-100 text-slate-600 font-bold rounded">HỦY</button>
                <button type="submit" className="px-10 py-2 bg-orange-600 text-white font-black rounded shadow-lg uppercase text-xs">
                  {loading ? 'ĐANG LƯU...' : (formData.name ? 'CẬP NHẬT' : 'LƯU DỮ LIỆU')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
});

const Field = ({ label, type = "text", value, onChange, required = false }) => (
  <div className="flex flex-col gap-1">
    <label className="text-[10px] font-bold text-slate-500 uppercase">{label} {required && "*"}</label>
    <input 
      type={type} required={required} step="any"
      className="border-2 border-slate-200 rounded p-2 text-xs focus:border-orange-500 outline-none font-medium"
      value={value || ''} onChange={e => onChange(e.target.value)}
    />
  </div>
);

export default ThanhPhamXuatBan;