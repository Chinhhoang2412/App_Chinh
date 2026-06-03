import React, { useState, useEffect, useRef } from 'react';

// --- COMPONENT HIỂN THỊ ẢNH BẢO MẬT (DÙNG CHO PREVIEW ẢNH CŨ KHI SỬA) ---
const SecureImage = ({ path, token, label, heightClass = "h-full" }) => {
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
        const res = await fetch(fullUrl, { headers: { 'Authorization': token } });
        if (res.ok) {
          const blob = await res.blob();
          setImgSrc(URL.createObjectURL(blob));
        }
      } catch (e) { console.error("Lỗi tải ảnh", e); }
    };
    fetchImg();
    return () => { if (imgSrc) URL.revokeObjectURL(imgSrc); };
  }, [path, token]);

  return (
    <div className="w-full h-full flex flex-col">
      {label && <p className="text-[10px] font-bold text-slate-500 uppercase px-1 mb-1">{label}</p>}
      {path ? (
        imgSrc ? <img src={imgSrc} className={`w-full object-cover rounded-lg border border-slate-200 shadow-sm ${heightClass}`} alt={label} /> 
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

export default function ModelThemMoi({ 
  isOpen, onClose, modalTitle, formData, setFormData, onSubmit, isSaving, frappeToken, baseFrappeUrl
}) {
  const [suggestedProducts, setSuggestedProducts] = useState([]);
  const [showProductSuggestions, setShowProductSuggestions] = useState(false);
  const [isSearchingProduct, setIsSearchingProduct] = useState(false);

  const [suggestedCustomers, setSuggestedCustomers] = useState([]);
  const [showCustomerSuggestions, setShowCustomerSuggestions] = useState(false);
  const [isSearchingCustomer, setIsSearchingCustomer] = useState(false);

  const [suggestedMachines, setSuggestedMachines] = useState([]);
  const [showMachineSuggestions, setShowMachineSuggestions] = useState(false);
  const [isSearchingMachine, setIsSearchingMachine] = useState(false);

  const [suggestedVanDe, setSuggestedVanDe] = useState([]);
  const [showVanDeSuggestions, setShowVanDeSuggestions] = useState(false);
  const [isSearchingVanDe, setIsSearchingVanDe] = useState(false);

  const [localImagePreview, setLocalImagePreview] = useState(null);

  // --- REFS ĐỂ XỬ LÝ DEBOUNCE (CHỐNG SPAM API) ---
  const typingTimeoutMaSpRef = useRef(null);
  const typingTimeoutKhachHangRef = useRef(null);
  const typingTimeoutSoMayRef = useRef(null);
  const typingTimeoutVanDeRef = useRef(null);

useEffect(() => {
    // Chỉ reset preview khi form bắt đầu MỞ lên
    if (isOpen) {
      setLocalImagePreview(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmitForm = (e) => {
    e.preventDefault();
    onSubmit();
  };

  const handlePaste = (e) => {
    const items = (e.clipboardData || e.originalEvent.clipboardData).items;
    for (let index in items) {
      const item = items[index];
      if (item.kind === 'file' && item.type.includes('image/')) {
        const blob = item.getAsFile();
        setFormData({ ...formData, raw_file_anh: blob }); 
        setLocalImagePreview(URL.createObjectURL(blob));
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFormData({ ...formData, raw_file_anh: file });
      setLocalImagePreview(URL.createObjectURL(file));
    }
  };

  const handleMaSpChange = (e) => {
    const val = e.target.value; 
    setFormData({ ...formData, ma_sp: val });

    if (typingTimeoutMaSpRef.current) clearTimeout(typingTimeoutMaSpRef.current);

    if (val.trim().length >= 2) {
      setShowProductSuggestions(true); 
      setIsSearchingProduct(true);
      
      typingTimeoutMaSpRef.current = setTimeout(async () => {
        try {
          const safeUrl = `${baseFrappeUrl}/api/resource/${encodeURIComponent("QL - Ma hang")}?filters=${encodeURIComponent(JSON.stringify([["name", "like", `%${val}%`]]))}&fields=${encodeURIComponent(JSON.stringify(["name"]))}&limit_page_length=10`;
          const res = await fetch(safeUrl, { headers: { 'Authorization': frappeToken }});
          const data = await res.json();
          setSuggestedProducts(data?.data || []);
        } catch (err) { console.error(err); } finally { setIsSearchingProduct(false); }
      }, 400); 
    } else { 
      setShowProductSuggestions(false); 
      setSuggestedProducts([]); 
    }
  };

  const handleKhachHangChange = (e) => {
    const val = e.target.value; 
    setFormData({ ...formData, khach_hang: val });

    if (typingTimeoutKhachHangRef.current) clearTimeout(typingTimeoutKhachHangRef.current);

    if (val.trim().length >= 2) {
      setShowCustomerSuggestions(true); 
      setIsSearchingCustomer(true);

      typingTimeoutKhachHangRef.current = setTimeout(async () => {
        try {
          // --- THAY ĐỔI TẠI ĐÂY ---: Cập nhật Doctype "QL KH Claim" và trường "khach_hang"
          const safeUrl = `${baseFrappeUrl}/api/resource/${encodeURIComponent("QL KH Claim")}?filters=${encodeURIComponent(JSON.stringify([["khach_hang", "like", `%${val}%`]]))}&fields=${encodeURIComponent(JSON.stringify(["name", "khach_hang"]))}&limit_page_length=10`;
          const res = await fetch(safeUrl, { headers: { 'Authorization': frappeToken }});
          const data = await res.json();
          setSuggestedCustomers(data?.data || []);
        } catch (err) { console.error(err); } finally { setIsSearchingCustomer(false); }
      }, 400);
    } else { 
      setShowCustomerSuggestions(false); 
      setSuggestedCustomers([]); 
    }
  };

  const handleSoMayChange = (e) => {
    const val = e.target.value; 
    setFormData({ ...formData, so_may: val });

    if (typingTimeoutSoMayRef.current) clearTimeout(typingTimeoutSoMayRef.current);

    if (val.trim().length >= 1) { 
      setShowMachineSuggestions(true); 
      setIsSearchingMachine(true);

      typingTimeoutSoMayRef.current = setTimeout(async () => {
        try {
          const safeUrl = `${baseFrappeUrl}/api/resource/${encodeURIComponent("May duc hs")}?filters=${encodeURIComponent(JSON.stringify([["name", "like", `%${val}%`]]))}&fields=${encodeURIComponent(JSON.stringify(["name"]))}&limit_page_length=10`;
          const res = await fetch(safeUrl, { headers: { 'Authorization': frappeToken }});
          const data = await res.json();
          setSuggestedMachines(data?.data || []);
        } catch (err) { console.error(err); } finally { setIsSearchingMachine(false); }
      }, 400);
    } else { 
      setShowMachineSuggestions(false); 
      setSuggestedMachines([]); 
    }
  };

  const handleVanDeChange = (e) => {
    const val = e.target.value; 
    setFormData({ ...formData, van_de_ng: val });

    if (typingTimeoutVanDeRef.current) clearTimeout(typingTimeoutVanDeRef.current);

    if (val.trim().length >= 2) { 
      setShowVanDeSuggestions(true); 
      setIsSearchingVanDe(true);

      typingTimeoutVanDeRef.current = setTimeout(async () => {
        try {
          const safeUrl = `${baseFrappeUrl}/api/resource/${encodeURIComponent("QL Van de NG Claim")}?filters=${encodeURIComponent(JSON.stringify([["name", "like", `%${val}%`]]))}&fields=${encodeURIComponent(JSON.stringify(["name"]))}&limit_page_length=10`;
          const res = await fetch(safeUrl, { headers: { 'Authorization': frappeToken }});
          const data = await res.json();
          setSuggestedVanDe(data?.data || []);
        } catch (err) { console.error(err); } finally { setIsSearchingVanDe(false); }
      }, 400);
    } else { 
      setShowVanDeSuggestions(false); 
      setSuggestedVanDe([]); 
    }
  };

  return (
    <div className="fixed inset-0 z-[99999] bg-[#0f172c]/60 flex items-center justify-center">
      <div className="bg-white w-[95%] max-w-[800px] max-h-[90vh] rounded-[24px] p-[30px] box-border flex flex-col shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]" onPaste={handlePaste}>
        
        <div className="flex justify-between items-center mb-[15px] pb-[10px] border-b border-[#e2e8f0]">
          <div className="text-[20px] font-bold text-[#2563eb]">
            <i className="fa-solid fa-folder-plus"></i> {modalTitle}
          </div>
          <span onClick={onClose} className="text-[28px] cursor-pointer text-[#64748b] font-light hover:text-black">&times;</span>
        </div>
        
        <form onSubmit={handleSubmitForm} className="flex gap-[20px] overflow-y-auto max-h-[70vh] p-1.5 text-left">
          
          {/* KHU VỰC NHẬP TEXT */}
          <div className="flex-1 grid grid-cols-2 gap-[15px] content-start">
            <div className="flex flex-col relative">
              <label className="text-[13px] font-semibold mb-1.5 text-[#475569]">Mã sản phẩm (*)</label>
              <input type="text" required className="border-1.5 border-[#cbd5e1] p-[10px_12px] rounded-[8px] text-[14px] outline-none bg-[#f8fafc] focus:border-[#2563eb]" placeholder="Nhập mã sản phẩm..." value={formData.ma_sp} onChange={handleMaSpChange} autoComplete="off"/>
              {showProductSuggestions && (
                <div className="absolute top-[100%] left-0 w-full bg-white border border-[#cbd5e1] rounded-[8px] mt-1 shadow-lg z-[100] max-h-[150px] overflow-y-auto">
                  {isSearchingProduct ? ( <div className="p-2 text-[13px] text-[#64748b] text-center italic">Đang tìm...</div> ) 
                  : suggestedProducts.length > 0 ? (
                    suggestedProducts.map((prod, idx) => ( <div key={idx} onClick={() => { setFormData({ ...formData, ma_sp: prod.name }); setShowProductSuggestions(false); }} className="p-[8px_12px] border-b border-[#f1f5f9] cursor-pointer hover:bg-[#eff6ff] text-[13px] font-bold text-[#1e293b]">{prod.name}</div> ))
                  ) : ( <div className="p-2 text-[13px] text-[#ef4444] text-center">Không tìm thấy!</div> )}
                </div>
              )}
            </div>
            
            <div className="flex flex-col">
              <label className="text-[13px] font-semibold mb-1.5 text-[#475569]">Ngày phát hiện (*)</label>
              <input type="date" required className="border-1.5 border-[#cbd5e1] p-[10px_12px] rounded-[8px] text-[14px] outline-none bg-[#f8fafc] focus:border-[#2563eb]" value={formData.ngay} onChange={(e) => setFormData({...formData, ngay: e.target.value})} />
            </div>
            
            <div className="flex flex-col">
              <label className="text-[13px] font-semibold mb-1.5 text-[#475569]">Loại Claim (*)</label>
              <select className="border-1.5 border-[#cbd5e1] p-[10px_12px] rounded-[8px] text-[14px] outline-none bg-[#f8fafc] focus:border-[#2563eb]" value={formData.loai_ng} onChange={(e) => setFormData({...formData, loai_ng: e.target.value})}>
                <option value="QC Claim">QC CLAIM</option>
                    <option value="KH Claim">KH CLAIM</option>
              </select>
            </div>
            
            <div className="flex flex-col">
              <label className="text-[13px] font-semibold mb-1.5 text-[#475569]">Phân loại lỗi (*)</label>
              <select className="border-1.5 border-[#cbd5e1] p-[10px_12px] rounded-[8px] text-[14px] outline-none bg-[#f8fafc] focus:border-[#2563eb]" value={formData.loai || 'Inform'} onChange={(e) => setFormData({...formData, loai: e.target.value})}>
                <option value="Inform">Inform</option>
                <option value="Claim card">Claim card</option>
                <option value="Claim up">Claim up</option>
                <option value="TTCL">TTCL</option>
              </select>
            </div>
            
            <div className="flex flex-col">
              <label className="text-[13px] font-semibold mb-1.5 text-[#475569]">Công đoạn (*)</label>
              <select className="border-1.5 border-[#cbd5e1] p-[10px_12px] rounded-[8px] text-[14px] outline-none bg-[#f8fafc] focus:border-[#2563eb]" value={formData.cong_doan || 'Ép Injection'} onChange={(e) => setFormData({...formData, cong_doan: e.target.value})}>
                <option value="Ép Injection">Ép Injection</option>
                <option value="Packing">Packing</option>
                <option value="Hot Stamping">Hot Stamping</option>
                <option value="In Printing">In Printing</option>
                <option value="Lắp ráp Assemble">Lắp ráp Assemble</option>
                <option value="Protection film">Protection film</option>
                <option value="Chung Commont">Chung Commont</option>
                <option value="Laser">Laser</option>
                <option value="Sơn Painting">Sơn Painting</option>
                <option value="OQC">OQC</option>
                <option value="Kiểm 100%">Kiểm 100%</option>
                <option value="Shot cuối">Shot cuối</option>
                <option value="Dừng chạy máy">Dừng chạy máy</option>
                <option value="Kho 33">Kho 33</option>
                <option value="PQC">PQC</option>
              </select>
            </div>

            <div className="flex flex-col">
              <label className="text-[13px] font-semibold mb-1.5 text-[#475569]">Ca làm việc (*)</label>
              <select className="border-1.5 border-[#cbd5e1] p-[10px_12px] rounded-[8px] text-[14px] outline-none bg-[#f8fafc] focus:border-[#2563eb]" value={formData.ca_lv || 'Ca X'} onChange={(e) => setFormData({...formData, ca_lv: e.target.value})}>
                <option value="Ca X">Ca X</option>
                <option value="Ca Y">Ca Y</option>
              </select>
            </div>
            
            <div className="flex flex-col relative">
              <label className="text-[13px] font-semibold mb-1.5 text-[#475569]">Khách hàng</label>
              <input type="text" className="border-1.5 border-[#cbd5e1] p-[10px_12px] rounded-[8px] text-[14px] outline-none bg-[#f8fafc] focus:border-[#2563eb]" placeholder="Tìm khách hàng..." value={formData.khach_hang} onChange={handleKhachHangChange} autoComplete="off"/>
              {showCustomerSuggestions && (
                <div className="absolute top-[100%] left-0 w-full bg-white border border-[#cbd5e1] rounded-[8px] mt-1 shadow-lg z-[100] max-h-[150px] overflow-y-auto">
                  {isSearchingCustomer ? ( <div className="p-2 text-[13px] text-[#64748b] text-center italic">Đang tìm...</div> ) 
                  : suggestedCustomers.length > 0 ? (
                    // --- THAY ĐỔI TẠI ĐÂY ---: Sử dụng cus.khach_hang thay cho cus.ten_khach_hang
                    suggestedCustomers.map((cus, idx) => ( <div key={idx} onClick={() => { setFormData({ ...formData, khach_hang: cus.khach_hang }); setShowCustomerSuggestions(false); }} className="p-[8px_12px] border-b border-[#f1f5f9] cursor-pointer hover:bg-[#eff6ff] text-[13px] font-medium text-[#1e293b]">{cus.khach_hang}</div> ))
                  ) : ( <div className="p-2 text-[13px] text-[#ef4444] text-center">Không tìm thấy!</div> )}
                </div>
              )}
            </div>
            
            <div className="flex flex-col relative">
              <label className="text-[13px] font-semibold mb-1.5 text-[#475569]">Số hiệu máy</label>
              <input type="text" className="border-1.5 border-[#cbd5e1] p-[10px_12px] rounded-[8px] text-[14px] outline-none bg-[#f8fafc] focus:border-[#2563eb]" placeholder="Tìm số máy..." value={formData.so_may} onChange={handleSoMayChange} autoComplete="off"/>
              {showMachineSuggestions && (
                <div className="absolute top-[100%] left-0 w-full bg-white border border-[#cbd5e1] rounded-[8px] mt-1 shadow-lg z-[100] max-h-[150px] overflow-y-auto">
                  {isSearchingMachine ? ( <div className="p-2 text-[13px] text-[#64748b] text-center italic">Đang tìm...</div> ) 
                  : suggestedMachines.length > 0 ? (
                    suggestedMachines.map((mac, idx) => ( <div key={idx} onClick={() => { setFormData({ ...formData, so_may: mac.name }); setShowMachineSuggestions(false); }} className="p-[8px_12px] border-b border-[#f1f5f9] cursor-pointer hover:bg-[#eff6ff] text-[13px] font-bold text-[#1e293b]">{mac.name}</div> ))
                  ) : ( <div className="p-2 text-[13px] text-[#ef4444] text-center">Không tìm thấy!</div> )}
                </div>
              )}
            </div>
            
            <div className="flex flex-col col-span-2 relative mt-2">
              <label className="text-[13px] font-semibold mb-1.5 text-[#475569]">Vấn đề phát sinh (*)</label>
              <input type="text" required className="border-1.5 border-[#cbd5e1] p-[10px_12px] rounded-[8px] text-[14px] outline-none bg-[#f8fafc] focus:border-[#2563eb]" placeholder="Nhập để tìm vấn đề NG..." value={formData.van_de_ng} onChange={handleVanDeChange} autoComplete="off"/>
              {showVanDeSuggestions && (
                <div className="absolute top-[100%] left-0 w-full bg-white border border-[#cbd5e1] rounded-[8px] mt-1 shadow-lg z-[100] max-h-[150px] overflow-y-auto">
                  {isSearchingVanDe ? ( <div className="p-2 text-[13px] text-[#64748b] text-center italic">Đang tìm...</div> ) 
                  : suggestedVanDe.length > 0 ? (
                    suggestedVanDe.map((vd, idx) => ( <div key={idx} onClick={() => { setFormData({ ...formData, van_de_ng: vd.name }); setShowVanDeSuggestions(false); }} className="p-[8px_12px] border-b border-[#f1f5f9] cursor-pointer hover:bg-[#eff6ff] text-[13px] font-bold text-[#1e293b]">{vd.name}</div> ))
                  ) : ( <div className="p-2 text-[13px] text-[#ef4444] text-center">Không tìm thấy!</div> )}
                </div>
              )}
            </div>
            
            <div className="flex flex-col col-span-2">
              <label className="text-[13px] font-semibold mb-1.5 text-[#475569]">Chi tiết lỗi</label>
              <textarea className="border-1.5 border-[#cbd5e1] p-[10px_12px] rounded-[8px] text-[14px] outline-none bg-[#f8fafc] focus:border-[#2563eb] h-[60px] resize-none font-inherit" value={formData.chi_tiet_ng} onChange={(e) => setFormData({...formData, chi_tiet_ng: e.target.value})}></textarea>
            </div>

            <button type="submit" disabled={isSaving} className="w-full col-span-2 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:bg-slate-400 text-white border-none p-[12px] rounded-[8px] text-[15px] font-semibold cursor-pointer mt-[10px] transition-all">
              {isSaving ? <><i className="fa-solid fa-spinner fa-spin mr-2"></i> ĐANG LƯU...</> : "LƯU CẬP NHẬT LÊN HỆ THỐNG"}
            </button>
          </div>

          {/* KHU VỰC CHỨA ẢNH (BÊN PHẢI) */}
          <div className="w-[280px] shrink-0 flex flex-col gap-2 border-l border-[#e2e8f0] pl-[20px]">
            <label className="text-[13px] font-semibold text-[#16a34a]">
              <i className="fa-regular fa-image"></i> Ảnh đính kèm (Paste / Chọn)
            </label>
            
            <div className="flex-1 w-full border-2 border-dashed border-[#cbd5e1] bg-[#f8fafc] rounded-lg overflow-hidden flex items-center justify-center">
              {localImagePreview ? (
                <img src={localImagePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : formData.anh_ng ? (
                <SecureImage path={formData.anh_ng} token={frappeToken} />
              ) : (
                <div className="text-center text-[#94a3b8] p-4">
                  <i className="fa-solid fa-paste text-2xl mb-2"></i>
                  <p className="text-[12px]">Click vào đây và ấn <br/><b>Ctrl + V</b> để dán ảnh</p>
                </div>
              )}
            </div>

            <div className="relative overflow-hidden w-full">
              <button type="button" className="w-full bg-[#f0fdf4] text-[#16a34a] border border-[#bbf7d0] p-[10px] rounded-[8px] text-[13px] font-bold cursor-pointer hover:bg-[#dcfce7] transition-all">
                Chọn file ảnh từ máy tính
              </button>
              <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
            </div>
          </div>
          
        </form>
        
      </div>
    </div>
  );
}