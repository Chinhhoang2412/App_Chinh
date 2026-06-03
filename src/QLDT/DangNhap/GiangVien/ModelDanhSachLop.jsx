import React, { useState, useEffect, useMemo } from 'react';

// Hàm helper formatTime chỉ dùng trong Modal này nên ta chuyển sang đây
const formatTime = (timeStr) => {
    if (!timeStr || typeof timeStr !== 'string') {
        return '';
    }
    const parts = timeStr.split(':');
    let hour = parts[0];
    let minute = parts[1];
    if (hour && hour.length === 1) {
        hour = '0' + hour;
    }
    if (!hour || !minute) return '';
    return `${hour}:${minute}`;
};

export default function ModelXacNhanDangKy({ 
    classInfo, 
    onClose, 
    onSave, 
    onSaveDraft, 
    isLoading, 
    onImportScores, 
    isImporting 
}) {
    const [employees, setEmployees] = useState([]);

    useEffect(() => {
        const participating = classInfo?.ds_nv
            ?.filter(nv => nv.trang_thai === 'Tham gia')
            .map(nv => ({
                ...nv,
                diem_lt: nv.diem_lt != null ? nv.diem_lt : null,
                diem_th: nv.diem_th != null ? nv.diem_th : null,
                ghi_chu: nv.ghi_chu || '', // Lấy dữ liệu ghi chú từ API
                diem_lt_error: null,
                diem_th_error: null,
            })) || [];
        setEmployees(participating);
    }, [classInfo]);

    // Đổi tên thành handleFieldChange để xử lý chung cho cả điểm và text
    const handleFieldChange = (index, field, value) => {
        const newEmployees = [...employees];

        if (field === 'ghi_chu') {
            // Xử lý riêng cho ô ghi chú (dạng text thông thường)
            newEmployees[index][field] = value;
        } else {
            // Xử lý cho ô nhập điểm (diem_lt, diem_th)
            const score = value === '' ? null : parseInt(value, 10);
            let errorMessage = null;
            if (value !== '' && (isNaN(score) || score < 0 || score > 100)) {
                errorMessage = 'Sai định dạng điểm';
            }
            newEmployees[index][field] = score;
            newEmployees[index][`${field}_error`] = errorMessage;
            
            const diem_lt = newEmployees[index].diem_lt;
            const diem_th = newEmployees[index].diem_th;
            if (diem_lt !== null && diem_th !== null) {
                newEmployees[index].ket_qua = (diem_lt >= 80 && diem_th >= 80) ? 'OK' : 'NG';
            } else {
                newEmployees[index].ket_qua = null;
            }
        }
        
        setEmployees(newEmployees);
    };

    const handleSaveClick = () => {
        let hasValidationError = false;
        const validatedEmployees = employees.map(nv => {
            const newNv = { ...nv };
            if (newNv.diem_lt === null) { newNv.diem_lt_error = 'Chưa nhập điểm'; hasValidationError = true; }
            else if (newNv.diem_lt_error === 'Chưa nhập điểm') { newNv.diem_lt_error = null; }
            
            if (newNv.diem_th === null) { newNv.diem_th_error = 'Chưa nhập điểm'; hasValidationError = true; }
            else if (newNv.diem_th_error === 'Chưa nhập điểm') { newNv.diem_th_error = null; }
            
            return newNv;
        });
        
        setEmployees(validatedEmployees);
        const hasAnyError = validatedEmployees.some(nv => nv.diem_lt_error || nv.diem_th_error);
        
        if (!hasAnyError) {
            // --- LOGIC MỚI: ĐẾM SỐ LƯỢNG HỌC VIÊN 'NG' ---
            const so_ng = validatedEmployees.filter(nv => nv.ket_qua === 'NG').length;
            
            // TRUYỀN THÊM so_ng VÀO HÀM onSave CHO CHA
            onSave(validatedEmployees, so_ng);
        }
    };

    const handleSaveDraftClick = () => {
         const draftEmployees = employees.map(nv => ({
            ...nv,
            diem_lt_error: nv.diem_lt_error === 'Chưa nhập điểm' ? null : nv.diem_lt_error,
            diem_th_error: nv.diem_th_error === 'Chưa nhập điểm' ? null : nv.diem_th_error,
         }));
         
         const hasFormatErrorsOnlyCheck = draftEmployees.some(nv => nv.diem_lt_error || nv.diem_th_error);
         
        if (!hasFormatErrorsOnlyCheck) {
            // --- LOGIC MỚI: ĐẾM SỐ LƯỢNG HỌC VIÊN 'NG' KHI LƯU NHÁP ---
            const so_ng = draftEmployees.filter(nv => nv.ket_qua === 'NG').length;
            
            // TRUYỀN THÊM so_ng VÀO HÀM onSaveDraft CHO CHA
            onSaveDraft(draftEmployees, so_ng);
        } else {
             setEmployees(draftEmployees);
        }
    };

    const hasFormatErrorsOnly = useMemo(() => employees.some(nv =>
        (nv.diem_lt_error && nv.diem_lt_error !== 'Chưa nhập điểm') ||
        (nv.diem_th_error && nv.diem_th_error !== 'Chưa nhập điểm')
    ), [employees]);

    const renderScheduleTable = () => {
        if (!classInfo?.ngay_hoc || classInfo.ngay_hoc.length === 0) {
            return <p className="text-center text-gray-500 py-4">Không có thông tin lịch học.</p>;
        }
        return (
            <div className="mb-6 rounded-lg overflow-hidden border max-h-48 overflow-y-auto">
                <table className="w-full text-sm text-left text-gray-600">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-100 sticky top-0">
                        <tr>
                            <th scope="col" className="px-6 py-3">STT</th>
                            <th scope="col" className="px-6 py-3">Ngày học</th>
                            <th scope="col" className="px-6 py-3">Phòng học</th>
                            <th scope="col" className="px-6 py-3">Giờ bắt đầu</th>
                            <th scope="col" className="px-6 py-3">Giờ kết thúc</th>
                        </tr>
                    </thead>
                    <tbody>
                        {classInfo.ngay_hoc.map((buoi, index) => (
                            <tr key={index} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-6 py-4 font-medium text-gray-900">{index + 1}</td>
                                <td className="px-6 py-4">{buoi.date ? buoi.date.split('-').reverse().join('-') : 'N/A'}</td>
                                <td className="px-6 py-4">{buoi.phong_hoc}</td>
                                <td className="px-6 py-4 font-mono">{formatTime(buoi.gio_bd)}</td>
                                <td className="px-6 py-4 font-mono">{formatTime(buoi.gio_kt)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    const renderScoringTable = () => {
        if (isLoading) {
             return (
                 <div className="flex justify-center items-center h-48">
                    <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                 </div>
               );
        }
        if (!employees || employees.length === 0) {
            return <p className="text-gray-600 text-center py-10">Không có nhân viên 'Tham gia'.</p>;
        }
        return (
            <div className="rounded-lg overflow-hidden border">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STT</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mã NV</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tên Nhân viên</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bộ phận</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Điểm Lý thuyết</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Điểm Thực hành</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kết quả</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-48">Ghi chú</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {employees.map((nv, index) => (
                            <tr key={nv.name || index} className="hover:bg-gray-50">
                                <td className="px-6 py-4">{index + 1}</td>
                                <td className="px-6 py-4">{nv.ma_nv}</td>
                                <td className="px-6 py-4">{nv.ten_nv}</td>
                                <td className="px-6 py-4">{nv.bo_phan}</td>
                                <td className="px-6 py-4">
                                    <input
                                        type="number" value={nv.diem_lt === null ? '' : nv.diem_lt}
                                        onChange={(e) => handleFieldChange(index, 'diem_lt', e.target.value)}
                                        className={`w-20 p-1 border rounded text-center ${nv.diem_lt_error ? 'border-red-500' : 'border-gray-300'}`}
                                    />
                                    {nv.diem_lt_error && (<p className="text-xs text-red-500 mt-1">{nv.diem_lt_error}</p>)}
                                </td>
                                <td className="px-6 py-4">
                                    <input
                                        type="number" value={nv.diem_th === null ? '' : nv.diem_th}
                                        onChange={(e) => handleFieldChange(index, 'diem_th', e.target.value)}
                                        className={`w-20 p-1 border rounded text-center ${nv.diem_th_error ? 'border-red-500' : 'border-gray-300'}`}
                                    />
                                    {nv.diem_th_error && (<p className="text-xs text-red-500 mt-1">{nv.diem_th_error}</p>)}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`${nv.ket_qua === 'OK' ? 'text-green-600' : nv.ket_qua === 'NG' ? 'text-red-600' : 'text-gray-600'}`}>
                                        {nv.ket_qua || 'N/A'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <input
                                        type="text" 
                                        value={nv.ghi_chu || ''}
                                        onChange={(e) => handleFieldChange(index, 'ghi_chu', e.target.value)}
                                        placeholder="Nhập ghi chú..."
                                        className="w-full p-1 border border-gray-300 rounded text-sm text-gray-700 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl p-6 max-w-6xl w-full max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-4 pb-4 border-b">
                    <h2 className="text-2xl font-bold text-gray-800">Chấm điểm - Lớp {classInfo?.name}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-3xl font-light">&times;</button>
                </div>
                <div className="flex-grow overflow-y-auto pr-2">
                    {isLoading ? (
                        <div className="flex justify-center items-center h-48">
                            <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        </div>
                    ) : classInfo ? ( 
                        <>
                            <h3 className="text-lg font-semibold text-gray-700 mb-2">Thông tin Lịch học</h3>
                            {renderScheduleTable()}

                            <div className="flex justify-between items-center mb-2 mt-6">
                                <h3 className="text-lg font-semibold text-gray-700">
                                    Danh sách Nhân viên
                                </h3>
                                <button
                                    type="button"
                                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-3 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                    onClick={onImportScores} 
                                    disabled={isLoading || isImporting} 
                                >
                                    {isImporting ? 'Đang tải...' : 'Tải điểm'}
                                </button>
                            </div>

                            {renderScoringTable()}
                        </>
                    ) : <p className='text-center text-red-500 py-8'>Lỗi tải dữ liệu chi tiết lớp học.</p>}
                </div>
                <div className="flex justify-end pt-4 mt-4 border-t flex-shrink-0">
                    <button onClick={onClose} className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded mr-2">Hủy</button>
                    <button
                        onClick={handleSaveDraftClick} disabled={hasFormatErrorsOnly}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded mr-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >Lưu trữ</button>
                    <button
                        onClick={handleSaveClick} disabled={hasFormatErrorsOnly}
                        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                    >Lưu</button>
                </div>
            </div>
        </div>
    );
}