import React, { useState, useEffect, useMemo } from 'react';
import ModelXacNhanDangKy from './ModelDanhSachLopHoanThanh';

// --- CONSTANTS ---
const API_BASE_URL = 'https://apps.htmp.vn:444/api/resource';
const API_METHOD_URL = 'https://apps.htmp.vn:444/api/method';
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948"; // Replace with your actual token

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

const FilterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-funnel-fill inline-block ml-1 cursor-pointer hover:text-gray-600" viewBox="0 0 16 16">
        <path d="M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.128.334L10 8.692V13.5a.5.5 0 0 1-.342.474l-3 1.5A.5.5 0 0 1 6 14.5V8.692L1.628 3.834A.5.5 0 0 1 1.5 3.5v-2z" />
    </svg>
);


// --- MAIN COMPONENT ---
export default function DanhSachLopHoanThanh() {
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
    
    // --- STATE MỚI: Quản lý bộ lọc "Sĩ số NG > 0" ---
    const [filterOnlyNG, setFilterOnlyNG] = useState(false);

    const handleFilterChange = (column, value) => { setFilters(prev => ({ ...prev, [column]: value })); };
    const toggleFilter = (column) => { setShowFilterInputs(prev => ({ ...prev, [column]: !prev[column] })); };

    const fetchClassList = async () => {
        setLoading(true); setError(null);
        
        const doctype = 'Bang lop hoc';
        const apiFilters = JSON.stringify([["trang_thai", "=", "Hoàn thành"]]);
        
        const fields = JSON.stringify(["name", "ten_kh", "ten_gv", "si_so", "so_ng", "tài_liệu", "trang_thai", "so_buoi", "ngay_bd"]);
        const listApiUrl = `${API_BASE_URL}/${encodeURIComponent(doctype)}?fields=${encodeURIComponent(fields)}&filters=${encodeURIComponent(apiFilters)}&limit_page_length=100`;
        
        const customApiUrl = `${API_METHOD_URL}/ql_cong_viec_htmp.api.bieudo_qldt.get_lop_ng_thieu_ghi_chu`;

        try {
            const [listRes, customRes] = await Promise.all([
                fetch(listApiUrl, { headers: { 'Authorization': TOKEN } }),
                fetch(customApiUrl, { headers: { 'Authorization': TOKEN } })
            ]);

            if (!listRes.ok) throw new Error(`Lỗi HTTP! Trạng thái lớp: ${listRes.status}`);
            if (!customRes.ok) throw new Error(`Lỗi HTTP! Trạng thái Custom API: ${customRes.status}`);

            const listResult = await listRes.json();
            const customResult = await customRes.json();

            const rawData = listResult.data || [];
            
            const classesMissingNoteArray = customResult.message || [];
            const classesWithNgMissingNote = new Set(classesMissingNoteArray);

            const sortedData = rawData.sort((a, b) => {
                const dateA = a.ngay_bd ? new Date(a.ngay_bd) : new Date(0);
                const dateB = b.ngay_bd ? new Date(b.ngay_bd) : new Date(0);
                return dateB - dateA; 
            }).map(cls => ({
                ...cls,
                hasNgMissingNote: classesWithNgMissingNote.has(cls.name)
            }));
            
            setClassData(sortedData);
        } catch (e) {
            console.error("Lỗi khi fetch danh sách lớp học:", e);
            setError("Không thể tải danh sách lớp học. Vui lòng kiểm tra lại kết nối hoặc API Custom.");
        } finally { setLoading(false); }
    };

    useEffect(() => {
        const handleFilterEvent = (e) => {
            const courseName = e.detail;
            setFilters(prev => ({ ...prev, ten_kh: courseName }));
            setShowFilterInputs(prev => ({ ...prev, ten_kh: true }));
        };

        window.addEventListener('filterCourseFromChart', handleFilterEvent);

        const params = new URLSearchParams(window.location.search);
        const tenKhFromUrl = params.get('ten_kh');

        if (tenKhFromUrl) {
            setFilters(prev => ({ ...prev, ten_kh: tenKhFromUrl }));
            setShowFilterInputs(prev => ({ ...prev, ten_kh: true }));
        }

        fetchClassList(); 

        return () => {
            window.removeEventListener('filterCourseFromChart', handleFilterEvent);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const filteredClasses = useMemo(() => {
        return classData.filter(item => {
            // Lọc theo các text input
            const textMatch = Object.keys(filters).every(key => {
                const filterValue = filters[key];
                if (!filterValue) return true;
                const itemValue = item[key];
                const lowerItemValue = itemValue ? itemValue.toString().toLowerCase() : '';
                return lowerItemValue.includes(filterValue.toLowerCase());
            });

            // --- LOGIC LỌC MỚI: Chỉ lấy Sĩ số NG > 0 nếu nút lọc đang bật ---
            const ngMatch = filterOnlyNG ? (item.so_ng && item.so_ng > 0) : true;

            return textMatch && ngMatch;
        });
    }, [classData, filters, filterOnlyNG]);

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

    const handleSaveScoresGeneric = async (updatedEmployees, newStatus) => {
        if (!detailedClassData || !detailedClassData.ds_nv) {
            console.error("Missing detailed class data for saving.");
            alert("Lỗi: Không có đủ thông tin lớp học để lưu.");
            return;
        }

        const finalDsNv = detailedClassData.ds_nv.map(originalNv => {
            const updatedNvData = updatedEmployees.find(u => u.name === originalNv.name);
            let employeePayload = { ...originalNv };

            let newEmployeeStatus;
            if (newStatus === "Chưa hoàn thành") {
                newEmployeeStatus = "Tham gia";
            } else { 
                newEmployeeStatus = originalNv.trang_thai; 
            }
            employeePayload.trang_thai = newEmployeeStatus;

            if (updatedNvData) {
                 employeePayload = {
                     ...employeePayload,
                     diem_lt: updatedNvData.diem_lt,
                     diem_th: updatedNvData.diem_th,
                     ket_qua: updatedNvData.ket_qua,
                     ghi_chu: updatedNvData.ghi_chu,
                 };
            }
            delete employeePayload.diem_lt_error;
            delete employeePayload.diem_th_error;
            delete employeePayload.ghi_chu_error;

            return employeePayload;
        });

        const countNG = finalDsNv.filter(nv => nv.ket_qua === 'NG').length;

        const parentPayload = {
            ds_nv: finalDsNv,
            ngay_hoc: detailedClassData.ngay_hoc || [], 
            trang_thai: newStatus,
            so_ng: countNG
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
            fetchClassList();
        } catch (error) { console.error("Lỗi khi hủy lớp:", error); alert("Đã có lỗi xảy ra. Không thể hủy lớp."); }
        finally { setIsSubmittingHuy(false); }
    };

    const handleImportScores = () => {
        if (!detailedClassData) {
            alert("Lỗi: Không có thông tin lớp học.");
            return;
        }

        setIsImporting(true);

        const frappeMethod = "YOUR_APP_NAME.bang_lop_hoc.bang_lop_hoc.import_scores_from_csv";

        window.frappe.call({
            method: frappeMethod,
            args: { class_name: detailedClassData.name },
            callback: (r) => {
                setIsImporting(false);
                if (r.message && !r._server_messages) {
                    setDetailedClassData(r.message); 
                } else {
                    const errorMsg = r.message || (r._server_messages ? JSON.parse(r._server_messages).join(', ') : "Lỗi không xác định");
                    window.frappe.msgprint({
                        title: 'Lỗi khi tải điểm',
                        indicator: 'red',
                        message: errorMsg
                    });
                }
            },
            error: (r) => {
                setIsImporting(false);
                window.frappe.msgprint({
                    title: 'Lỗi máy chủ',
                    indicator: 'red',
                    message: "Lỗi kết nối máy chủ khi tải điểm. Vui lòng kiểm tra Console (F12)."
                });
                console.error(r);
            }
        });
    };

    const handleCloseModal = () => { setIsModalOpen(false); setSelectedClassInfo(null); setDetailedClassData(null); };
    
    const handleCopyToClipboard = (text) => { 
        if (!text) return;
        navigator.clipboard.writeText(text).then(() => {
            setToastMessage("✅ Đã sao chép liên kết tài liệu!");
            setTimeout(() => setToastMessage(null), 2000);
        }).catch(err => {
            console.error('Lỗi khi copy:', err);
        });
    };

    if (loading) { return <div className="flex justify-center items-center h-screen bg-gray-50"><div className="text-center"><svg className="animate-spin h-8 w-8 text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><p className="text-lg text-gray-600">Đang tải dữ liệu...</p></div></div>; }
    if (error) { return <div className="p-8 bg-white shadow-lg rounded-lg max-w-md mx-auto mt-10 text-center"><p className="text-red-600 font-semibold">{error}</p></div>; }

    return (
        <div id="bang-lich-su-lop" className="p-4 sm:p-6 lg:p-2 bg-gray-50 h-[calc(100vh-60px)] flex flex-col">
            <Toast message={toastMessage} />
            <div className="w-full">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Lịch sử lớp học đã hoàn thành</h1>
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
                                
                                {/* --- CỘT SĨ SỐ NG CÓ TÍNH NĂNG CLICK ĐỂ LỌC --- */}
                                <th 
                                    className="w-24 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-blue-200 transition-colors select-none"
                                    onClick={() => setFilterOnlyNG(!filterOnlyNG)}
                                    title="Click để chỉ hiện các lớp có Sĩ số NG > 0"
                                >
                                    <div className="flex items-center justify-center">
                                        Sĩ số NG 
                                        <span className={`ml-1 transition-colors ${filterOnlyNG ? 'text-blue-700 font-extrabold' : 'text-gray-400'}`}>
                                            <FilterIcon />
                                        </span>
                                    </div>
                                </th>
                                
                                <th className="w-20 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Số Buổi</th>
                                <th className="w-28 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Ngày Bắt Đầu</th>
                                <th className="w-32 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Tài liệu</th>
                                <th className="w-24 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Xem điểm</th>
                                <th className="w-24 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Hủy</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredClasses.length > 0 ? filteredClasses.map((cls, index) => {
                                let rowBgClass = 'bg-white hover:bg-gray-100';
                                if (cls.hasNgMissingNote) {
                                    rowBgClass = 'bg-red-100 hover:bg-red-200';
                                } else if (cls.trang_thai === 'Chưa hoàn thành') {
                                    rowBgClass = 'bg-yellow-100 hover:bg-yellow-200';
                                }

                                return (
                                    <tr key={cls.name} className={`transition-colors duration-200 ${rowBgClass}`}>
                                        <td className="px-2 py-4 text-sm text-gray-500">{index + 1}</td>
                                        <td className="px-2 py-4 text-sm font-medium text-gray-900">{cls.name}</td>
                                        <td className="px-2 py-4 text-sm text-gray-800">{cls.ten_kh}</td>
                                        <td className="px-2 py-4 text-sm text-gray-600">{cls.ten_gv}</td>
                                        <td className="px-2 py-4 text-sm text-gray-600 text-center">{cls.si_so}</td>
                                        
                                        <td className={`px-2 py-4 text-sm text-center font-bold ${cls.so_ng > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                                            {cls.so_ng || 0}
                                        </td>
                                        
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
                                );
                            }) : ( 
                                <tr> <td colSpan="11" className="text-center py-10 text-gray-500">Không có dữ liệu phù hợp.</td> </tr> 
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <ModelXacNhanDangKy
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