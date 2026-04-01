import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef, useMemo } from 'react';
import * as XLSX from 'xlsx';

const QuyTonNVL = forwardRef((props, ref) => {
  const [dataList, setDataList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 100;

  // --- STATE MODAL ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', // Phân biệt Thêm/Sửa
    ma_hq: '', ma_hang: '', loai_hinh: '', ma_con: '',
    so_lk: '', ma_kt_nl: '', ma_hq_nl: '', trong_luong: ''
  });

  const fileInputRef = useRef(null);
  const API_URL = "https://apps.htmp.vn:444/api/resource/Quan ly quy ton nvl tu tp ton";
  const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

  useEffect(() => { fetchData(); }, []);
  useEffect(() => { setCurrentPage(1); }, [searchTerm]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}?fields=["name","ma_hq","ma_hang","loai_hinh","ma_con","so_lk","ma_kt_nl","ma_hq_nl","trong_luong"]&limit_page_length=9999`, {
        method: 'GET',
        headers: { 'Authorization': TOKEN }
      });
      const result = await response.json();
      if (result.data) setDataList(result.data);
    } catch (error) { console.error("Lỗi lấy dữ liệu:", error); }
    finally { setLoading(false); }
  };

  useImperativeHandle(ref, () => ({
    triggerFileInput: () => fileInputRef.current?.click(),
    triggerAddNew: () => {
      setFormData({ name: '', ma_hq: '', ma_hang: '', loai_hinh: '', ma_con: '', so_lk: '', ma_kt_nl: '', ma_hq_nl: '', trong_luong: '' });
      setIsModalOpen(true);
    }
  }));

  // Logic Mở Modal Sửa
  const handleEdit = (item) => {
    setFormData({ ...item });
    setIsModalOpen(true);
  };

  // Logic Xóa dòng
  const handleDelete = async (e, name) => {
    e.stopPropagation(); // Không kích hoạt sự kiện click hàng
    if (!window.confirm("Xác nhận xóa dòng Quy tồn này?")) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/${name}`, {
        method: 'DELETE',
        headers: { 'Authorization': TOKEN }
      });
      if (response.ok) {
        alert("Đã xóa thành công!");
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
          so_lk: parseFloat(formData.so_lk) || 0,
          trong_luong: parseFloat(formData.trong_luong) || 0
        })
      });

      if (response.ok) {
        alert(isUpdate ? "Cập nhật thành công!" : "Thêm mới thành công!");
        setIsModalOpen(false);
        fetchData();
      }
    } catch (err) { alert("Lỗi khi lưu!"); }
    finally { setLoading(false); }
  };

  const filteredData = useMemo(() => {
    return dataList.filter(item =>
      (item.ma_hang || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.ma_kt_nl || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.ma_hq || "").toLowerCase().includes(searchTerm.toLowerCase())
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
        const wb = XLSX.read(bstr, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rawData = XLSX.utils.sheet_to_json(ws, { header: "A" });
        const rows = rawData.slice(5).filter(row => row.C || row.D);
        const finalData = rows.map(row => ({
          ma_hq: String(row.C || "").trim(),
          ma_hang: String(row.D || "").trim(),
          loai_hinh: String(row.E || "").trim(),
          ma_con: String(row.F || "").trim(),
          so_lk: parseFloat(row.G) || 0,
          ma_kt_nl: String(row.H || "").trim(),
          ma_hq_nl: String(row.I || "").trim(),
          trong_luong: parseFloat(row.J) || 0
        }));

        if (window.confirm(`Xác nhận import ${finalData.length} dòng?`)) {
          setLoading(true);
          for (const item of finalData) {
            await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN }, body: JSON.stringify(item) });
          }
          alert("Import thành công!"); fetchData();
        }
      } catch (err) { alert("Lỗi file!"); }
      finally { setLoading(false); if (fileInputRef.current) fileInputRef.current.value = ""; }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="bg-white rounded-lg shadow-2xl border-2 border-slate-400 flex flex-col h-[85vh] relative text-slate-900">
      <div className="bg-slate-800 px-6 py-4 border-b-4 border-orange-500 flex flex-col md:flex-row justify-between items-center gap-4 text-white">
        <h2 className="font-black tracking-widest uppercase text-sm">QUY TỒN NVL TỪ THÀNH PHẨM</h2>
        <div className="flex items-center gap-3">
          <input 
            type="text" placeholder="Tìm Mã hàng, Mã HQ, Mã KT NL..."
            className="px-4 py-1.5 rounded border-2 border-slate-500 bg-slate-50 text-xs w-64 text-slate-800 focus:outline-none"
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button onClick={fetchData} className="bg-orange-500 hover:bg-orange-600 font-bold py-1.5 px-4 rounded text-xs">LÀM MỚI</button>
        </div>
      </div>

      <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".xlsx, .xls" className="hidden" />

      <div className="overflow-auto flex-grow relative border-t border-slate-300 font-sans">
        <table className="w-[1900px] border-collapse table-fixed">
          <thead className="sticky top-0 z-10 shadow-sm bg-slate-200">
            <tr className="text-slate-800 text-[10px] font-black uppercase border-b-2 border-slate-400">
              <th className="p-2 border-r border-slate-400 w-32">Mã HQ (C)</th>
              <th className="p-2 border-r border-slate-400 w-40">Mã hàng (D)</th>
              <th className="p-2 border-r border-slate-400 w-28">Loại hình (E)</th>
              <th className="p-2 border-r border-slate-400 w-40">Mã con (F)</th>
              <th className="p-2 border-r border-slate-400 w-28 text-right">Số LK (G)</th>
              <th className="p-2 border-r border-slate-400 w-40 bg-blue-50 text-blue-900 font-black">Mã KT NL (H)</th>
              <th className="p-2 border-r border-slate-400 w-40">Mã HQ NL (I)</th>
              <th className="p-2 border-r border-slate-400 w-32 bg-emerald-50 text-emerald-900 font-black">Trọng lượng (J)</th>
              <th className="p-2 w-20 text-center bg-red-50 text-red-700">Xóa</th>
            </tr>
          </thead>
          <tbody className="text-[12px]">
            {currentTableData.map((item, idx) => (
                <tr key={idx} onClick={() => handleEdit(item)} className="hover:bg-orange-50 even:bg-slate-50 transition-colors border-b border-slate-200 cursor-pointer">
                  <td className="p-2 border-r border-slate-300 text-center">{item.ma_hq}</td>
                  <td className="p-2 border-r border-slate-300 text-center font-bold text-slate-700">{item.ma_hang}</td>
                  <td className="p-2 border-r border-slate-300 text-center">{item.loai_hinh}</td>
                  <td className="p-2 border-r border-slate-300 text-center font-mono">{item.ma_con}</td>
                  <td className="p-2 border-r border-slate-300 text-right">{Number(item.so_lk || 0).toLocaleString()}</td>
                  <td className="p-2 border-r border-slate-300 text-center font-bold text-blue-700">{item.ma_kt_nl}</td>
                  <td className="p-2 border-r border-slate-300 text-center">{item.ma_hq_nl}</td>
                  <td className="p-2 border-r border-slate-300 text-right font-black text-emerald-700">{Number(item.trong_luong || 0).toLocaleString(undefined, {minimumFractionDigits: 4})}</td>
                  <td className="p-2 text-center">
                    <button onClick={(e) => handleDelete(e, item.name)} className="bg-red-100 text-red-600 hover:bg-red-600 hover:text-white px-2 py-1 rounded text-[10px] font-black transition-all">XÓA</button>
                  </td>
                </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-slate-100 px-6 py-2 border-t-2 border-slate-300 flex justify-between items-center text-[11px] font-bold">
        <div>Hiển thị {currentTableData.length} / {filteredData.length} bản ghi</div>
        <div className="flex items-center gap-4">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="px-2 py-1 border rounded bg-white">TRƯỚC</button>
          <span className="text-orange-700 font-black">Trang {currentPage} / {totalPages || 1}</span>
          <button disabled={currentPage >= totalPages} onClick={() => setCurrentPage(p => p + 1)} className="px-2 py-1 border rounded bg-white">SAU</button>
        </div>
      </div>

      {/* --- MODAL CHỈNH SỬA / THÊM MỚI --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl border-t-8 border-orange-500 overflow-hidden">
            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
              <h3 className="font-black text-slate-800 uppercase text-sm">{formData.name ? 'Chỉnh sửa Quy tồn' : 'Thêm mới Quy tồn'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500 font-bold text-xl">✕</button>
            </div>
            <form onSubmit={handleSaveManual} className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Mã HQ (C)" value={formData.ma_hq} onChange={v => setFormData({...formData, ma_hq: v})} required />
              <Field label="Mã hàng (D)" value={formData.ma_hang} onChange={v => setFormData({...formData, ma_hang: v})} required />
              <Field label="Loại hình (E)" value={formData.loai_hinh} onChange={v => setFormData({...formData, loai_hinh: v})} />
              <Field label="Mã con (F)" value={formData.ma_con} onChange={v => setFormData({...formData, ma_con: v})} />
              <Field label="Số LK (G)" type="number" value={formData.so_lk} onChange={v => setFormData({...formData, so_lk: v})} required />
              <Field label="Mã KT NL (H)" value={formData.ma_kt_nl} onChange={v => setFormData({...formData, ma_kt_nl: v})} required />
              <Field label="Mã HQ NL (I)" value={formData.ma_hq_nl} onChange={v => setFormData({...formData, ma_hq_nl: v})} />
              <Field label="Trọng lượng (J)" type="number" value={formData.trong_luong} onChange={v => setFormData({...formData, trong_luong: v})} required />
              
              <div className="md:col-span-3 flex justify-end gap-3 mt-4 pt-4 border-t">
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
      value={value} onChange={e => onChange(e.target.value)}
    />
  </div>
);

export default QuyTonNVL;