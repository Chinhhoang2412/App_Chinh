import React, { useEffect, useRef, useState } from 'react';

const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

const ModalXacThucSua = ({ onClose, onSuccess, rowData }) => {
  const videoRef = useRef(null);
  const hiddenInputRef = useRef(null); 
  const [status, setStatus] = useState('Đang chờ quét thẻ hoặc bắn QR...');
  const [isError, setIsError] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [hasAuth, setHasAuth] = useState(false); 

  // --- LOGIC 1: QUÉT CAMERA ---
  useEffect(() => {
    let stream = null;
    let scanInterval = null;

    const startCamera = async () => {
      if (!('BarcodeDetector' in window)) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();

          const barcodeDetector = new window.BarcodeDetector({ formats: ['qr_code', 'code_128', 'code_39'] });

          scanInterval = setInterval(async () => {
            if (videoRef.current && videoRef.current.readyState === 4 && !isChecking && !hasAuth) {
              try {
                const barcodes = await barcodeDetector.detect(videoRef.current);
                if (barcodes.length > 0) {
                  const scannedCode = barcodes[0].rawValue;
                  xacThucQuyen(scannedCode);
                }
              } catch (err) {}
            }
          }, 500);
        }
      } catch (err) {
        console.log("Không tìm thấy Camera.");
      }
    };

    startCamera();
    return () => {
      if (scanInterval) clearInterval(scanInterval);
      if (stream) stream.getTracks().forEach(track => track.stop());
    };
  }, [isChecking, hasAuth]);

  // --- LOGIC 2: TỰ ĐỘNG FOCUS Ô ẨN (Dành cho súng bắn QR) ---
  useEffect(() => {
    const keepFocus = () => {
      if (hiddenInputRef.current && !isChecking && !hasAuth) {
        hiddenInputRef.current.focus();
      }
    };
    const interval = setInterval(keepFocus, 500);
    return () => clearInterval(interval);
  }, [isChecking, hasAuth]);

  // --- LOGIC 3: XỬ LÝ XÁC THỰC ---
  const xacThucQuyen = async (ma_nv) => {
    if (isChecking || hasAuth) return;
    setIsChecking(true);
    setStatus(`Đang kiểm tra quyền cho: ${ma_nv}...`);
    setIsError(false);

    try {
      const url = `https://apps.htmp.vn:444/api/resource/QL Sua dung may?filters=[["ma_nv", "=", "${ma_nv}"]]`;
      const response = await fetch(url, { headers: { 'Authorization': TOKEN } });
      const result = await response.json();

      if (result.data && result.data.length > 0) {
        setHasAuth(true);
        setIsChecking(false); // <--- ĐÃ FIX LỖI Ở ĐÂY: Tắt isChecking để mở khóa nút
        setStatus(`✅ XÁC THỰC THÀNH CÔNG: QUẢN LÝ ${ma_nv}`);
      } else {
        setStatus(`❌ CẢNH BÁO: Mã ${ma_nv} KHÔNG CÓ QUYỀN!`);
        setIsError(true);
        setTimeout(() => {
          setIsChecking(false);
          setStatus('Sẵn sàng quét thẻ / bắn mã...');
        }, 3000);
      }
    } catch (error) {
      setStatus('Lỗi kết nối máy chủ!');
      setIsChecking(false);
    }
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter') {
      const code = e.target.value.trim();
      if (code) {
        xacThucQuyen(code);
        e.target.value = ''; 
      }
    }
  };

  // --- LOGIC 4: XÓA DỮ LIỆU ---
  const handleDelete = async () => {
    if (!hasAuth) return;
    
    // Hỏi xác nhận lần 2
    const confirmDelete = window.confirm(`CẢNH BÁO: Bạn chắc chắn muốn XÓA vĩnh viễn dòng này?\n\nMã ID: ${rowData.name}`);
    if (!confirmDelete) return;

    setIsChecking(true);
    setStatus('Đang thực hiện xóa bản ghi...');
    try {
      const res = await fetch(`https://apps.htmp.vn:444/api/resource/QL Dung may/${rowData.name}`, {
        method: 'DELETE',
        headers: { 
            'Authorization': TOKEN,
            'Content-Type': 'application/json'
        }
      });
      if (res.ok) {
        setStatus('✅ ĐÃ XÓA THÀNH CÔNG!');
        setTimeout(() => { 
            onSuccess(null); // Gửi null về trang chính để báo hiệu là đã XÓA
        }, 1000);
      } else {
        setStatus('❌ Lỗi: Server từ chối lệnh xóa!');
        setIsChecking(false);
      }
    } catch (err) { 
        setStatus('❌ Lỗi kết nối khi xóa!'); 
        setIsChecking(false); 
    }
  };

  // --- LOGIC 5: SỬA DỮ LIỆU ---
  const handleEdit = () => {
    if (hasAuth) {
        onSuccess(rowData); // Gửi data về trang chính để báo hiệu là mở Form SỬA
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[110] p-4 font-sans">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in duration-200">
        
        {/* HEADER */}
        <div className="p-4 border-b flex justify-between items-center bg-slate-50">
          <div className="flex flex-col">
            <h2 className="text-lg font-black text-slate-800">XÁC THỰC QUẢN LÝ</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">Hỗ trợ Camera & Súng quét</p>
          </div>
          <button onClick={onClose} className="text-slate-300 hover:text-red-500 text-3xl">&times;</button>
        </div>

        <div className="p-6 flex flex-col items-center">
          <input 
            ref={hiddenInputRef}
            type="text"
            className="absolute opacity-0 pointer-events-none" 
            onKeyDown={handleInputKeyDown}
            autoFocus
          />

          <div className={`w-56 h-56 rounded-3xl overflow-hidden relative mb-4 border-4 transition-all ${hasAuth ? 'border-green-500 bg-green-50' : 'border-slate-100 bg-black'}`}>
            {!hasAuth ? (
              <>
                <video ref={videoRef} className="w-full h-full object-cover" playsInline />
                <div className="absolute top-0 w-full h-1 bg-green-500 shadow-[0_0_10px_#22c55e] animate-[scan_2s_ease-in-out_infinite]" />
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-green-500 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
              </div>
            )}
          </div>

          <div className={`w-full p-4 rounded-2xl mb-6 text-center border-2 ${isError ? 'bg-red-50 border-red-100 text-red-600' : hasAuth ? 'bg-green-50 border-green-100 text-green-700' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
            <p className="font-black text-sm uppercase tracking-wide">{status}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full">
            <button 
              onClick={handleEdit}
              disabled={!hasAuth || isChecking}
              className={`py-4 rounded-2xl font-black text-sm transition-all active:scale-95 ${hasAuth && !isChecking ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-100 text-slate-300'}`}
            >
              SỬA DÒNG
            </button>
            <button 
              onClick={handleDelete}
              disabled={!hasAuth || isChecking}
              className={`py-4 rounded-2xl font-black text-sm transition-all active:scale-95 ${hasAuth && !isChecking ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-100 text-slate-300'}`}
            >
              XÓA DÒNG
            </button>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scan { 0%, 100% { top: 0%; } 50% { top: 100%; } }
      `}} />
    </div>
  );
};

export default ModalXacThucSua;