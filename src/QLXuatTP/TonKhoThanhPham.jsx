import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef, useMemo } from 'react';
import * as XLSX from 'xlsx';

const TonKhoThanhPham = forwardRef((props, ref) => {
  // --- STATE CHUNG ---
  const [dataListA, setDataListA] = useState([]);
  const [dataListB, setDataListB] = useState([]);
  const [searchTermA, setSearchTermA] = useState('');
  const [loadingA, setLoadingA] = useState(false);
  const [loadingB, setLoadingB] = useState(false);
  
  // --- PHÂN TRANG ---
  const [currentPageA, setCurrentPageA] = useState(1);
  const [currentPageB, setCurrentPageB] = useState(1);
  const itemsPerPage = 100;

  // --- STATE MODAL KHỐI A (Thành phẩm) ---
  const [isModalOpenA, setIsModalOpenA] = useState(false);
  const [formDataA, setFormDataA] = useState({ 
    name: '', // Phân biệt Thêm/Sửa
    ma_hang: '', mat_hang: '', dvt: '', cuoi_ky: '' 
  });

  // --- STATE MODAL KHỐI B (Tồn dở dang) ---
  const [isModalOpenB, setIsModalOpenB] = useState(false);
  const [formDataB, setFormDataB] = useState({ ma_kt: '', so_ton: '' });

  const fileInputRefA = useRef(null);
  const fileInputRefB = useRef(null);

  const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
  const API_A = "https://apps.htmp.vn:444/api/resource/Quan ly ton kho thanh pham";
  const API_B = "https://apps.htmp.vn:444/api/resource/Quan ly ton doi dang nvl";

  useEffect(() => {
    fetchDataA();
    fetchDataB();
  }, []);

  useEffect(() => { setCurrentPageA(1); }, [searchTermA]);

  const fetchDataA = async () => {
    setLoadingA(true);
    try {
      const res = await fetch(`${API_A}?fields=["*"]&limit_page_length=9999`, {
        headers: { 'Authorization': TOKEN }
      });
      const result = await res.json();
      if (result.data) setDataListA(result.data);
    } catch (err) { console.error(err); }
    finally { setLoadingA(false); }
  };

  const fetchDataB = async () => {
    setLoadingB(true);
    try {
      const res = await fetch(`${API_B}?fields=["name","ma_kt","so_ton"]&limit_page_length=9999&order_by=creation desc`, {
        headers: { 'Authorization': TOKEN }
      });
      const result = await res.json();
      if (result.data) setDataListB(result.data);
    } catch (err) { console.error(err); }
    finally { setLoadingB(false); }
  };

  // --- EXPOSE LỆNH CHO MAIN ---
  useImperativeHandle(ref, () => ({
    triggerFileInput: () => fileInputRefA.current?.click(),
    triggerAddNew: () => {
      setFormDataA({ name: '', ma_hang: '', mat_hang: '', dvt: '', cuoi_ky: '' });
      setIsModalOpenA(true);
    }
  }));

  // --- LOGIC SỬA/XÓA KHỐI A ---
  const handleEditA = (item) => {
    setFormDataA({ ...item });
    setIsModalOpenA(true);
  };

  const handleDeleteA = async (e, name) => {
    e.stopPropagation(); // Ngăn click vào hàng để mở Modal sửa
    if (!window.confirm("Xác nhận xóa thành phẩm này khỏi kho?")) return;
    setLoadingA(true);
    try {
      const response = await fetch(`${API_A}/${name}`, {
        method: 'DELETE',
        headers: { 'Authorization': TOKEN }
      });
      if (response.ok) {
        alert("Đã xóa thành công!");
        fetchDataA();
      }
    } catch (err) { alert("Lỗi khi xóa!"); }
    finally { setLoadingA(false); }
  };

  // --- XỬ LÝ LƯU KHỐI A ---
  const handleSaveManualA = async (e) => {
    e.preventDefault();
    setLoadingA(true);
    const isUpdate = !!formDataA.name;
    const url = isUpdate ? `${API_A}/${formDataA.name}` : API_A;
    const method = isUpdate ? 'PUT' : 'POST';

    try {
      await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN },
        body: JSON.stringify({ ...formDataA, cuoi_ky: parseFloat(formDataA.cuoi_ky) || 0 })
      });
      alert(isUpdate ? "Cập nhật thành công!" : "Thêm mới thành công!");
      setIsModalOpenA(false);
      fetchDataA();
    } catch (err) { alert("Lỗi lưu dữ liệu!"); }
    finally { setLoadingA(false); }
  };

  // --- XỬ LÝ LƯU THỦ CÔNG KHỐI B (GIỮ NGUYÊN) ---
  const handleSaveManualB = async (e) => {
    e.preventDefault();
    if (!formDataB.ma_kt || !formDataB.so_ton) return alert("Nhập đủ tin!");
    setLoadingB(true);
    try {
      await fetch(API_B, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN },
        body: JSON.stringify({ ma_kt: formDataB.ma_kt.trim(), so_ton: parseFloat(formDataB.so_ton) })
      });
      alert("Dở dang đã được thêm!");
      setIsModalOpenB(false);
      setFormDataB({ ma_kt: '', so_ton: '' });
      fetchDataB();
    } catch (err) { alert("Lỗi lưu B"); }
    finally { setLoadingB(false); }
  };

  // --- LOGIC HIỂN THỊ ---
  const filteredDataA = useMemo(() => {
    return dataListA.filter(item =>
      (item.ma_hang || "").toLowerCase().includes(searchTermA.toLowerCase()) ||
      (item.mat_hang || "").toLowerCase().includes(searchTermA.toLowerCase())
    );
  }, [dataListA, searchTermA]);

  const currentTableDataA = useMemo(() => {
    const start = (currentPageA - 1) * itemsPerPage;
    return filteredDataA.slice(start, start + itemsPerPage);
  }, [currentPageA, filteredDataA]);

  const currentTableDataB = useMemo(() => {
    const start = (currentPageB - 1) * itemsPerPage;
    return dataListB.slice(start, start + itemsPerPage);
  }, [currentPageB, dataListB]);

  const totalPagesA = Math.ceil(filteredDataA.length / itemsPerPage);
  const totalPagesB = Math.ceil(dataListB.length / itemsPerPage);

  const handleFileUploadA = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rawData = XLSX.utils.sheet_to_json(ws, { header: "A" });
        const finalData = rawData.slice(9).filter(row => row.A).map(row => ({
          ma_hang: String(row.A || "").trim(),
          mat_hang: String(row.B || "").trim(),
          dvt: String(row.C || "").trim(),
          cuoi_ky: parseFloat(row.D) || 0
        }));
        if (window.confirm(`Import ${finalData.length} dòng vào Khối A?`)) {
          setLoadingA(true);
          for (const item of finalData) {
            await fetch(API_A, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN }, body: JSON.stringify(item) });
          }
          alert("Import thành công!"); fetchDataA();
        }
      } catch (err) { alert("Lỗi file A"); }
      finally { setLoadingA(false); fileInputRefA.current.value = ""; }
    };
    reader.readAsBinaryString(file);
  };

  const handleFileUploadB = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rawData = XLSX.utils.sheet_to_json(ws, { header: "A" });
        const finalData = rawData.slice(1).filter(row => row.A).map(row => ({
          ma_kt: String(row.A || "").trim(),
          so_ton: parseFloat(row.B) || 0
        }));
        if (window.confirm(`Xác nhận Import ${finalData.length} dòng vào Khối B?`)) {
          setLoadingB(true);
          for (const item of finalData) {
            await fetch(API_B, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': TOKEN }, body: JSON.stringify(item) });
          }
          alert("Import thành công!"); fetchDataB();
        }
      } catch (err) { alert("Lỗi file B"); }
      finally { setLoadingB(false); fileInputRefB.current.value = ""; }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="flex flex-row gap-4 h-[85vh] w-full font-sans bg-slate-100 relative text-slate-900">
      
      {/* KHỐI A: CHIẾM 2/3 */}
      <div className="flex-[2] bg-white rounded-lg shadow-2xl border-2 border-slate-400 flex flex-col overflow-hidden">
        <div className="bg-slate-700 px-6 py-4 border-b-4 border-blue-500 flex justify-between items-center text-white">
          <h2 className="font-black uppercase text-sm tracking-tighter">TỒN KHO THÀNH PHẨM (KHỐI A)</h2>
          <div className="flex gap-2">
            <input 
              type="text" placeholder="Tìm mã/tên..."
              className="px-4 py-1.5 rounded border-2 border-slate-500 bg-slate-50 text-xs w-64 text-slate-800 focus:outline-none"
              value={searchTermA} onChange={(e) => setSearchTermA(e.target.value)}
            />
            <button onClick={fetchDataA} className="bg-blue-500 hover:bg-blue-600 font-bold py-1.5 px-4 rounded text-xs transition-all">LÀM MỚI</button>
          </div>
        </div>
        <input type="file" ref={fileInputRefA} onChange={handleFileUploadA} accept=".xlsx, .xls" className="hidden" />
        <div className="overflow-auto flex-grow">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-200">
              <tr className="text-slate-800 text-[11px] font-black uppercase border-b-2 border-slate-400">
                <th className="p-3 border-r border-slate-300 w-40">Mã hàng</th>
                <th className="p-3 border-r border-slate-300 text-left">Mặt hàng</th>
                <th className="p-3 border-r border-slate-300 text-center w-24">ĐVT</th>
                <th className="p-3 text-right w-40 bg-blue-50">Cuối kỳ</th>
                <th className="p-3 text-center w-16 bg-red-50 text-red-700">Xóa</th>
              </tr>
            </thead>
            <tbody className="text-[13px]">
              {currentTableDataA.map((item, idx) => (
                <tr key={idx} onClick={() => handleEditA(item)} className="hover:bg-blue-50 even:bg-slate-50 border-b border-slate-200 cursor-pointer">
                  <td className="p-2 border-r border-slate-200 font-bold text-blue-800 text-center">{item.ma_hang}</td>
                  <td className="p-2 border-r border-slate-200 font-medium">{item.mat_hang}</td>
                  <td className="p-2 border-r border-slate-200 text-center">{item.dvt}</td>
                  <td className="p-2 text-right font-black text-blue-700">{Number(item.cuoi_ky || 0).toLocaleString()}</td>
                  <td className="p-2 text-center">
                    <button onClick={(e) => handleDeleteA(e, item.name)} className="bg-red-100 text-red-600 hover:bg-red-600 hover:text-white px-2 py-0.5 rounded text-[10px] font-black">XÓA</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-slate-200 px-4 py-2 flex justify-between items-center text-[10px] font-black">
          <span>{filteredDataA.length} MẶT HÀNG</span>
          <div className="flex gap-2">
            <button disabled={currentPageA === 1} onClick={() => setCurrentPageA(p => p - 1)} className="px-2 py-1 bg-white rounded border border-slate-400">TRƯỚC</button>
            <span className="py-1">TRANG {currentPageA}/{totalPagesA || 1}</span>
            <button disabled={currentPageA >= totalPagesA} onClick={() => setCurrentPageA(p => p + 1)} className="px-2 py-1 bg-white rounded border border-slate-400">SAU</button>
          </div>
        </div>
      </div>

      {/* KHỐI B (GIỮ NGUYÊN) */}
      <div className="flex-1 bg-white rounded-lg shadow-2xl border-2 border-slate-400 flex flex-col overflow-hidden">
        <div className="bg-slate-800 px-4 py-3 border-b-4 border-orange-500 flex justify-between items-center text-white">
          <h2 className="font-black uppercase text-xs tracking-tighter">TỒN DỞ DANG (KHỐI B)</h2>
          <div className="flex gap-1">
            <button onClick={() => setIsModalOpenB(true)} className="bg-emerald-600 hover:bg-emerald-700 font-bold p-1 px-3 rounded text-[9px] uppercase">+ THÊM</button>
            <button onClick={() => fileInputRefB.current.click()} className="bg-orange-500 hover:bg-orange-600 font-bold p-1 px-3 rounded text-[9px] uppercase">IMPORT</button>
          </div>
        </div>
        <input type="file" ref={fileInputRefB} onChange={handleFileUploadB} accept=".xlsx, .xls" className="hidden" />
        <div className="overflow-auto flex-grow bg-orange-50/10">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-100 text-slate-700">
              <tr className="text-[10px] font-black uppercase border-b border-slate-300">
                <th className="p-2 border-r border-slate-300 text-center">Mã kế toán</th>
                <th className="p-2 text-right">Số lượng tồn</th>
              </tr>
            </thead>
            <tbody className="text-[12px]">
              {currentTableDataB.map((item, idx) => (
                <tr key={idx} className="hover:bg-orange-50 border-b border-slate-200">
                  <td className="p-2 border-r border-slate-200 font-mono font-bold text-center text-slate-700">{item.ma_kt}</td>
                  <td className="p-2 text-right font-black text-orange-700">{Number(item.so_ton || 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-orange-100 px-4 py-2 flex justify-between items-center text-[10px] font-black">
          <span>{dataListB.length} DÒNG</span>
          <div className="flex gap-1">
            <button disabled={currentPageB === 1} onClick={() => setCurrentPageB(p => p - 1)} className="px-2 py-0.5 bg-white rounded border border-orange-300 text-orange-700">‹</button>
            <button disabled={currentPageB >= totalPagesB} onClick={() => setCurrentPageB(p => p + 1)} className="px-2 py-0.5 bg-white rounded border border-orange-300 text-orange-700">›</button>
          </div>
        </div>
      </div>

      {/* MODAL KHỐI A (Thêm/Sửa) */}
      {isModalOpenA && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md border-t-8 border-blue-600 p-6 animate-in zoom-in duration-200">
            <h3 className="text-slate-800 font-black uppercase text-sm mb-4 text-center">
                {formDataA.name ? "Chỉnh sửa thành phẩm" : "Thêm thành phẩm thủ công"}
            </h3>
            <form onSubmit={handleSaveManualA} className="flex flex-col gap-3">
              <Field label="Mã hàng" value={formDataA.ma_hang} onChange={v => setFormDataA({...formDataA, ma_hang: v})} required />
              <Field label="Mặt hàng" value={formDataA.mat_hang} onChange={v => setFormDataA({...formDataA, mat_hang: v})} required />
              <Field label="Đơn vị tính" value={formDataA.dvt} onChange={v => setFormDataA({...formDataA, dvt: v})} required />
              <Field label="Số lượng cuối kỳ" type="number" value={formDataA.cuoi_ky} onChange={v => setFormDataA({...formDataA, cuoi_ky: v})} required />
              <div className="flex gap-2 mt-4">
                <button type="button" onClick={() => setIsModalOpenA(false)} className="flex-1 bg-slate-100 text-slate-600 font-bold py-2 rounded text-xs uppercase">Hủy</button>
                <button type="submit" disabled={loadingA} className="flex-[2] bg-blue-600 text-white font-black py-2 rounded shadow-lg text-xs uppercase transition-all active:scale-95">
                  {formDataA.name ? "Cập nhật" : "Lưu Thành Phẩm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KHỐI B (Giữ nguyên) */}
      {isModalOpenB && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-80 border-t-8 border-emerald-600 p-6 animate-in zoom-in duration-200">
            <h3 className="text-slate-800 font-black uppercase text-sm mb-4 text-center">Thêm Tồn Dở Dang</h3>
            <form onSubmit={handleSaveManualB} className="flex flex-col gap-4">
              <Field label="Mã Kế Toán NL" value={formDataB.ma_kt} onChange={v => setFormDataB({...formDataB, ma_kt: v})} required />
              <Field label="Số Lượng Tồn" type="number" value={formDataB.so_ton} onChange={v => setFormDataB({...formDataB, so_ton: v})} required />
              <div className="flex gap-2 mt-2">
                <button type="button" onClick={() => setIsModalOpenB(false)} className="flex-1 bg-slate-100 text-slate-600 font-bold py-2 rounded text-xs uppercase">Hủy</button>
                <button type="submit" disabled={loadingB} className="flex-[2] bg-emerald-600 text-white font-black py-2 rounded shadow-lg text-xs uppercase">Lưu Dở Dang</button>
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
    <label className="text-[10px] font-bold text-slate-500 uppercase">{label}</label>
    <input 
      type={type} required={required} step="any"
      className="border-2 border-slate-200 rounded p-2 text-xs focus:border-blue-500 outline-none font-medium"
      value={value} onChange={e => onChange(e.target.value)}
    />
  </div>
);

export default TonKhoThanhPham;