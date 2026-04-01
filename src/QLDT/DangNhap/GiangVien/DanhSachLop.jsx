import React, { useState, useEffect, useMemo } from 'react';

// --- CONSTANTS ---
const API_BASE_URL = 'https://apps.htmp.vn:444/api/resource';
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948"; // Replace with your actual token

// --- HELPER FUNCTIONS ---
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

// --- HELPER COMPONENTS ---
const Toast = ({ message }) => {
    if (!message) {
        return null;
    }
    return (
        <div className="fixed top-5 right-5 bg-green-500 text-white py-2 px-4 rounded-lg shadow-lg animate-bounce z-[100]">
            {message}
        </div>
    );
};

const WarningPopover = ({ target, onConfirm, onClose, isSubmitting }) => {
    if (!target) return null;
    const style = {
        position: 'fixed',
        top: `${target.rect.bottom + 5}px`,
        left: `${target.rect.right}px`,
        transform: 'translateX(-100%)',
        zIndex: 100,
    };
    return (
        <div style={style} className="bg-white text-center rounded-lg shadow-xl border border-gray-200 p-4 w-48">
            <p className="text-sm text-gray-700 mb-4">Xác nhận hủy lớp này?</p>
            <div className="flex justify-end space-x-2">
                <button
                    onClick={onClose}
                    disabled={isSubmitting}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-md disabled:opacity-50"
                >
                    Hủy
                </button>
                <button
                    onClick={onConfirm}
                    disabled={isSubmitting}
                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? 'Đang hủy...' : 'OK'}
                </button>
            </div>
        </div>
    );
};

