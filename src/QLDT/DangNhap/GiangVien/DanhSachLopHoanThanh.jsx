import React, { useState, useEffect, useMemo } from 'react';

// --- CONSTANTS ---
const API_BASE_URL = 'https://apps.htmp.vn:444/api/resource';
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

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

const Toast = ({ message, show }) => {
    if (!show) {
        return null;
    }
    return (
        <div className="fixed top-5 right-5 bg-green-500 text-white py-2 px-4 rounded-lg shadow-lg animate-bounce z-50">
            {message}
        </div>
    );
};

const StatusBadge = ({ status }) => {
    let colorClasses = '';
    switch (status) {
        case 'Chờ xác nhận':
            colorClasses = 'bg-yellow-100 text-yellow-800';
            break;
        case 'Chưa hoàn thành':
             colorClasses = 'bg-yellow-100 text-yellow-800';
             break;
        case 'Chờ nhập điểm':
            colorClasses = 'bg-orange-100 text-orange-800';
            break;
        case 'Hoàn thành':
            colorClasses = 'bg-green-300 text-green-800';
            break;
        default:
            colorClasses = 'bg-gray-100 text-gray-800';
    }
    return (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClasses}`}>
            {status || 'N/A'}
        </span>
    );
};

// Component Modal hiển thị chi tiết lớp học (Lịch học + Điểm NV)
const EmployeeModal = ({ classInfo, onClose, isLoading }) => {

    // JSX render bảng lịch học
    const renderScheduleTable = () => {
        if (!classInfo?.ngay_hoc || classInfo.ngay_hoc.length === 0) {
            return <p className="text-center text-gray-500 py-4">Không có thông tin lịch học.</p>;
        }
        return (
            <div className="mb-6 rounded-lg overflow-hidden border">
                <table className="w-full text-sm text-left text-gray-600">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-100">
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

    // JSX render bảng điểm nhân viên
    const renderEmployeeTable = () => {
        const employees = classInfo?.ds_nv?.filter(nv => nv.trang_thai === 'Tham gia') || [];

        if (employees.length === 0) {
            return <p className="text-gray-600 text-center py-10">Không có nhân viên nào 'Tham gia' trong lớp học này.</p>;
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
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {employees.map((nv, index) => (
                            <tr key={nv.name || index} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{index + 1}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{nv.ma_nv}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{nv.ten_nv}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{nv.bo_phan}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900">
                                    {nv.diem_lt ?? 'N/A'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900">
                                    {nv.diem_th ?? 'N/A'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">
                                    <span className={`${nv.ket_qua === 'OK' ? 'text-green-600' : nv.ket_qua === 'NG' ? 'text-red-600' : 'text-gray-600'}`}>
                                        {nv.ket_qua || 'N/A'}
                                    </span>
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
                    <h2 className="text-2xl font-bold text-gray-800">Chi Tiết Lớp Học - {classInfo?.name}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-3xl font-light">&times;</button>
                </div>
                <div className="flex-grow overflow-y-auto pr-2">
                    {isLoading ? (
                        <div className="flex justify-center items-center h-48">
                            <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        </div>
                    ) : classInfo ? (
                        <>
                            <h3 className="text-lg font-semibold text-gray-700 mb-2">Thông tin Lịch học</h3>
                            {renderScheduleTable()}
                            <h3 className="text-lg font-semibold text-gray-700 mb-2 mt-6">Kết quả Học viên</h3>
                            {renderEmployeeTable()}
                        </>
                    ) : (
                         <p className="text-center text-red-500 py-8">Không thể tải chi tiết lớp học.</p>
                    )}
                </div>
                 <div className="flex justify-end pt-4 mt-4 border-t flex-shrink-0">
                   <button onClick={onClose} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded">Đóng</button>
                 </div>
            </div>
        </div>
    );
};

const FilterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-funnel-fill inline-block ml-1 cursor-pointer text-gray-400 hover:text-gray-600" viewBox="0 0 16 16">
        <path d="M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.128.334L10 8.692V13.5a.5.5 0 0 1-.342.474l-3 1.5A.5.5 0 0 1 6 14.5V8.692L1.628 3.834A.5.5 0 0 1 1.5 3.5v-2z"/>
    </svg>
);

// --- MAIN COMPONENT ---
export default function LichSuLopHoc() { // Đổi tên component
    const [classData, setClassData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedClassData, setSelectedClassData] = useState(null);
    const [isModalLoading, setIsModalLoading] = useState(false);
    
    const [filters, setFilters] = useState({ name: '', ten_kh: '', ten_gv: '' });
    const [showFilterInputs, setShowFilterInputs] = useState({});

    const handleFilterChange = (column, value) => { setFilters(prev => ({ ...prev, [column]: value })); };
    const toggleFilter = (column) => { setShowFilterInputs(prev => ({ ...prev, [column]: !prev[column] })); };

    const fetchClassList = async () => {
        setLoading(true);
        setError(null);
        const doctype = 'Bang lop hoc';
        const apiFilters = JSON.stringify([["trang_thai", "=", "Hoàn thành"]]);
        // Lấy trường mới, bỏ trường cũ + ngay_hoc để sắp xếp
        const fields = JSON.stringify(["name","ten_kh","ten_gv","si_so","trang_thai", "so_buoi", "ngay_hoc"]);
        // Xóa order_by
        const listApiUrl = `${API_BASE_URL}/${encodeURIComponent(doctype)}?fields=${encodeURIComponent(fields)}&filters=${encodeURIComponent(apiFilters)}&limit_page_length=100`;
        
        try {
            const response = await fetch(listApiUrl, { headers: { 'Authorization': TOKEN } });
            if (!response.ok) throw new Error(`Lỗi HTTP! Trạng thái: ${response.status}`);
            const result = await response.json();

            // Sắp xếp client-side
            const rawData = result.data || [];
            const sortedData = rawData.sort((a, b) => {
                const buoiA = (a.ngay_hoc && a.ngay_hoc.length > 0) ? a.ngay_hoc[0] : {};
                const buoiB = (b.ngay_hoc && b.ngay_hoc.length > 0) ? b.ngay_hoc[0] : {};
                // Ưu tiên ngày có dữ liệu lên trước
                const dateValidA = buoiA.date && buoiA.gio_bd;
                const dateValidB = buoiB.date && buoiB.gio_bd;
                if(dateValidA && !dateValidB) return -1;
                if(!dateValidA && dateValidB) return 1;
                // Nếu cả hai đều hợp lệ hoặc không hợp lệ, so sánh
                const dateA = dateValidA ? new Date(buoiA.date + 'T' + buoiA.gio_bd) : new Date(0);
                const dateB = dateValidB ? new Date(buoiB.date + 'T' + buoiB.gio_bd) : new Date(0);
                return dateB - dateA; // Sắp xếp giảm dần
            });

            setClassData(sortedData);
        } catch (e) {
            console.error("Lỗi khi fetch danh sách lớp học:", e);
            setError("Không thể tải danh sách lớp học.");
        } finally {
            setLoading(false);
        }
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
        setIsModalOpen(true);
        setIsModalLoading(true);
        setSelectedClassData(null);
        const doctype = 'Bang lop hoc';
        const detailApiUrl = `${API_BASE_URL}/${encodeURIComponent(doctype)}/${encodeURIComponent(classInfo.name)}`;
        try {
            const response = await fetch(detailApiUrl, { headers: { 'Authorization': TOKEN } });
            if (!response.ok) throw new Error(`Lỗi HTTP! Trạng thái: ${response.status}`);
            const result = await response.json();
            setSelectedClassData(result.data);
        } catch (e) { console.error(`Lỗi fetch chi tiết lớp ${classInfo.name}:`, e); setSelectedClassData(null); }
        finally { setIsModalLoading(false); }
    };

    const handleCloseModal = () => { setIsModalOpen(false); setSelectedClassData(null); };

    if (loading) { return <div className="flex justify-center items-center h-screen bg-gray-50"><div className="text-center"><svg className="animate-spin h-8 w-8 text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><p className="text-lg text-gray-600">Đang tải dữ liệu...</p></div></div>; }
    if (error) { return <div className="p-8 bg-white shadow-lg rounded-lg max-w-md mx-auto mt-10 text-center"><p className="text-red-600 font-semibold">{error}</p></div>; }

    return (
        <div className="p-4 sm:p-6 lg:p-2 bg-gray-50 h-[calc(100vh-60px)] flex flex-col">
            <div className="w-full">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">Lịch sử lớp đã hoàn thành</h1>
                <div className="overflow-y-auto max-h-[570px] shadow-lg border-b border-gray-200 sm:rounded-lg w-full">
                    <table className="table-fixed w-full divide-y divide-gray-200">
                        <thead className="bg-blue-100 sticky top-0">
                            <tr>
                                <th className="w-12 px-2 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">STT</th>
                                <th className="w-32 px-2 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                    <div className="flex items-center"> Mã Lớp Học <span onClick={() => toggleFilter('name')}><FilterIcon /></span></div>
                                    {showFilterInputs['name'] && (<input type="text" placeholder="Lọc..." className="w-full mt-1 p-1 border rounded text-xs" value={filters['name']} onChange={(e) => handleFilterChange('name', e.target.value)} onClick={(e) => e.stopPropagation()} />)}
                                </th>
                                <th className="w-64 px-2 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                    <div className="flex items-center"> Tên Khóa học <span onClick={() => toggleFilter('ten_kh')}><FilterIcon /></span></div>
                                    {showFilterInputs['ten_kh'] && (<input type="text" placeholder="Lọc..." className="w-full mt-1 p-1 border rounded text-xs" value={filters['ten_kh']} onChange={(e) => handleFilterChange('ten_kh', e.target.value)} onClick={(e) => e.stopPropagation()} />)}
                                </th>
                                <th className="w-40 px-2 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                    <div className="flex items-center"> Tên Giảng viên <span onClick={() => toggleFilter('ten_gv')}><FilterIcon /></span></div>
                                    {showFilterInputs['ten_gv'] && (<input type="text" placeholder="Lọc..." className="w-full mt-1 p-1 border rounded text-xs" value={filters['ten_gv']} onChange={(e) => handleFilterChange('ten_gv', e.target.value)} onClick={(e) => e.stopPropagation()} />)}
                                </th>
                                <th className="w-20 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Sĩ số</th>
                                <th className="w-20 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Số Buổi</th>
                                <th className="w-24 px-2 py-3 text-center text-xs font-bold text-gray-600 uppercase tracking-wider">Chi tiết</th>
                                <th className="w-24 px-2 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Trạng thái</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredClasses.length > 0 ? filteredClasses.map((cls, index) => (
                                <tr key={cls.name} className="hover:bg-gray-50 transition-colors duration-200">
                                    <td className="px-2 py-4 text-sm text-gray-500">{index + 1}</td>
                                    <td className="px-2 py-4 text-sm font-medium text-gray-900">{cls.name}</td>
                                    <td className="px-2 py-4 text-sm text-gray-800">{cls.ten_kh}</td>
                                    <td className="px-2 py-4 text-sm text-gray-600">{cls.ten_gv}</td>
                                    <td className="px-2 py-4 text-sm text-gray-600 text-center">{cls.si_so}</td>
                                    <td className="px-2 py-4 text-sm text-gray-600 text-center">{cls.so_buoi}</td>
                                    <td className="px-2 py-4 text-center text-sm font-medium"> <button onClick={() => handleViewDetails(cls)} className="text-indigo-600 hover:text-indigo-900">Xem</button> </td>
                                    <td className="px-2 py-4"><StatusBadge status={cls.trang_thai} /></td>
                                </tr>
                            )) : ( <tr> <td colSpan="8" className="text-center py-10 text-gray-500">Không có dữ liệu phù hợp.</td> </tr> )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <EmployeeModal
                    classInfo={selectedClassData}
                    onClose={handleCloseModal}
                    isLoading={isModalLoading}
                />
            )}
        </div>
    );
}