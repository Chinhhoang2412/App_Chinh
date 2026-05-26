import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef, useMemo } from 'react';
import * as XLSX from 'xlsx';

const NhapXuatVatTu = forwardRef((props, ref) => {
  const [dataList, setDataList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 100;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '', so: '', ngay: '', no: '', co: '', ma_lh: '', ten_lh: '',
    chung_tu: '', hai_quan: '', ma_kt: '', ten_hang: '', dvt: '',
    sl_yc: '', sl_thuc: '', don_gia: '', thanh_tien: '',
    so_hd: '', ngay_hd: '', ncc: ''
  });

  const fileInputRef = useRef(null);
  const API_URL = "https://apps.htmp.vn:444/api/resource/Quan ly nhap xuat vat tu";
  const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

  const columnHeaders = [
    { label: "Số (C)", width: "w-24" }, { label: "Ngày (D)", width: "w-28" },
    { label: "Nợ (E)", width: "w-20" }, { label: "Có (F)", width: "w-20" },
    { label: "Mã loại (I)", width: "w-28" }, { label: "Tên loại (L)", width: "w-40" },
    { label: "Chứng từ (M)", width: "w-32" }, { label: "Hải quan (O)", width: "w-32" },
    { label: "Mã KT (Q)", width: "w-32" }, { label: "Tên hàng (S)", width: "w-64" },
    { label: "ĐVT (T)", width: "w-16" },
    { label: "SL y/c (U)", width: "w-28" }, { label: "SL thực (V)", width: "w-32" },
    { label: "Đơn giá (W)", width: "w-28" }, { label: "Thành tiền (X)", width: "w-32" },
    { label: "Số HD (Z)", width: "w-32" }, { label: "Ngày HD (AA)", width: "w-28" },
    { label: "NCC (AB)", width: "w-48" },
    { label: "Thao tác", width: "w-20" }
  ];

  useEffect(() => { fetchData(); }, []);
  useEffect(() => { setCurrentPage(1); }, [searchTerm]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}?fields=["*"]&limit_page_length=9999&order_by=creation desc`, {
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
      setFormData({ name: '', so: '', ngay: '', no: '', co: '', ma_lh: '', ten_lh: '', chung_tu: '', hai_quan: '', ma_kt: '', ten_hang: '', dvt: '', sl_yc: '', sl_thuc: '', don_gia: '', thanh_tien: '', so_hd: '', ngay_hd: '', ncc: '' });
      setIsModalOpen(true);
    }
  }));

  // --- LOGIC CHUẨN HÓA NGÀY THÁNG (FIX LỖI 1292 MYSQL) ---
  const formatExcelDate = (cellValue) => {
    if (!cellValue) return "";

    // Ép về chuỗi và cắt bỏ khoảng trắng thừa (Tránh lỗi do gõ dư space)
    const textVal = String(cellValue).trim();

    // TRƯỜNG HỢP 1: Dạng Text có dấu "/" (Excel lừa là ngày nhưng thực chất là chuỗi "30/03/2026")
    if (textVal.includes('/')) {
      const parts = textVal.split('/');
      if (parts.length >= 3) {
        const day = parts[0].trim().padStart(2, '0');
        const month = parts[1].trim().padStart(2, '0');
        const year = parts[2].trim().substring(0, 4); // Lấy 4 số đầu của năm
        
        if (year.length === 4 && !isNaN(year)) {
             return `${year}-${month}-${day}`; 
        }
      }
    }

    // TRƯỜNG HỢP 2: Dạng Date chuẩn của Excel (Thư viện tự convert ra Object Date)
    let d = new Date(cellValue);
    if (!isNaN(d.getTime())) {
      // Xử lý múi giờ: Nếu giờ >= 22h, cộng thêm để tránh bị lùi ngày khi lưu
      if (d.getHours() >= 22) {
        d.setHours(d.getHours() + 3); 
      }

      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }

    return textVal; // Trả về nguyên bản nếu không xử lý được
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        // cellDates: true giúp thư viện tự nhận diện các ô kiểu Date trong Excel
        const wb = XLSX.read(bstr, { type: 'binary', cellDates: true });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rawData = XLSX.utils.sheet_to_json(ws, { header: "A" });
        
        const initialRows = rawData.slice(3).filter(row => row.Q);
        
        const finalData = initialRows.map(row => ({
            so: String(row.C || ""),
            ngay: formatExcelDate(row.D),         // Chuẩn hóa cột D
            no: String(row.E || ""),
            co: String(row.F || ""),
            ma_lh: String(row.I || ""),
            ten_lh: String(row.L || ""),
            chung_tu: String(row.M || ""),
            hai_quan: String(row.O || ""),
            ma_kt: String(row.Q || ""),
            ten_hang: String(row.S || ""),
            dvt: String(row.T || ""),
            sl_yc: parseFloat(row.U) || 0,
            sl_thuc: parseFloat(row.V) || 0,
            don_gia: parseFloat(row.W) || 0,
            thanh_tien: parseFloat(row.X) || 0,
            so_hd: String(row.Z || ""),
            ngay_hd: formatExcelDate(row.AA),    // Chuẩn hóa cột AA
            ncc: String(row.AB || "")
        }));

        if (window.confirm(`Xác nhận Import ${finalData.length} dòng?`)) {
          setLoading(true);
          let successCount = 0;
          console.log("%c--- BẮT ĐẦU IMPORT ---", "color: #10b981; font-weight: bold;");

          for (const [index, item] of finalData.entries()) {
            const res = await fetch(API_URL, { 
              method: 'POST', 
              headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN }, 
              body: JSON.stringify(item) 
            });

            if (res.ok) {
              successCount++;
              console.log(`[Dòng ${index + 1}] Thành công: ${item.ma_kt} | Ngày: ${item.ngay_hd}`);
            } else {
              const errTxt = await res.text();
              console.error(`Lỗi dòng ${index + 1}:`, errTxt);
            }
          }
          alert(`Đã import thành công ${successCount}/${finalData.length} dòng.`);
          fetchData();
        }
      } catch (err) { 
        alert("Lỗi xử lý file Excel!"); 
      }
      finally { 
        setLoading(false); 
        fileInputRef.current.value = ""; 
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleEdit = (item) => { setFormData({ ...item }); setIsModalOpen(true); };
  
  const handleDelete = async (e, name) => {
    e.stopPropagation();
    if (!window.confirm("Xóa dòng này?")) return;
    setLoading(true);
    try {
      await fetch(`${API_URL}/${name}`, { method: 'DELETE', headers: { 'Authorization': TOKEN } });
      fetchData();
    } catch (err) { alert("Lỗi!"); }
    finally { setLoading(false); }
  };

  const handleSaveManual = async (e) => {
    e.preventDefault();
    setLoading(true);
    const isUpdate = !!formData.name;
    try {
      const response = await fetch(isUpdate ? `${API_URL}/${formData.name}` : API_URL, {
        method: isUpdate ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN },
        body: JSON.stringify(formData)
      });
      if (response.ok) { setIsModalOpen(false); fetchData(); }
    } catch (err) { alert("Lỗi!"); }
    finally { setLoading(false); }
  };

  const filteredData = useMemo(() => {
    return dataList.filter(item =>
      (item.ma_kt || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.ten_hang || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [dataList, searchTerm]);

  const currentTableData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [currentPage, filteredData]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  return (
    <div className="bg-white rounded-lg shadow-2xl border-2 border-slate-400 flex flex-col h-[85vh] relative text-slate-900 font-sans">
      <div className="bg-slate-800 px-6 py-4 border-b-4 border-emerald-500 flex justify-between items-center">
        <h2 className="text-white font-black uppercase text-sm">Quản lý Nhập Xuất Vật Tư</h2>
        <div className="flex gap-3">
          <input 
            type="text" placeholder="Tìm kiếm..."
            className="px-4 py-1.5 rounded border-2 border-slate-500 bg-slate-100 text-xs w-64 outline-none"
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button onClick={fetchData} className="bg-emerald-500 text-white font-bold py-1.5 px-4 rounded text-xs">Làm mới</button>
        </div>
      </div>

      <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".xlsx, .xls" className="hidden" />

      <div className="overflow-auto flex-grow relative border-t border-slate-300">
        <table className="w-[2800px] border-collapse table-fixed">
          <thead className="sticky top-0 z-10 bg-slate-200">
            <tr className="text-slate-800 text-[10px] font-black uppercase border-b-2 border-slate-400">
              {columnHeaders.map((col, i) => (
                <th key={i} className={`p-2 border-r border-slate-400 ${col.width} text-center`}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="text-[12px]">
            {currentTableData.map((item, idx) => (
              <tr key={idx} onClick={() => handleEdit(item)} className="hover:bg-blue-50 even:bg-slate-50 border-b border-slate-200 cursor-pointer">
                <td className="p-2 border-r text-center">{item.so}</td>
                <td className="p-2 border-r text-center">{item.ngay}</td>
                <td className="p-2 border-r text-center">{item.no}</td>
                <td className="p-2 border-r text-center">{item.co}</td>
                <td className="p-2 border-r text-center">{item.ma_lh}</td>
                <td className="p-2 border-r truncate">{item.ten_lh}</td>
                <td className="p-2 border-r text-center">{item.chung_tu}</td>
                <td className="p-2 border-r">{item.hai_quan}</td>
                <td className="p-2 border-r font-bold text-blue-700 text-center">{item.ma_kt}</td>
                <td className="p-2 border-r truncate">{item.ten_hang}</td>
                <td className="p-2 border-r text-center font-bold text-orange-600 bg-orange-50">{item.dvt}</td>
                <td className="p-2 border-r text-right">{Number(item.sl_yc || 0).toLocaleString()}</td>
                <td className="p-2 border-r text-right font-black text-emerald-700 bg-emerald-50/20">{Number(item.sl_thuc || 0).toLocaleString()}</td>
                <td className="p-2 border-r text-right">{Number(item.don_gia || 0).toLocaleString()}</td>
                <td className="p-2 border-r text-right font-bold text-blue-600">{Number(item.thanh_tien || 0).toLocaleString()}</td>
                <td className="p-2 border-r text-center font-bold">{item.so_hd}</td>
                <td className="p-2 border-r text-center italic">{item.ngay_hd}</td>
                <td className="p-2 border-r truncate">{item.ncc}</td>
                <td className="p-2 text-center" onClick={(e) => e.stopPropagation()}>
                  <button onClick={(e) => handleDelete(e, item.name)} className="bg-red-100 text-red-600 px-2 py-1 rounded text-[10px] font-black">Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-slate-100 px-6 py-2 border-t-2 border-slate-300 flex justify-between items-center text-[11px] font-bold">
        <div>Trang {currentPage} / {totalPages}</div>
        <div className="flex gap-2">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="px-3 py-1 border rounded bg-white">Trước</button>
          <button disabled={currentPage >= totalPages} onClick={() => setCurrentPage(p => p + 1)} className="px-3 py-1 border rounded bg-white">Sau</button>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[95vh] flex flex-col border-t-8 border-emerald-600">
            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
              <h3 className="font-black text-slate-800 uppercase text-sm">Thông tin vật tư</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 font-bold text-xl">✕</button>
            </div>
            <form onSubmit={handleSaveManual} className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-4 gap-4">
              <Field label="Số (C)" value={formData.so} onChange={v => setFormData({...formData, so: v})} />
              <Field label="Ngày (D)" type="date" value={formData.ngay} onChange={v => setFormData({...formData, ngay: v})} />
              <Field label="Mã kế toán (Q)" value={formData.ma_kt} onChange={v => setFormData({...formData, ma_kt: v})} required />
              <Field label="Tên hàng (S)" value={formData.ten_hang} onChange={v => setFormData({...formData, ten_hang: v})} />
              <Field label="Ngày hóa đơn (AA)" type="date" value={formData.ngay_hd} onChange={v => setFormData({...formData, ngay_hd: v})} />
              <div className="md:col-span-4 flex justify-end gap-3 mt-6 border-t pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 bg-slate-100 rounded-lg">Hủy</button>
                <button type="submit" className="px-10 py-2 bg-emerald-600 text-white font-black rounded-lg uppercase">Lưu dữ liệu</button>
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
      type={type} required={required}
      className="border-2 border-slate-200 rounded p-2 text-xs outline-none bg-white"
      value={value || ''} onChange={e => onChange(e.target.value)}
    />
  </div>
);

export default NhapXuatVatTu;