const StatusBadge = ({ status }) => {
    let colorClasses = '';
    switch (status) {
        case 'Chờ xác nhận': colorClasses = 'bg-yellow-100 text-yellow-800'; break;
        case 'Chưa hoàn thành': colorClasses = 'bg-yellow-100 text-yellow-800'; break;
        case 'Chờ nhập điểm': colorClasses = 'bg-red-300 text-orange-800'; break;
        case 'Hoàn thành': colorClasses = 'bg-blue-100 text-blue-800'; break;
        default: colorClasses = 'bg-gray-100 text-gray-800';
    }
    return (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClasses}`}>
            {status || 'N/A'}
        </span>
    );
};

const EmployeeModal = ({ classInfo, onClose, onSave, onSaveDraft, isLoading, onImportScores, isImporting }) => {
    const [employees, setEmployees] = useState([]);

    useEffect(() => {
        const participating = classInfo?.ds_nv
            ?.filter(nv => nv.trang_thai === 'Tham gia')
            .map(nv => ({
                ...nv,
                diem_lt: nv.diem_lt != null ? nv.diem_lt : null,
                diem_th: nv.diem_th != null ? nv.diem_th : null,
                diem_lt_error: null,
                diem_th_error: null,
                isNew: false, // Đánh dấu đây là nhân viên cũ
            })) || [];
        setEmployees(participating);
    }, [classInfo]);

    // Hàm mới: Xử lý thay đổi thông tin (mã, tên, bộ phận) cho hàng mới
    const handleInfoChange = (index, field, value) => {
        const newEmployees = [...employees];
        newEmployees[index][field] = value;

        // Xóa lỗi khi người dùng bắt đầu nhập
        if (newEmployees[index][`${field}_error`]) {
            newEmployees[index][`${field}_error`] = null;
        }
        setEmployees(newEmployees);
    };

    const handleScoreChange = (index, field, value) => {
        // Bỏ qua nếu đã hủy
        if (employees[index].trang_thai === 'Hủy') return;

        const newEmployees = [...employees];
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
        setEmployees(newEmployees);
    };

    // Hàm mới: Thêm một hàng nhân viên mới
    const handleAddNewEmployee = () => {
        const newEmployee = {
            name: `new-${employees.length}-${Date.now()}`, // Key tạm thời cho React
            ma_nv: '',
            ten_nv: '',
            bo_phan: '',
            diem_lt: null,
            diem_th: null,
            ket_qua: null,
            trang_thai: 'Tham gia', // Mặc định là 'Tham gia'
            diem_lt_error: null,
            diem_th_error: null,
            ma_nv_error: null,   // Trường lỗi mới
            ten_nv_error: null,  // Trường lỗi mới
            bo_phan_error: null, // Trường lỗi mới
            isNew: true,       // Cờ đánh dấu hàng mới
        };
        setEmployees(prevEmployees => [...prevEmployees, newEmployee]);
    };

    // === HÀM XỬ LÝ HỦY NHÂN VIÊN ===
    const handleCancelEmployee = (index) => {
        const newEmployees = [...employees];
        
        // Nếu là hàng mới, chỉ cần xóa khỏi mảng
        if (newEmployees[index].isNew) {
            newEmployees.splice(index, 1);
            setEmployees(newEmployees);
            return;
        }

        // Nếu là hàng cũ, đổi trạng thái
        const employeeToCancel = { ...newEmployees[index] };
        employeeToCancel.trang_thai = 'Hủy';
        employeeToCancel.diem_lt = null;
        employeeToCancel.diem_th = null;
        employeeToCancel.ket_qua = null;
        employeeToCancel.diem_lt_error = null;
        employeeToCancel.diem_th_error = null;
        
        newEmployees[index] = employeeToCancel;
        setEmployees(newEmployees);
    };

    // === CẬP NHẬT LOGIC VALIDATION ĐỂ BỎ QUA NV BỊ HỦY & THÊM NV MỚI ===
    const handleSaveClick = () => {
        let hasValidationError = false;
        const validatedEmployees = employees.map(nv => {
            if (nv.trang_thai === 'Hủy') {
                return nv;
            }
            
            const newNv = { ...nv };

            // Thêm validation cho hàng mới
            if (nv.isNew) {
                if (!nv.ma_nv) { newNv.ma_nv_error = 'Chưa nhập mã'; hasValidationError = true; }
                if (!nv.ten_nv) { newNv.ten_nv_error = 'Chưa nhập tên'; hasValidationError = true; }
                if (!nv.bo_phan) { newNv.bo_phan_error = 'Chưa nhập bộ phận'; hasValidationError = true; }
            }
            
            // Validation điểm
            if (newNv.diem_lt === null) { newNv.diem_lt_error = 'Chưa nhập điểm'; hasValidationError = true; }
            else if (newNv.diem_lt_error === 'Chưa nhập điểm') { newNv.diem_lt_error = null; }
            if (newNv.diem_th === null) { newNv.diem_th_error = 'Chưa nhập điểm'; hasValidationError = true; }
            else if (newNv.diem_th_error === 'Chưa nhập điểm') { newNv.diem_th_error = null; }
            return newNv;
        });
        setEmployees(validatedEmployees);
        
        const activeEmployees = validatedEmployees.filter(nv => nv.trang_thai !== 'Hủy');
        const hasAnyError = activeEmployees.some(nv => 
            nv.diem_lt_error || nv.diem_th_error ||
            nv.ma_nv_error || nv.ten_nv_error || nv.bo_phan_error
        );
        
        if (!hasAnyError) onSave(validatedEmployees); 
    };

    const handleSaveDraftClick = () => {
         const draftEmployees = employees.map(nv => {
            if (nv.trang_thai === 'Hủy') {
                return nv;
            }
            // Xóa lỗi 'Chưa nhập' khi lưu nháp
            return {
             ...nv,
             diem_lt_error: nv.diem_lt_error === 'Chưa nhập điểm' ? null : nv.diem_lt_error,
             diem_th_error: nv.diem_th_error === 'Chưa nhập điểm' ? null : nv.diem_th_error,
             ma_nv_error: nv.ma_nv_error === 'Chưa nhập mã' ? null : nv.ma_nv_error,
             ten_nv_error: nv.ten_nv_error === 'Chưa nhập tên' ? null : nv.ten_nv_error,
             bo_phan_error: nv.bo_phan_error === 'Chưa nhập bộ phận' ? null : nv.bo_phan_error,
            };
         });
        
        // Lọc ra các NV không bị hủy để kiểm tra lỗi format
        const activeEmployees = draftEmployees.filter(nv => nv.trang_thai !== 'Hủy');
        // Chỉ kiểm tra lỗi format điểm (không phải lỗi 'chưa nhập' của hàng mới)
        const hasFormatErrorsOnlyCheck = activeEmployees.some(nv => nv.diem_lt_error || nv.diem_th_error);

        if (!hasFormatErrorsOnlyCheck) {
            onSaveDraft(draftEmployees);
        } else {
             setEmployees(draftEmployees);
        }
    };

    const hasFormatErrorsOnly = useMemo(() => 
        employees.filter(nv => nv.trang_thai !== 'Hủy').some(nv =>
            (nv.diem_lt_error && nv.diem_lt_error !== 'Chưa nhập điểm') ||
            (nv.diem_th_error && nv.diem_th_error !== 'Chưa nhập điểm')
            // Không cần check lỗi hàng mới ở đây, vì lỗi đó là "chưa nhập"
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
        // Sửa: Vẫn render bảng nếu không có NV, để nút "Thêm nhân viên" có thể tạo hàng đầu tiên
        if (!employees || employees.length === 0) {
            return (
                <>
                    <p className="text-gray-600 text-center py-10">Không có nhân viên 'Tham gia'. Bấm "Thêm nhân viên" để bắt đầu.</p>
                    {/* Vẫn render table rỗng để cấu trúc không bị vỡ */}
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
                                     <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Hủy</th>
                                 </tr>
                             </thead>
                             <tbody className="bg-white divide-y divide-gray-200">
                                {/* Không có hàng nào */}
                             </tbody>
                         </table>
                    </div>
                </>
            );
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
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Hủy</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {employees.map((nv, index) => {
                            const isCancelled = nv.trang_thai === 'Hủy';
                            const isNewRow = nv.isNew === true; // Cờ cho hàng mới

                            return (
                            <tr key={nv.name || index} className={isCancelled ? 'bg-gray-100 opacity-60' : (isNewRow ? 'bg-blue-50' : 'hover:bg-gray-50')}>
                                <td className="px-6 py-4">{index + 1}</td>
                                
                                {/* --- SỬA CỘT MÃ NV --- */}
                                <td className="px-6 py-4">
                                    {isNewRow && !isCancelled ? (
                                        <>
                                            <input
                                                type="text"
                                                value={nv.ma_nv}
                                                onChange={(e) => handleInfoChange(index, 'ma_nv', e.target.value)}
                                                className={`w-24 p-1 border rounded ${nv.ma_nv_error ? 'border-red-500' : 'border-gray-300'}`}
                                                placeholder="Nhập mã"
                                            />
                                            {nv.ma_nv_error && (<p className="text-xs text-red-500 mt-1">{nv.ma_nv_error}</p>)}
                                        </>
                                    ) : (
                                        nv.ma_nv
                                    )}
                                </td>
                                
                                {/* --- SỬA CỘT TÊN NV --- */}
                                <td className="px-6 py-4">
                                    {isNewRow && !isCancelled ? (
                                        <>
                                            <input
                                                type="text"
                                                value={nv.ten_nv}
                                                onChange={(e) => handleInfoChange(index, 'ten_nv', e.target.value)}
                                                className={`w-40 p-1 border rounded ${nv.ten_nv_error ? 'border-red-500' : 'border-gray-300'}`}
                                                placeholder="Nhập tên"
                                            />
                                            {nv.ten_nv_error && (<p className="text-xs text-red-500 mt-1">{nv.ten_nv_error}</p>)}
                                        </>
                                    ) : (
                                        nv.ten_nv
                                    )}
                                </td>

                                {/* --- SỬA CỘT BỘ PHẬN --- */}
                                <td className="px-6 py-4">
                                    {isNewRow && !isCancelled ? (
                                        <>
                                            <input
                                                type="text"
                                                value={nv.bo_phan}
                                                onChange={(e) => handleInfoChange(index, 'bo_phan', e.target.value)}
                                                className={`w-32 p-1 border rounded ${nv.bo_phan_error ? 'border-red-500' : 'border-gray-300'}`}
                                                placeholder="Nhập bộ phận"
                                            />
                                            {nv.bo_phan_error && (<p className="text-xs text-red-500 mt-1">{nv.bo_phan_error}</p>)}
                                        </>
                                    ) : (
                                        nv.bo_phan
                                    )}
                                </td>

                                {/* --- CÁC CỘT ĐIỂM (GIỮ NGUYÊN) --- */}
                                <td className="px-6 py-4">
                                    <input
                                        type="number" value={nv.diem_lt === null ? '' : nv.diem_lt}
                                        onChange={(e) => handleScoreChange(index, 'diem_lt', e.target.value)}
                                        disabled={isCancelled}
                                        className={`w-20 p-1 border rounded text-center ${nv.diem_lt_error ? 'border-red-500' : 'border-gray-300'} ${isCancelled ? 'bg-gray-200' : ''}`}
                                    />
                                    {nv.diem_lt_error && (<p className="text-xs text-red-500 mt-1">{nv.diem_lt_error}</p>)}
                                </td>
                                <td className="px-6 py-4">
                                    <input
                                        type="number" value={nv.diem_th === null ? '' : nv.diem_th}
                                        onChange={(e) => handleScoreChange(index, 'diem_th', e.target.value)}
                                        disabled={isCancelled}
                                        className={`w-20 p-1 border rounded text-center ${nv.diem_th_error ? 'border-red-500' : 'border-gray-300'} ${isCancelled ? 'bg-gray-200' : ''}`}
                                    />
                                    {nv.diem_th_error && (<p className="text-xs text-red-500 mt-1">{nv.diem_th_error}</p>)}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`${nv.ket_qua === 'OK' ? 'text-green-600' : nv.ket_qua === 'NG' ? 'text-red-600' : 'text-gray-600'}`}>
                                        {nv.ket_qua || 'N/A'}
                                    </span>
                                </td>
                                
                                <td className="px-6 py-4 text-center">
                                    {isCancelled ? (
                                        <span className="text-gray-500 italic font-medium">Đã Hủy</span>
                                    ) : (
                                        <button
                                            onClick={() => handleCancelEmployee(index)}
                                            className="text-red-600 underline hover:text-red-800 font-medium"
                                        >
                                            {/* Hàng mới thì hiện "Xóa", hàng cũ hiện "Hủy" */}
                                            {isNewRow ? 'Xóa' : 'Hủy'} 
                                        </button>
                                    )}
                                </td>
                            </tr>
                                )
                        })}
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

                            {/* --- SỬA KHU VỰC NÚT BẤM --- */}
                            <div className="flex justify-between items-center mb-2 mt-6">
                                <h3 className="text-lg font-semibold text-gray-700">
                                    Danh sách Nhân viên
                                </h3>
                                <div className="flex space-x-2"> {/* Thêm div bọc */}
                                    <button
                                        type="button"
                                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1 px-3 rounded text-sm disabled:opacity-50"
                                        onClick={handleAddNewEmployee} 
                                        disabled={isLoading || isImporting}
                                    >
                                        + Thêm nhân viên
                                    </button>
                                    <button
                                        type="button"
                                        className="bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-3 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                        onClick={onImportScores} 
                                        disabled={isLoading || isImporting} 
                                    >
                                        {isImporting ? 'Đang tải...' : 'Tải điểm'}
                                    </button>
                                </div>
                            </div>
                            {/* --- KẾT THÚC SỬA --- */}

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
};

const FilterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-funnel-fill inline-block ml-1 cursor-pointer text-gray-400 hover:text-gray-600" viewBox="0 0 16 16">
        <path d="M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.128.334L10 8.692V13.5a.5.5 0 0 1-.342.474l-3 1.5A.5.5 0 0 1 6 14.5V8.692L1.628 3.834A.5.5 0 0 1 1.5 3.5v-2z" />
    </svg>
);


// --- MAIN COMPONENT ---
export default function XacNhanDangKy() {
    const [classData, setClassData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedClassInfo, setSelectedClassInfo] = useState(null);
    const [detailedClassData, setDetailedClassData] = useState(null);
    const [isModalLoading, setIsModalLoading] = useState(false);
    const [toastMessage, setToastMessage] = useState(null);
    const [popoverTarget, setPopoverTarget] = useState(null);
    const [isSubmittingHuy, setIsSubmittingHuy] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [filters, setFilters] = useState({ name: '', ten_kh: '', ten_gv: '' });
    const [showFilterInputs, setShowFilterInputs] = useState({});

    const handleFilterChange = (column, value) => { setFilters(prev => ({ ...prev, [column]: value })); };
    const toggleFilter = (column) => { setShowFilterInputs(prev => ({ ...prev, [column]: !prev[column] })); };

    const fetchClassList = async () => {
        setLoading(true); setError(null);
        const doctype = 'Bang lop hoc';
        const apiFilters = JSON.stringify([["trang_thai", "in", ["Chờ nhập điểm", "Chưa hoàn thành"]]]);
        const fields = JSON.stringify(["name", "ten_kh", "ten_gv", "si_so", "tài_liệu", "trang_thai", "so_buoi", "ngay_bd"]);
        const listApiUrl = `${API_BASE_URL}/${encodeURIComponent(doctype)}?fields=${encodeURIComponent(fields)}&filters=${encodeURIComponent(apiFilters)}&limit_page_length=100`;
        try {
            const response = await fetch(listApiUrl, { headers: { 'Authorization': TOKEN } });
            if (!response.ok) throw new Error(`Lỗi HTTP! Trạng thái: ${response.status}`);
            const result = await response.json();
            const rawData = result.data || [];
            const sortedData = rawData.sort((a, b) => {
                const dateA = a.ngay_bd ? new Date(a.ngay_bd) : new Date(0);
                const dateB = b.ngay_bd ? new Date(b.ngay_bd) : new Date(0);
                return dateB - dateA; // Sắp xếp giảm dần (newest first)
            });
            setClassData(sortedData);
        } catch (e) {
            console.error("Lỗi khi fetch danh sách lớp học:", e);
            setError("Không thể tải danh sách lớp học.");
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchClassList(); }, []);

    const filteredClasses = useMemo(() => {
        return classData.filter(item => {
            return Object.keys(filters).every(key => {
                const filterValue = filters[key];
                if (!filterValue) return true;
                const itemValue = item[key];
                const lowerItemValue = itemValue ? itemValue.toString().toLowerCase() : '';
                return lowerItemValue.includes(filterValue.toLowerCase());
            });
        });
    }, [classData, filters]);

    const handleViewDetails = async (classInfo) => {
        setSelectedClassInfo(classInfo); setIsModalOpen(true); setIsModalLoading(true); setDetailedClassData(null);
        const doctype = 'Bang lop hoc'; const detailApiUrl = `${API_BASE_URL}/${encodeURIComponent(doctype)}/${encodeURIComponent(classInfo.name)}`;
        try {
            const response = await fetch(detailApiUrl, { headers: { 'Authorization': TOKEN } });
            if (!response.ok) throw new Error(`Lỗi HTTP! Trạng thái: ${response.status}`);
            const result = await response.json();
            setDetailedClassData(result.data);
        } catch (e) { console.error(`Lỗi fetch chi tiết lớp ${classInfo.name}:`, e); setDetailedClassData(null); }
        finally { setIsModalLoading(false); }
    };

    // --- LOGIC LƯU ĐÃ SỬA LỖI ---
    const handleSaveScoresGeneric = async (updatedEmployees, newStatus) => {
        if (!detailedClassData || !detailedClassData.ds_nv) {
            console.error("Missing detailed class data for saving.");
            alert("Lỗi: Không có đủ thông tin lớp học để lưu.");
            return;
        }

        // 1. Lấy tất cả nhân viên GỐC không có trong modal 
        // (ví dụ: những người có trạng thái "Vắng" đã bị lọc ra)
        const originalEmployeesNotInModal = detailedClassData.ds_nv.filter(originalNv => 
            !updatedEmployees.some(updatedNv => updatedNv.name === originalNv.name)
        );

        // 2. Chuẩn bị payload cho tất cả nhân viên TRONG MODAL (cũ và mới)
        const updatedEmployeesPayload = updatedEmployees.map(updatedNvData => {
            const employeePayload = { ...updatedNvData };
            
            // Xóa các trường lỗi và cờ 'isNew' phía client
            delete employeePayload.diem_lt_error;
            delete employeePayload.diem_th_error;
            delete employeePayload.ma_nv_error;
            delete employeePayload.ten_nv_error;
            delete employeePayload.bo_phan_error;
            const isNew = employeePayload.isNew; // Lưu lại cờ isNew
            delete employeePayload.isNew; 
            
            // Nếu là hàng mới, xóa 'name' tạm thời để server tự tạo
            if (isNew) {
                delete employeePayload.name;
            }

            return employeePayload;
        });

        // 3. Gộp 2 danh sách lại
        const finalDsNv = [...originalEmployeesNotInModal, ...updatedEmployeesPayload];

        // Payload for the parent record
        const parentPayload = {
            ds_nv: finalDsNv,
            ngay_hoc: detailedClassData.ngay_hoc || [], // Ensure ngay_hoc is sent back
            trang_thai: newStatus // <-- SỬA LỖI CÚ PHÁP TẠI ĐÂY (thêm dấu :)
        };


        const url = `${API_BASE_URL}/Bang lop hoc/${detailedClassData.name}`;

        try {
            const response = await fetch(url, {
                method: 'PUT',
                headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' },
                body: JSON.stringify(parentPayload)
            });

            if (!response.ok) {
                 const errText = await response.text();
                 console.error("Server Response Error Text:", errText);
                 let errorMessage = `Lỗi Server: ${response.status} ${response.statusText}`;
                 try {
                     const errJson = JSON.parse(errText);
                     console.error("Parsed Server Error:", errJson);
                     errorMessage = `Lỗi Server: ${errJson.exception || errJson._server_messages || errText}`;
                 } catch(parseErr){ errorMessage = `Lỗi Server: ${response.status} ${response.statusText}. Response: ${errText}`; }
                 throw new Error(errorMessage);
            }

            const message = newStatus === "Hoàn thành" ? "Đã nhập điểm thành công!" : "Đã lưu trữ thành công!";
            setToastMessage(message); setTimeout(() => setToastMessage(null), 2000);
            handleCloseModal();
            fetchClassList();

        } catch (error) {
            console.error(`Failed to save with status ${newStatus}:`, error);
            alert(`Đã có lỗi xảy ra khi lưu: ${error.message}. Vui lòng kiểm tra lại dữ liệu hoặc liên hệ quản trị viên.`);
        }
    };
    // --- KẾT THÚC LOGIC LƯU ---

    const handleSaveScores = (updatedEmployees) => { handleSaveScoresGeneric(updatedEmployees, "Hoàn thành"); };
    const handleSaveDraftScores = (updatedEmployees) => { handleSaveScoresGeneric(updatedEmployees, "Chưa hoàn thành"); };
    const handleHuyClick = (e, classItem) => { e.stopPropagation(); const rect = e.target.getBoundingClientRect(); setPopoverTarget({ rect, classItem }); };
    const handleClosePopover = () => { setPopoverTarget(null); };
    const handleConfirmHuy = async () => {
        if (!popoverTarget) return;
        setIsSubmittingHuy(true);
        const className = popoverTarget.classItem.name;
        const url = `${API_BASE_URL}/Bang lop hoc/${className}`;
        const payload = { trang_thai: "Hủy lớp" };
        try {
            const response = await fetch(url, { method: 'PUT', headers: { 'Authorization': TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            if (!response.ok) throw new Error('Lỗi khi cập nhật trạng thái');
            handleClosePopover();
            fetchClassList(); // Refresh list after successful cancellation
        } catch (error) { console.error("Lỗi khi hủy lớp:", error); alert("Đã có lỗi xảy ra. Không thể hủy lớp."); }
        finally { setIsSubmittingHuy(false); }
    };

    const handleImportScores = async () => {
        if (!detailedClassData) {
            alert("Lỗi: Không có thông tin lớp học.");
            return;
        }

        setIsImporting(true);
        const frappeMethod = "ql_cong_viec_htmp.api.read_data.import_scores_from_csv";
        const apiUrl = `${API_BASE_URL.replace('/resource', '/method')}/${frappeMethod}`;

        try {
            const response = await fetch(apiUrl, {
                method: 'POST', // frappe.call mặc định là POST
                headers: {
                    'Authorization': TOKEN,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    class_name: detailedClassData.name // Đây là 'args'
                })
            });

            const result = await response.json();

            if (!response.ok) {
                 // Lấy lỗi từ Frappe (thường nằm trong _server_messages hoặc exception)
                let errorMsg = "Lỗi không xác định";
                if (result._server_messages) {
                    errorMsg = JSON.parse(result._server_messages).join('\n');
                } else if (result.exception) {
                    errorMsg = result.exception;
                } else if (result.message) {
                    errorMsg = result.message; // Một số lỗi trả về trong 'message'
                }
                throw new Error(errorMsg);
            }
            
            // Nếu backend gửi frappe.msgprint(), nó sẽ nằm trong _server_messages
            if (result._server_messages) {
                 // Dùng alert đơn giản để hiển thị thông báo thành công từ backend
                 // Xóa các tag HTML để hiển thị alert
                 const cleanMessage = JSON.parse(result._server_messages).join('\n')
                     .replace(/<br>/g, '\n')
                     .replace(/<b>/g, '')
                     .replace(/<\/b>/g, '');
                 alert(cleanMessage);
            }

            // Cập nhật thành công, 'result.message' chứa doc đã cập nhật
            setDetailedClassData(result.message); // Tự động refresh modal

        } catch (error) {
            console.error("Lỗi khi tải điểm:", error);
            alert(`Lỗi khi tải điểm: ${error.message}`);
        } finally {
            setIsImporting(false);
        }
    };

    const handleCloseModal = () => { setIsModalOpen(false); setSelectedClassInfo(null); setDetailedClassData(null); };
    const handleCopyToClipboard = (text) => {
        navigator.clipboard.writeText(text).then(() => {
            setToastMessage("Đã sao chép liên kết!");
            setTimeout(() => setToastMessage(null), 2000);
        }, (err) => {
            console.error('Không thể sao chép: ', err);
            alert('Sao chép thất bại!');
        });
    };

    // --- Loading & Error UI ---
    if (loading) { return <div className="flex justify-center items-center h-screen bg-gray-50"><div className="text-center"><svg className="animate-spin h-8 w-8 text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><p className="text-lg text-gray-600">Đang tải dữ liệu...</p></div></div>; }
    if (error) { return <div className="p-8 bg-white shadow-lg rounded-lg max-w-md mx-auto mt-10 text-center"><p className="text-red-600 font-semibold">{error}</p></div>; }

    return (
        <div className="p-4 sm:p-6 lg:p-2 bg-gray-50 h-[calc(100vh-60px)] flex flex-col">
            <Toast message={toastMessage} />
            <div className="w-full">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Danh sách lớp học cần nhập điểm</h1>
                <div className="overflow-y-auto max-h-[calc(100vh-160px)] shadow-lg border-b border-gray-200 sm:rounded-lg w-full">
                    <table className="table-fixed w-full divide-y divide-gray-200">
                        <thead className="bg-blue-100 sticky top-0 z-10">
                            <tr>
                                <th className="w-12 px-2 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">STT</th>
                                <th className="w-32 px-2 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                    <div className="flex items-center"> Mã Lớp Học <span onClick={() => toggleFilter('name')}><FilterIcon /></span></div>
                                    {showFilterInputs['name'] && (<input type="text" placeholder="Lọc..." className="w-full mt-1 p-1 border rounded text-xs text-gray-900 font-normal" value={filters['name']} onChange={(e) => handleFilterChange('name', e.target.value)} onClick={(e) => e.stopPropagation()} />)}
                                </th>
                                <th className="w-64 px-2 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                    <div className="flex items-center"> Tên Khóa học <span onClick={() => toggleFilter('ten_kh')}><FilterIcon /></span></div>
                                    {showFilterInputs['ten_kh'] && (<input type="text" placeholder="Lọc..." className="w-full mt-1 p-1 border rounded text-xs text-gray-900 font-normal" value={filters['ten_kh']} onChange={(e) => handleFilterChange('ten_kh', e.target.value)} onClick={(e) => e.stopPropagation()} />)}
                                </th>
                                <th className="w-40 px-2 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                    <div className="flex items-center"> Tên Giảng viên <span onClick={() => toggleFilter('ten_gv')}><FilterIcon /></span></div>
                                    {showFilterInputs['ten_gv'] && (<input type="text" placeholder="Lọc..." className="w-full mt-1 p-1 border rounded text-xs text-gray-900 font-normal" value={filters['ten_gv']} onChange={(e) => handleFilterChange('ten_gv', e.target.value)} onClick={(e) => e.stopPropagation()} />)}
                                </th>
                                <th className="w-16 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Sĩ số</th>
                                <th className="w-20 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Số Buổi</th>
                                <th className="w-28 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Ngày Bắt Đầu</th>
                                <th className="w-32 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Tài liệu</th>
                                <th className="w-24 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Chấm điểm</th>
                                <th className="w-24 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Hủy</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredClasses.length > 0 ? filteredClasses.map((cls, index) => (
                                <tr key={cls.name} className={`transition-colors duration-200 ${cls.trang_thai === 'Chưa hoàn thành' ? 'bg-yellow-100' : 'bg-white'} hover:bg-gray-100`}>
                                    <td className="px-2 py-4 text-sm text-gray-500">{index + 1}</td>
                                    <td className="px-2 py-4 text-sm font-medium text-gray-900">{cls.name}</td>
                                    <td className="px-2 py-4 text-sm text-gray-800">{cls.ten_kh}</td>
                                    <td className="px-2 py-4 text-sm text-gray-600">{cls.ten_gv}</td>
                                    <td className="px-2 py-4 text-sm text-gray-600 text-center">{cls.si_so}</td>
                                    <td className="px-2 py-4 text-sm text-gray-600 text-center">{cls.so_buoi}</td>
                                    <td className="px-2 py-4 text-sm text-gray-600 text-center">
                                        {cls.ngay_bd ? cls.ngay_bd.split('-').reverse().join('-') : 'N/A'}
                                    </td>

                                    <td className="px-2 py-4 text-center">
                                        {cls.tài_liệu && (
                                            <button onClick={() => handleCopyToClipboard(cls.tài_liệu)} className="text-gray-500 hover:text-blue-600" title="Sao chép liên kết tài liệu">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" className="size-6 mx-auto" viewBox="0 0 16 16"> <path d="M.54 3.87.5 3a2 2 0 0 1 2-2h3.672a2 2 0 0 1 1.414.586l.828.828A2 2 0 0 0 9.828 3h3.982a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2.5a2 2 0 0 1-2-2V3.87zM1 3.5v.372a1 1 0 0 0 .166.524l.828.828a1 1 0 0 0 .707.293H14.5a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1H9.828a1 1 0 0 1-.707-.293L8.293 2.879A1 1 0 0 0 7.586 2H2.5a1 1 0 0 0-1 1v.5z"/> </svg>
                                            </button>
                                        )}
                                    </td>
                                    <td className="px-2 py-2 text-center text-sm font-medium">
                                        <button onClick={() => handleViewDetails(cls)} className="text-indigo-600 hover:text-indigo-900">
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6 mx-auto"> <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" /> </svg>
                                        </button>
                                    </td>
                                    <td className="px-2 py-4 text-center text-sm font-medium">
                                        <button onClick={(e) => handleHuyClick(e, cls)} className="text-red-600 hover:text-red-900 underline"> Hủy </button>
                                    </td>
                                </tr>
                            )) : ( 
                                <tr> <td colSpan="10" className="text-center py-10 text-gray-500">Không có dữ liệu phù hợp.</td> </tr> 
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <EmployeeModal
                    classInfo={detailedClassData}
                    onClose={handleCloseModal}
                    onSave={handleSaveScores}
                    onSaveDraft={handleSaveDraftScores}
                    isLoading={isModalLoading}
                    onImportScores={handleImportScores}
                    isImporting={isImporting} 
                />
            )}

            <WarningPopover
                target={popoverTarget}
                onConfirm={handleConfirmHuy}
                onClose={handleClosePopover}
                isSubmitting={isSubmittingHuy}
            />
        </div>
    );
}