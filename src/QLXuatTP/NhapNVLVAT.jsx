import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef, useMemo } from 'react';
import * as XLSX from 'xlsx';

const NhapNVLVAT = forwardRef((props, ref) => {
  const [dataList, setDataList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 100;

  // --- STATE MODAL ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', // Dùng để xác định sửa hay thêm mới
    ma: '', ngay: '', so: '', dien_giai: '', vat_tu: '', kho: '',
    so_luong: '', gia: '', tien_von: '', tk_no: '', tk_co: '',
    dia_chi: '', doi_tuong: '', khoan_muc: '', bo_phan: ''
  });

  const fileInputRef = useRef(null);
  const API_URL = "https://apps.htmp.vn:444/api/resource/Quan ly nhap nvl vat";
  const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

  const columnHeaders = [
    { label: "Mã (A)", width: "w-24" }, { label: "Ngày (B)", width: "w-28" },
    { label: "Số (C)", width: "w-24" }, { label: "Diễn giải (D)", width: "w-64" },
    { label: "Vật tư (E)", width: "w-32" }, { label: "Kho (F)", width: "w-24" },
    { label: "Số lượng (G)", width: "w-28" }, { label: "Giá (H)", width: "w-28" },
    { label: "Tiền vốn (I)", width: "w-32" }, { label: "TK Nợ (J)", width: "w-24" },
    { label: "TK Có (K)", width: "w-24" }, { label: "Địa chỉ (L)", width: "w-40" },
    { label: "Đối tượng (M)", width: "w-40" }, { label: "Khoản mục (N)", width: "w-32" },
    { label: "Bộ phận (O)", width: "w-32" },
    { label: "Xóa", width: "w-20" } // CỘT XÓA
  ];

  useEffect(() => { fetchData(); }, []);
  useEffect(() => { setCurrentPage(1); }, [searchTerm]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}?fields=["*"]&limit_page_length=9999&order_by=creation desc`, {
        headers: { 'Authorization': TOKEN }
      });
      const result = await response.json();
      if (result.data) setDataList(result.data);
    } catch (error) { console.error(error); }
    finally { setLoading(false); }
  };

  useImperativeHandle(ref, () => ({
    triggerFileInput: () => fileInputRef.current?.click(),
    triggerAddNew: () => {
      setFormData({ name: '', ma: '', ngay: '', so: '', dien_giai: '', vat_tu: '', kho: '', so_luong: '', gia: '', tien_von: '', tk_no: '', tk_co: '', dia_chi: '', doi_tuong: '', khoan_muc: '', bo_phan: '' });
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
    e.stopPropagation();
    if (!window.confirm("Xác nhận xóa dòng dữ liệu VAT này?")) return;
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
          so_luong: parseFloat(formData.so_luong) || 0,
          gia: parseFloat(formData.gia) || 0,
          tien_von: parseFloat(formData.tien_von) || 0
        })
      });
      if (response.ok) {
        alert(isUpdate ? "Cập nhật VAT thành công!" : "Thêm mới VAT thành công!");
        setIsModalOpen(false);
        fetchData();
      }
    } catch (err) { alert("Lỗi khi lưu!"); }
    finally { setLoading(false); }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary', cellDates: true });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rawData = XLSX.utils.sheet_to_json(ws, { header: "A" });
        const finalData = rawData.slice(7).filter(row => row.A || row.C).map(row => ({
          ma: String(row.A || ""),
          ngay: row.B ? new Date(row.B).toISOString().split('T')[0] : null,
          so: String(row.C || ""),
          dien_giai: String(row.D || ""),
          vat_tu: String(row.E || ""),
          kho: String(row.F || ""),
          so_luong: parseFloat(row.G) || 0,
          gia: parseFloat(row.H) || 0,
          tien_von: parseFloat(row.I) || 0,
          tk_no: String(row.J || ""),
          tk_co: String(row.K || ""),
          dia_chi: String(row.L || ""),
          doi_tuong: String(row.M || ""),
          khoan_muc: String(row.N || ""),
          bo_phan: String(row.O || "")
        }));
        if (window.confirm(`Xác nhận import ${finalData.length} dòng dữ liệu VAT?`)) {
          setLoading(true);
          for (const item of finalData) {
            await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN }, body: JSON.stringify(item) });
          }
          alert("Import hoàn tất!"); fetchData();
        }
      } catch (err) { alert("Lỗi xử lý file!"); }
      finally { setLoading(false); fileInputRef.current.value = ""; }
    };
    reader.readAsBinaryString(file);
  };

  const filteredData = useMemo(() => {
    return dataList.filter(item =>
      (item.ma?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (item.dien_giai?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (item.vat_tu?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    );
  }, [dataList, searchTerm]);

  const currentTableData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [currentPage, filteredData]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  return (
    <div className="bg-white rounded-lg shadow-2xl border-2 border-slate-400 flex flex-col h-[85vh] relative text-slate-900">
      <div className="bg-slate-800 px-6 py-4 border-b-4 border-emerald-500 flex flex-col md:flex-row justify-between items-center gap-4 text-white">
        <h2 className="font-black tracking-widest uppercase text-sm">NHẬP NVL VAT</h2>
        <div className="flex items-center gap-3">
          <input 
            type="text" placeholder="Tìm mã, diễn giải, vật tư..."
            className="px-4 py-1.5 rounded border-2 border-slate-500 bg-slate-100 text-xs w-64 focus:outline-none text-slate-800"
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button onClick={fetchData} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-1.5 px-4 rounded text-xs transition-all">LÀM MỚI</button>
        </div>
      </div>

      <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".xlsx, .xls" className="hidden" />

      <div className="overflow-auto flex-grow relative border-t border-slate-300 font-sans">
        <table className="w-[2200px] border-collapse table-fixed">
          <thead className="sticky top-0 z-10 shadow-sm bg-slate-200">
            <tr className="text-slate-800 text-[10px] font-black uppercase border-b-2 border-slate-400">
              {columnHeaders.map((col, i) => (
                <th key={i} className={`p-2 border-r border-slate-400 ${col.width} text-center`}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="text-[11px]">
            {currentTableData.map((item, idx) => (
              <tr key={idx} onClick={() => handleEdit(item)} className="hover:bg-blue-50 even:bg-slate-50 border-b border-slate-200 transition-colors cursor-pointer">
                <td className="p-2 border-r border-slate-300 text-center font-bold">{item.ma}</td>
                <td className="p-2 border-r border-slate-300 text-center">{item.ngay}</td>
                <td className="p-2 border-r border-slate-300 text-center">{item.so}</td>
                <td className="p-2 border-r border-slate-300 truncate">{item.dien_giai}</td>
                <td className="p-2 border-r border-slate-300 font-bold text-blue-700">{item.vat_tu}</td>
                <td className="p-2 border-r border-slate-300 text-center">{item.kho}</td>
                <td className="p-2 border-r border-slate-300 text-right font-black text-emerald-700 bg-emerald-50/20">{Number(item.so_luong || 0).toLocaleString()}</td>
                <td className="p-2 border-r border-slate-300 text-right">{Number(item.gia || 0).toLocaleString()}</td>
                <td className="p-2 border-r border-slate-300 text-right font-bold text-blue-600">{Number(item.tien_von || 0).toLocaleString()}</td>
                <td className="p-2 border-r border-slate-300 text-center">{item.tk_no}</td>
                <td className="p-2 border-r border-slate-300 text-center">{item.tk_co}</td>
                <td className="p-2 border-r border-slate-300 truncate text-slate-500">{item.dia_chi}</td>
                <td className="p-2 border-r border-slate-300 truncate text-slate-500">{item.doi_tuong}</td>
                <td className="p-2 border-r border-slate-300">{item.khoan_muc}</td>
                <td className="p-2 border-r border-slate-300">{item.bo_phan}</td>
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
        <div className="flex gap-4">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="px-2 py-1 border rounded bg-white">TRƯỚC</button>
          <span className="text-emerald-700">Trang {currentPage} / {totalPages || 1}</span>
          <button disabled={currentPage >= totalPages} onClick={() => setCurrentPage(p => p + 1)} className="px-2 py-1 border rounded bg-white">SAU</button>
        </div>
      </div>

      {/* --- MODAL CHỈNH SỬA / THÊM MỚI --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl border-t-8 border-emerald-600 max-h-[90vh] flex flex-col">
            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
              <h3 className="font-black text-slate-800 uppercase text-sm">{formData.name ? 'Chỉnh sửa VAT' : 'Thêm mới VAT'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500 font-bold text-xl">✕</button>
            </div>
            <form onSubmit={handleSaveManual} className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-4 gap-4">
              <Field label="Mã" value={formData.ma} onChange={v => setFormData({...formData, ma: v})} required />
              <Field label="Ngày" type="date" value={formData.ngay} onChange={v => setFormData({...formData, ngay: v})} required />
              <Field label="Số chứng từ" value={formData.so} onChange={v => setFormData({...formData, so: v})} />
              <Field label="Diễn giải" value={formData.dien_giai} onChange={v => setFormData({...formData, dien_giai: v})} />
              <Field label="Vật tư" value={formData.vat_tu} onChange={v => setFormData({...formData, vat_tu: v})} required />
              <Field label="Kho" value={formData.kho} onChange={v => setFormData({...formData, kho: v})} />
              <Field label="Số lượng" type="number" value={formData.so_luong} onChange={v => setFormData({...formData, so_luong: v})} required />
              <Field label="Giá" type="number" value={formData.gia} onChange={v => setFormData({...formData, gia: v})} />
              <Field label="Tiền vốn" type="number" value={formData.tien_von} onChange={v => setFormData({...formData, tien_von: v})} />
              <Field label="TK Nợ" value={formData.tk_no} onChange={v => setFormData({...formData, tk_no: v})} />
              <Field label="TK Có" value={formData.tk_co} onChange={v => setFormData({...formData, tk_co: v})} />
              <Field label="Địa chỉ" value={formData.dia_chi} onChange={v => setFormData({...formData, dia_chi: v})} />
              <Field label="Đối tượng" value={formData.doi_tuong} onChange={v => setFormData({...formData, doi_tuong: v})} />
              <Field label="Khoản mục" value={formData.khoan_muc} onChange={v => setFormData({...formData, khoan_muc: v})} />
              <Field label="Bộ phận" value={formData.bo_phan} onChange={v => setFormData({...formData, bo_phan: v})} />
              
              <div className="md:col-span-4 flex justify-end gap-3 mt-4 pt-4 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 bg-slate-100 text-slate-600 font-bold rounded text-xs">HỦY</button>
                <button type="submit" className="px-10 py-2 bg-emerald-600 text-white font-black rounded shadow-lg uppercase text-xs transition-all active:scale-95">
                    {loading ? 'Đang lưu...' : (formData.name ? 'CẬP NHẬT' : 'LƯU DỮ LIỆU')}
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
    <input type={type} required={required} step="any" className="border-2 border-slate-200 rounded p-2 text-xs focus:border-emerald-500 outline-none font-medium" value={value} onChange={e => onChange(e.target.value)} />
  </div>
);

export default NhapNVLVAT;