import React, { useState, useEffect, useMemo } from "react";

// Component cho Modal hiển thị và chỉnh sửa danh sách nhân viên
// (KHÔNG THAY ĐỔI)
const EmployeeModal = ({ classData, isLoading, error, onClose, onConfirm, isConfirming }) => {
  const [employeeStatuses, setEmployeeStatuses] = useState({});

  useEffect(() => {
    if (classData && classData.ds_nv) {
      const initialStatuses = classData.ds_nv.reduce((acc, emp) => {
        if (emp.trang_thai === 'Tham gia' || emp.trang_thai === 'Hủy') {
          acc[emp.ma_nv] = emp.trang_thai;
        } else {
          acc[emp.ma_nv] = 'Tham gia'; // Mặc định là 'Tham gia'
        }
        return acc;
      }, {});
      setEmployeeStatuses(initialStatuses);
    }
  }, [classData]);

  // Chuyển hàm formatTime vào đây vì nó được dùng trong Modal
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

  if (!classData) return null;

  const handleStatusChange = (employeeId, status) => {
    setEmployeeStatuses(prev => ({
      ...prev,
      [employeeId]: status
    }));
  };

  const isConfirmDisabled = !classData.ds_nv || classData.ds_nv.length === 0 || classData.ds_nv.some(
    emp => !employeeStatuses[emp.ma_nv]
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      {/* Tăng max-w-5xl để có không gian cho cả 2 bảng */}
      <div className="bg-white rounded-xl shadow-2xl p-6 md:p-8 w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex justify-between items-center mb-4 pb-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">
            Xác nhận Lớp: <span className="text-indigo-600">{classData.name}</span>
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors duration-300">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Khu vực cuộn chứa cả 2 bảng */}
        <div className="flex-grow overflow-y-auto pr-2">
          {isLoading && <div className="text-center text-gray-500 py-8">Đang tải chi tiết lớp học...</div>}
          {error && <div className="text-center text-red-500 py-8"><p>Lỗi khi tải dữ liệu chi tiết:</p><p className="font-mono text-sm mt-1">{error}</p></div>}
          
          {/* Chỉ hiển thị khi có dữ liệu */}
          {!isLoading && !error && classData && (
            <>
              {/* --- BẢNG 1: THÔNG TIN LỊCH HỌC --- */}
              <h3 className="text-lg font-semibold text-gray-700 mb-3">Thông tin Lịch học</h3>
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
                    {classData.ngay_hoc && classData.ngay_hoc.length > 0 ? (
                      classData.ngay_hoc.map((buoi, index) => (
                        <tr key={index} className="bg-white border-b hover:bg-gray-50">
                          <td className="px-6 py-4 font-medium text-gray-900">{index + 1}</td>
                          <td className="px-6 py-4">{buoi.date ? buoi.date.split('-').reverse().join('-') : 'N/A'}</td>
                          <td className="px-6 py-4">{buoi.phong_hoc}</td>
                          <td className="px-6 py-4 font-mono">{formatTime(buoi.gio_bd)}</td>
                          <td className="px-6 py-4 font-mono">{formatTime(buoi.gio_kt)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="text-center py-4 text-gray-500">Chưa có lịch học.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* --- BẢNG 2: DANH SÁCH NHÂN VIÊN (Như cũ) --- */}
              <h3 className="text-lg font-semibold text-gray-700 mb-3">Danh sách Nhân viên</h3>
              <div className="rounded-lg overflow-hidden border">
                <table className="w-full text-sm text-left text-gray-600">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-100 sticky top-0">
                    <tr>
                      <th scope="col" className="px-6 py-3">STT</th>
                      <th scope="col" className="px-6 py-3">Mã nhân viên</th>
                      <th scope="col" className="px-6 py-3">Tên nhân viên</th>
                      <th scope="col" className="px-6 py-3">Bộ phận</th>
                      <th scope="col" className="px-6 py-3">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classData.ds_nv && classData.ds_nv.length > 0 ? (
                      classData.ds_nv.map((employee, index) => (
                        <tr key={employee.ma_nv || index} className="bg-white border-b hover:bg-gray-50">
                          <td className="px-6 py-4 font-medium text-gray-900">{index + 1}</td>
                          <td className="px-6 py-4 font-mono">{employee.ma_nv}</td>
                          <td className="px-6 py-4">{employee.ten_nv}</td>
                          <td className="px-6 py-4">{employee.bo_phan}</td>
                          <td className="px-6 py-4">
                            <select 
                              value={employeeStatuses[employee.ma_nv] || ''}
                              onChange={(e) => handleStatusChange(employee.ma_nv, e.target.value)}
                              className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                            >
                              <option value="" disabled>-- Chọn --</option>
                              <option value="Tham gia">Tham gia</option>
                              <option value="Hủy">Hủy</option>
                            </select>
                          </td>
                        </tr>
                      ))
                    ) : (
                        <tr>
                          <td colSpan="5" className="text-center py-8 text-gray-500">Không có dữ liệu nhân viên trong lớp này.</td>
                        </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Footer của Modal (Không đổi) */}
        <div className="flex justify-end items-center gap-4 pt-4 mt-4 border-t">
          <button onClick={onClose} className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors">
            Hủy
          </button>
          <button 
            onClick={() => onConfirm(employeeStatuses)} 
            disabled={isConfirmDisabled || isConfirming}
            className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors disabled:bg-indigo-300 disabled:cursor-not-allowed flex items-center"
          >
            {isConfirming && (
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
            {isConfirming ? 'Đang xác nhận...' : 'Xác nhận'}
          </button>
        </div>
      </div>
    </div>
  );
};
// --- KẾT THÚC CẬP NHẬT MODAL ---


// Component icon lọc
// (KHÔNG THAY ĐỔI)
const FilterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-funnel-fill inline-block ml-1 cursor-pointer text-gray-400 hover:text-gray-600" viewBox="0 0 16 16">
      <path d="M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.128.test4L10 8.692V13.5a.5.5 0 0 1-.342.474l-3 1.5A.5.5 0 0 1 6 14.5V8.692L1.628 3.834A.5.5 0 0 1 1.5 3.5v-2z"/>
    </svg>
);


// Component chính
export default function XacNhanDangKy() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [selectedClass, setSelectedClass] = useState(null);
  const [detailedClassData, setDetailedClassData] = useState(null);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [modalError, setModalError] = useState(null);
  const [isConfirming, setIsConfirming] = useState(false);
  
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // --- CẬP NHẬT 1: SỬA STATE CỦA FILTERS ---
  const [filters, setFilters] = useState({
    name: '',
    ten_kh: '',
    ten_gv: '',
  });
  // --- KẾT THÚC CẬP NHẬT 1 ---

  const [showFilterInputs, setShowFilterInputs] = useState({});

  const handleFilterChange = (column, value) => {
    setFilters(prev => ({ ...prev, [column]: value }));
  };

  const toggleFilter = (column) => {
    setShowFilterInputs(prev => ({ ...prev, [column]: !prev[column] }));
  };

  const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

  useEffect(() => {
    const fetchClassList = async () => {
      const docType = "Bang lop hoc";
      
      // === THAY ĐỔI 1: YÊU CẦU THÊM 'ngay_bd' ===
      // Xóa 'ngay_hoc' vì không dùng nữa, thêm 'ngay_bd'
      const fields = ["name", "ten_kh", "ten_gv", "si_so", "trang_thai", "so_buoi", "ngay_bd"];
      // === KẾT THÚC THAY ĐỔI 1 ===
      
      const filters = JSON.stringify([["trang_thai", "=", "Chờ xác nhận"]]);
      const limit = 100;

      const API_URL = `http://apps.htmp.vn:8000/api/resource/${docType}?fields=${JSON.stringify(fields)}&filters=${filters}&limit_page_length=${limit}`;

      try {
        setLoading(true);
        setError(null);
        const response = await fetch(API_URL, { headers: { 'Authorization': TOKEN } });
        if (!response.ok) throw new Error(`Lỗi HTTP! Status: ${response.status}`);
        const result = await response.json();

        const rawData = result.data || [];

        // === THAY ĐỔI 2: SẮP XẾP BẰNG 'ngay_bd' ===
        const sortedData = rawData.sort((a, b) => {
            // Sắp xếp dựa trên trường 'ngay_bd' (Date)
            const dateA = a.ngay_bd ? new Date(a.ngay_bd) : new Date(0);
            const dateB = b.ngay_bd ? new Date(b.ngay_bd) : new Date(0);
            
            return dateB - dateA; // Sắp xếp giảm dần (ngày mới nhất lên đầu)
        });
        // === KẾT THÚC THAY ĐỔI 2 ===

        setClasses(sortedData);

      } catch (e) {
        setError(e.message);
        console.error("Lỗi khi fetch danh sách lớp học:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchClassList();
  }, []);

  useEffect(() => {
    if (!selectedClass) return;
    const fetchClassDetails = async () => {
      setIsModalLoading(true);
      setModalError(null);
      const API_URL = `http://apps.htmp.vn:8000/api/resource/Bang lop hoc/${selectedClass.name}`;
      try {
        const response = await fetch(API_URL, { headers: { 'Authorization': TOKEN } });
        if (!response.ok) throw new Error(`Lỗi HTTP! Status: ${response.status}`);
        const result = await response.json();
        setDetailedClassData(result.data);
      } catch(e) {
        setModalError(e.message);
        console.error("Lỗi khi fetch chi tiết lớp học:", e);
      } finally {
        setIsModalLoading(false);
      }
    };
    fetchClassDetails();
  }, [selectedClass]);

  const handleConfirmStatus = async (updatedStatuses) => {
    if (!detailedClassData) return;
    setIsConfirming(true);
    setModalError(null);

    const newSiSo = Object.values(updatedStatuses).filter(status => status === 'Tham gia').length;
    const updatedDsNv = detailedClassData.ds_nv.map(emp => ({
      ...emp,
      trang_thai: updatedStatuses[emp.ma_nv] || emp.trang_thai
    }));
    
    // Gửi payload gọn hơn, chỉ những gì cần update
    const payload = {
      //...detailedClassData, // Không gửi lại toàn bộ data
      trang_thai: "Chờ nhập điểm",
      ds_nv: updatedDsNv,
      si_so: newSiSo
    };

    try {
      const response = await fetch(`http://apps.htmp.vn:8000/api/resource/Bang lop hoc/${detailedClassData.name}`, {
        method: 'PUT',
        headers: {
          'Authorization': TOKEN,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload) // Chỉ gửi các trường thay đổi
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(`Lỗi Server: ${errData.exception || response.statusText}`);
      }
      
      setClasses(prevClasses => 
          prevClasses.filter(c => c.name !== detailedClassData.name)
      );
      
      handleCloseModal();
      
      setShowSuccessToast(true);
      setTimeout(() => {
          setShowSuccessToast(false);
      }, 2000);

    } catch (e) {
      setModalError(e.message);
      console.error("Lỗi khi xác nhận trạng thái:", e);
    } finally {
      setIsConfirming(false);
    }
  };

  const handleViewDetails = (classData) => {
    setSelectedClass(classData);
    setDetailedClassData(null); // Đặt lại chi tiết để trigger loading
  };

  const handleCloseModal = () => {
    setSelectedClass(null);
    setDetailedClassData(null);
    setModalError(null);
  };
  
  // Logic lọc (Không đổi)
  const filteredData = useMemo(() => {
    return classes.filter(item => { 
      return Object.keys(filters).every(key => {
        const filterValue = filters[key];
        if (!filterValue) return true;

        const itemValue = item[key];
        
        const lowerItemValue = itemValue ? itemValue.toString().toLowerCase() : '';
        return lowerItemValue.includes(filterValue.toLowerCase());
      });
    });
  }, [classes, filters]);


  if (loading) return <div className="p-6 text-center text-gray-600">Đang tải dữ liệu...</div>;
  if (error) return (
    <div className="p-4 sm:p-6 md:p-8 text-center">
      <div className="inline-block bg-red-100 text-red-800 p-4 rounded-lg shadow-md max-w-2xl mx-auto">
        <h3 className="font-bold text-lg mb-2">Đã xảy ra lỗi khi tải dữ liệu</h3>
        <pre className="mt-2 text-left text-sm whitespace-pre-wrap bg-red-50 p-3 rounded">{error}</pre>
      </div>
    </div>
  );

 return (
  <div className="p-4 sm:p-6 md:p-4 bg-gray-50 h-[calc(100vh-60px)] flex flex-col">
    {showSuccessToast && (
      <div className="fixed top-5 right-5 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-[100] transition-opacity duration-300">
        Đã xác nhận thành công!
      </div>
    )}

    <div className=" w-full">
      <h1 className="text-3xl font-bold text-gray-800 mb-4">
        Danh sách lớp học cần xác nhận
      </h1>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="overflow-y-auto max-h-[80vh]">
          <table className="w-full table-fixed text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-blue-100 sticky top-0 z-10">
              <tr>
                <th scope="col" className="px-6 py-3 w-12">STT</th>
                <th scope="col" className="px-6 py-3 w-32">
                  <div className="flex items-center">
                    Mã Lớp Học
                    <span onClick={() => toggleFilter('name')}><FilterIcon /></span>
                  </div>
                  {showFilterInputs['name'] && (
                    <input
                      type="text"
                      placeholder="Lọc..."
                      className="w-full mt-1 p-1 border rounded text-xs text-gray-900 font-normal"
                      value={filters['name']}
                      onChange={(e) => handleFilterChange('name', e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}
                </th>
                <th scope="col" className="px-6 py-3 w-64">
                  <div className="flex items-center">
                    Tên Khóa Học
                    <span onClick={() => toggleFilter('ten_kh')}><FilterIcon /></span>
                  </div>
                  {showFilterInputs['ten_kh'] && (
                    <input
                      type="text"
                      placeholder="Lọc..."
                      className="w-full mt-1 p-1 border rounded text-xs text-gray-900 font-normal"
                      value={filters['ten_kh']}
                      onChange={(e) => handleFilterChange('ten_kh', e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}
                </th>
                <th scope="col" className="px-6 py-3 w-40">
                  <div className="flex items-center">
                    Tên Giảng Viên
                    <span onClick={() => toggleFilter('ten_gv')}><FilterIcon /></span>
                  </div>
                  {showFilterInputs['ten_gv'] && (
                    <input
                      type="text"
                      placeholder="Lọc..."
                      className="w-full mt-1 p-1 border rounded text-xs text-gray-900 font-normal"
                      value={filters['ten_gv']}
                      onChange={(e) => handleFilterChange('ten_gv', e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}
                </th>
                <th scope="col" className="px-6 py-3 w-20 text-center">Sĩ Số</th>
                <th scope="col" className="px-6 py-3 w-20 text-center">Số Buổi</th>
                
                {/* Cột "NGÀY BẮT ĐẦU" (Không đổi) */}
                <th scope="col" className="px-6 py-3 w-32">Ngày Bắt Đầu</th>

                <th scope="col" className="px-6 py-3 w-32">Danh Sách NV</th>
                <th scope="col" className="px-6 py-3 w-32">Trạng Thái</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((lopHoc, index) => (
                    <tr key={lopHoc.name} className="bg-white border-b hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">{index + 1}</td>
                      <td className="px-6 py-4 font-mono text-indigo-600">{lopHoc.name}</td>
                      <td className="px-6 py-4">{lopHoc.ten_kh}</td>
                      <td className="px-6 py-4">{lopHoc.ten_gv}</td>
                      
                      <td className="px-6 py-4 text-center">{lopHoc.si_so}</td>
                      <td className="px-6 py-4 text-center">{lopHoc.so_buoi}</td>
                      
                      {/* === THAY ĐỔI 3: HIỂN THỊ 'ngay_bd' === */}
                      <td className="px-6 py-4">
                        {lopHoc.ngay_bd
                          ? lopHoc.ngay_bd.split('-').reverse().join('-') // Định dạng DD-MM-YYYY
                          : 'N/A'
                        }
                      </td>
                      {/* === KẾT THÚC THAY ĐỔI 3 === */}

                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleViewDetails(lopHoc)}
                          className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          Xác nhận
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          {lopHoc.trang_thai}
                        </span>
                      </td>
                    </tr>
                ))
              ) : (
                <tr>
                  {/* Cập nhật colSpan (vẫn là 9) */}
                  <td colSpan="9" className="text-center p-12 text-gray-600 text-lg">
                    Không tìm thấy lớp học nào phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    {selectedClass && (
      <EmployeeModal
        classData={detailedClassData}
        isLoading={isModalLoading}
        error={modalError}
        onClose={handleCloseModal}
        onConfirm={handleConfirmStatus}
        isConfirming={isConfirming}
      />
    )}
  </div>
);

}