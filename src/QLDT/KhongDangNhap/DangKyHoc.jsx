import React, { useState, useEffect, useCallback, useRef } from 'react';

// --- Environment Variables ---
// Chuyển các URL và Token ra đây để dễ quản lý
const API_BASE_URL = "https://apps.htmp.vn:444/api/resource";
const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";
const EMPLOYEE_API_URL = "https://ungdung.htmp.vn/api/dsnvall/";

// --- Modal Component for Course Registration (Đã được cập nhật) ---
const RegistrationModal = ({ course, onClose, onSubmit, selectedJobTitle, allEmployees, employeesLoading }) => {
    
    // --- State cho chế độ ĐƠN (SINGLE) ---
    const [employeeId, setEmployeeId] = useState('');
    const [employeeName, setEmployeeName] = useState('');
    const [department, setDepartment] = useState('');
    const [filteredEmployees, setFilteredEmployees] = useState([]);
    const [isSuggestionsVisible, setIsSuggestionsVisible] = useState(false);
    const [validationError, setValidationError] = useState(null); // Lỗi chức danh
    const suggestionsRef = useRef(null);

    // --- State cho chế độ HÀNG LOẠT (BULK) ---
    // Mỗi nhân viên là một object { manv: '', error: null, hovaten: '', bophan: '' }
    const [bulkEmployees, setBulkEmployees] = useState([{ manv: '', error: null, hovaten: '', bophan: '' }]);

    // --- State CHUNG ---
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null); // Lỗi chung/lỗi submit

    // Quyết định chế độ render
    const isBulkMode = selectedJobTitle === '';

    // --- LOGIC CHUNG ---
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
                setIsSuggestionsVisible(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Reset state khi đổi chế độ (phòng trường hợp modal được tái sử dụng)
    useEffect(() => {
        setError(null);
        setValidationError(null);
        setIsSubmitting(false);
        // Reset state của chế độ ĐƠN
        setEmployeeId('');
        setEmployeeName('');
        setDepartment('');
        setFilteredEmployees([]);
        setIsSuggestionsVisible(false);
        // Reset state của chế độ BULK
        setBulkEmployees([{ manv: '', error: null, hovaten: '', bophan: '' }]);
    }, [course, isBulkMode]);


    // --- LOGIC CHO CHẾ ĐỘ ĐƠN ---

    const handleEmployeeInputChange = (e) => {
        const query = e.target.value.toUpperCase();
        setEmployeeId(query);
        setEmployeeName('');
        setDepartment('');
        setValidationError(null);
        
        if (query) {
            const suggestions = allEmployees.filter(emp =>
                emp.manv.toUpperCase().includes(query) ||
                emp.hovaten.toUpperCase().includes(query)
            );
            setFilteredEmployees(suggestions);
            setIsSuggestionsVisible(true);
        } else {
            setFilteredEmployees([]);
            setIsSuggestionsVisible(false);
        }
    };

    const handleSuggestionClick = (employee) => {
        setEmployeeId(employee.manv);
        setEmployeeName(employee.hovaten);
        setDepartment(employee.bophan);
        setFilteredEmployees([]);
        setIsSuggestionsVisible(false);
        setError(null);
        setValidationError(null);

        // Logic xác thực chức danh (chỉ chạy ở chế độ đơn)
        if (selectedJobTitle && employee.chucdanh !== selectedJobTitle) {
            setValidationError(`Chức danh ${employee.chucdanh} không được phép đăng ký khóa học của ${selectedJobTitle}`);
        }
    };

    // --- LOGIC CHO CHẾ ĐỘ HÀNG LOẠT ---

    // Xử lý khi gõ vào ô input hàng loạt
    const handleBulkInputChange = (index, value) => {
        const newEmployees = [...bulkEmployees];
        newEmployees[index].manv = value.toUpperCase();
        newEmployees[index].error = null; // Xóa lỗi khi người dùng sửa
        setBulkEmployees(newEmployees);
        setError(null); // Xóa lỗi submit chung
    };

    // Thêm một dòng mới
    const addEmployeeRow = () => {
        setBulkEmployees([...bulkEmployees, { manv: '', error: null, hovaten: '', bophan: '' }]);
    };

    // Xóa một dòng
    const removeEmployeeRow = (index) => {
        if (bulkEmployees.length <= 1) return; // Không cho xóa dòng cuối
        const newEmployees = bulkEmployees.filter((_, i) => i !== index);
        setBulkEmployees(newEmployees);
    };

    // Xử lý DÁN (Paste)
    const handlePaste = (e, index) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData('text');
        // Tách các mã bằng dấu xuống dòng, trim và loại bỏ dòng trống
        const pastedIds = pasteData
            .split(/\r?\n/)
            .map(id => id.trim().toUpperCase())
            .filter(id => id !== '');

        if (pastedIds.length === 0) return;

        const newEmployeeList = [...bulkEmployees];
        
        // Cập nhật dòng hiện tại với mã đầu tiên
        newEmployeeList[index] = { ...newEmployeeList[index], manv: pastedIds[0], error: null };

        // Tạo các dòng mới cho các mã còn lại
        const additionalRows = pastedIds.slice(1).map(id => ({
            manv: id,
            error: null,
            hovaten: '',
            bophan: ''
        }));

        // Chèn các dòng mới vào ngay sau vị trí dán
        newEmployeeList.splice(index + 1, 0, ...additionalRows);
        setBulkEmployees(newEmployeeList);
    };

    // --- LOGIC SUBMIT (CHUNG) ---

    // Hàm xác thực danh sách hàng loạt (Phương án A)
    const validateBulkList = () => {
        const uniqueManv = new Set();
        let allValid = true;
        
        const validatedList = bulkEmployees.map(emp => {
            const manv = emp.manv.trim();
            
            // 1. Kiểm tra rỗng
            if (!manv) {
                allValid = false;
                return { ...emp, error: 'Mã không được rỗng' };
            }

            // 2. Kiểm tra trùng lặp trong danh sách
            if (uniqueManv.has(manv)) {
                allValid = false;
                return { ...emp, error: 'Mã bị trùng lặp' };
            }
            uniqueManv.add(manv);

            // 3. Kiểm tra có tồn tại trong allEmployees không
            const validEmployee = allEmployees.find(e => e.manv === manv);
            if (!validEmployee) {
                allValid = false;
                return { ...emp, error: 'Mã NV không tồn tại' };
            }
            
            // Hợp lệ, gán luôn tên và bộ phận để gửi đi
            return { manv: manv, hovaten: validEmployee.hovaten, bophan: validEmployee.bophan, error: null };
        });

        setBulkEmployees(validatedList); // Cập nhật UI để hiển thị lỗi
        return allValid ? validatedList : null; // Trả về danh sách đã được làm sạch nếu hợp lệ
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        let registrationData;

        if (isBulkMode) {
            // --- SUBMIT HÀNG LOẠT ---
            const validatedList = validateBulkList();
            
            if (!validatedList) {
                setError("Có lỗi trong danh sách. Vui lòng kiểm tra các ô báo đỏ.");
                setIsSubmitting(false);
                return;
            }

            // Tạo mảng dữ liệu để gửi đi
            registrationData = validatedList.map(validEmp => ({
                ma_nv: validEmp.manv,
                ten_nv: validEmp.hovaten,
                bo_phan: validEmp.bophan,
                ma_kh: course.ma_kh,
                ten_kh: course.ten_kh,
                tinh_trang: "Chờ xếp lớp",
                ngay_dk: new Date().toISOString().split('T')[0],
            }));

        } else {
            // --- SUBMIT ĐƠN ---
            if (validationError) { // Lỗi chức danh
                setIsSubmitting(false);
                return;
            }
            
            const validEmployee = allEmployees.find(emp => emp.manv === employeeId);
            if (!validEmployee) {
                setError("Mã nhân viên không hợp lệ. Vui lòng chọn từ danh sách gợi ý.");
                setIsSubmitting(false);
                return;
            }

            registrationData = {
                ma_nv: validEmployee.manv,
                ten_nv: validEmployee.hovaten,
                bo_phan: validEmployee.bophan,
                ma_kh: course.ma_kh,
                ten_kh: course.ten_kh,
                tinh_trang: "Chờ xếp lớp",
                ngay_dk: new Date().toISOString().split('T')[0],
            };
        }

        // Gửi dữ liệu (hoặc mảng dữ liệu) lên component cha
        try {
            await onSubmit(registrationData);
            onClose(); // Đóng modal nếu submit thành công (kể cả bulk)
        } catch (submitError) {
            setError(submitError.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- RENDER ---
    if (!course) return null;
    
    // Trạng thái loading riêng khi modal mở
    if (employeesLoading) {
        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                <div className="bg-white rounded-lg p-8 text-center">
                    <div className="h-8 w-8 mx-auto animate-spin rounded-full border-4 border-b-sky-500 border-gray-200"></div>
                    <p className="mt-4 text-gray-700">Đang tải danh sách nhân viên...</p>
                </div>
            </div>
        );
    }

    // Nút "Lưu" chung
    const renderSubmitButton = () => {
        let isDisabled = isSubmitting;
        if (isBulkMode) {
            isDisabled = isSubmitting || bulkEmployees.some(e => !e.manv.trim());
        } else {
            isDisabled = isSubmitting || !employeeName || !!validationError;
        }
        
        return (
            <button type="submit" disabled={isDisabled} className="px-6 py-2 text-sm font-medium text-white bg-sky-600 rounded-md hover:bg-sky-700 disabled:bg-sky-300 disabled:cursor-not-allowed flex items-center min-w-[100px] justify-center">
                {isSubmitting && <div className="h-4 w-4 mr-2 animate-spin rounded-full border-b-2 border-white"></div>}
                {isSubmitting ? 'Đang lưu...' : 'Lưu'}
            </button>
        );
    };

    // Giao diện cho chế độ ĐƠN
    const renderSingleMode = () => (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Left Column (Employee) */}
                <div className="space-y-4">
                    <div className="relative" ref={suggestionsRef}>
                        <label htmlFor="employeeId" className="block text-sm font-medium text-gray-700 mb-1">Mã nhân viên (Tìm kiếm)</label>
                        <input
                            type="text"
                            id="employeeId"
                            value={employeeId}
                            onChange={handleEmployeeInputChange}
                            onFocus={() => { if (employeeId) setIsSuggestionsVisible(true); }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500"
                            placeholder="Nhập mã hoặc tên nhân viên..."
                            required
                            autoComplete="off"
                        />
                        {isSuggestionsVisible && filteredEmployees.length > 0 && (
                            <ul className="absolute z-20 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-60 overflow-y-auto shadow-lg">
                                {filteredEmployees.map((emp) => (
                                    <li key={emp.manv} onClick={() => handleSuggestionClick(emp)} className="px-3 py-2 cursor-pointer hover:bg-sky-100">
                                        {emp.manv} - {emp.hovaten}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    <div>
                        <label htmlFor="employeeName" className="block text-sm font-medium text-gray-700 mb-1">Tên nhân viên</label>
                        <input
                            type="text"
                            id="employeeName"
                            value={employeeName}
                            className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md"
                            readOnly
                            placeholder="Tên sẽ tự động điền"
                        />
                    </div>
                </div>

                {/* Right Column (Course) */}
                <div className="space-y-4">
                    <div>
                        <label htmlFor="courseId" className="block text-sm font-medium text-gray-700 mb-1">Mã khóa học</label>
                        <input type="text" id="courseId" value={course.ma_kh} className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md" readOnly />
                    </div>
                    <div>
                        <label htmlFor="courseName" className="block text-sm font-medium text-gray-700 mb-1">Tên khóa học</label>
                        <input type="text" id="courseName" value={course.ten_kh} className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md" readOnly />
                    </div>
                </div>
            </div>
            {/* Lỗi xác thực chức danh */}
            {validationError && <div className="text-red-600 text-sm mb-4 text-center p-2 bg-red-50 rounded-md">{validationError}</div>}
        </>
    );

    // Giao diện cho chế độ HÀNG LOẠT
    const renderBulkMode = () => (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Left Column (Employee List) */}
                <div className="space-y-4">
                    <label className="block text-sm font-medium text-gray-700">
                        Danh sách Mã nhân viên
                        <span className="text-xs text-gray-500"> (Dán danh sách từ Excel/Notepad)</span>
                    </label>
                    <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                        {bulkEmployees.map((emp, index) => (
                            <div key={index} className="flex items-center space-x-2">
                                <span className="text-gray-500 text-sm w-8 text-right">{index + 1}.</span>
                                <div className="flex-grow">
                                    <input
                                        type="text"
                                        value={emp.manv}
                                        onChange={(e) => handleBulkInputChange(index, e.target.value)}
                                        onPaste={(e) => handlePaste(e, index)}
                                        className={`w-full px-3 py-2 border rounded-md shadow-sm text-sm ${emp.error ? 'border-red-500' : 'border-gray-300'} focus:ring-sky-500 focus:border-sky-500`}
                                        placeholder="Nhập Mã NV"
                                        autoComplete="off"
                                    />
                                    {emp.error && <p className="text-red-600 text-xs mt-1">{emp.error}</p>}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => removeEmployeeRow(index)}
                                    className="text-gray-400 hover:text-red-500 disabled:text-gray-200"
                                    disabled={bulkEmployees.length <= 1}
                                    title="Xóa dòng"
                                >
                                    &times;
                                </button>
                            </div>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={addEmployeeRow}
                        className="text-sm text-sky-600 hover:text-sky-800"
                    >
                        + Thêm dòng
                    </button>
                </div>

                {/* Right Column (Course) */}
                <div className="space-y-4">
                    <div>
                        <label htmlFor="courseId" className="block text-sm font-medium text-gray-700 mb-1">Mã khóa học</label>
                        <input type="text" id="courseId" value={course.ma_kh} className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md" readOnly />
                    </div>
                    <div>
                        <label htmlFor="courseName" className="block text-sm font-medium text-gray-700 mb-1">Tên khóa học</label>
                        <input type="text" id="courseName" value={course.ten_kh} className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md" readOnly />
                    </div>
                </div>
            </div>
            <div className="text-center text-sm text-gray-600 p-2 bg-gray-50 rounded-md mb-4">
                Đang ở chế độ đăng ký hàng loạt cho: <strong>{selectedJobTitle || "Tất cả chức danh"}</strong>.
            </div>
        </>
    );

    // --- RETURN CHÍNH ---
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg shadow-2xl p-6 md:p-8 w-full max-w-3xl mx-4"> {/* Tăng max-w-2xl lên 3xl */}
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold text-gray-800">Đăng ký khóa học</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                </div>

                <form onSubmit={handleSubmit}>
                    
                    {/* Render Giao diện TÙY THEO CHẾ ĐỘ */}
                    {isBulkMode ? renderBulkMode() : renderSingleMode()}

                    {/* Lỗi Submit chung */}
                    {error && (
                        <div className="text-red-600 text-sm mb-4 text-center p-3 bg-red-50 rounded-md whitespace-pre-line">
                            {error}
                        </div>
                    )}

                    {/* Nút Bấm */}
                    <div className="flex justify-end items-center gap-4">
                        <button type="button" onClick={onClose} className="px-6 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200">
                            Hủy
                        </button>
                        {renderSubmitButton()}
                    </div>
                </form>
            </div>
        </div>
    );
};


// --- Main Component for Course List (Đã được cập nhật) ---
const DangKyHoc = () => {
    // State gốc
    const [allCourses, setAllCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [loading, setLoading] = useState(true); // Loading cho khóa học
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [notification, setNotification] = useState('');

    // State mới cho việc lọc theo chức danh
    const [jobTitlePrograms, setJobTitlePrograms] = useState([]);
    const [uniqueJobTitles, setUniqueJobTitles] = useState([]);
    const [selectedJobTitle, setSelectedJobTitle] = useState('Công nhân'); // Mặc định là 'Công nhân'
    const [filteredCourses, setFilteredCourses] = useState([]);
    const [jobTitlesLoading, setJobTitlesLoading] = useState(true);

    // State mới: Tải danh sách nhân viên 1 LẦN DUY NHẤT
    const [allEmployees, setAllEmployees] = useState([]);
    const [employeesLoading, setEmployeesLoading] = useState(true);

    // Effect 1: Fetch tất cả các khóa học
    useEffect(() => {
        const fetchAllCourses = async () => {
            setLoading(true);
            try {
                const fields = encodeURIComponent(JSON.stringify(["ten_kh", "ma_kh"]));
                const doctype = "Bang khoa hoc";
                const url = `${API_BASE_URL}/${doctype}?fields=${fields}&limit=200`;
                const res = await fetch(url, { headers: { "Authorization": TOKEN, "Accept": "application/json" } });
                if (!res.ok) throw new Error(`Lỗi HTTP! Trạng thái: ${res.status}`);
                const data = await res.json();
                setAllCourses(data.data || []);
            } catch (err) {
                console.error("Lỗi fetch danh sách khóa học:", err);
                setError("Không thể tải danh sách khóa học. Vui lòng kiểm tra kết nối mạng hoặc CORS.");
            } finally {
                setLoading(false);
            }
        };
        fetchAllCourses();
    }, []);

    // Effect 2: Fetch dữ liệu chương trình học theo chức danh để lọc
    useEffect(() => {
        const fetchJobTitlePrograms = async () => {
            setJobTitlesLoading(true);
            try {
                const fields = encodeURIComponent(JSON.stringify(["chuc_danh", "ten_kh", "ma_kh"]));
                const doctype = "Bang chuong trinh hoc theo cap bac";
                const url = `${API_BASE_URL}/${doctype}?fields=${fields}&limit=200`;
                const res = await fetch(url, { headers: { "Authorization": TOKEN, "Accept": "application/json" } });
                if (!res.ok) throw new Error(`Lỗi HTTP! Trạng thái: ${res.status}`);
                const data = await res.json();
                const programs = data.data || [];
                setJobTitlePrograms(programs);
                
                const allTitles = [...new Set(programs.map(p => p.chuc_danh).filter(Boolean))];
                
                const specialTitles = ['Giám sát', 'Giám sát cấp cao'];
                const normalTitles = allTitles.filter(title => !specialTitles.includes(title));
                
                const sortedTitles = [...normalTitles.sort(), ...specialTitles];
                
                setUniqueJobTitles(sortedTitles);

            } catch (err) {
                console.error("Lỗi fetch chương trình học:", err);
                setError("Không thể tải danh sách chức danh. Vui lòng kiểm tra kết nối mạng hoặc CORS.");
            } finally {
                setJobTitlesLoading(false);
            }
        };
        fetchJobTitlePrograms();
    }, []);

    // Effect 3: Fetch TẤT CẢ nhân viên (để tối ưu modal)
    useEffect(() => {
        const fetchAllEmployees = async () => {
            setEmployeesLoading(true);
            try {
                const res = await fetch(EMPLOYEE_API_URL);
                if (!res.ok) throw new Error(`Không thể tải danh sách nhân viên. Status: ${res.status}`);
                const data = await res.json();
                setAllEmployees(data || []);
            } catch (err) {
                console.error("Lỗi fetch danh sách nhân viên:", err);
                // Gộp lỗi vào state error chung
                setError(prevError => prevError ? `${prevError}\nKhông thể tải danh sách nhân viên.` : "Không thể tải danh sách nhân viên. Vui lòng kiểm tra API hoặc mạng.");
                setAllEmployees([]);
            } finally {
                setEmployeesLoading(false);
            }
        };
        
        fetchAllEmployees();
    }, []); // Chỉ chạy 1 lần

    // Effect 4: Lọc danh sách khóa học mỗi khi chức danh được chọn thay đổi
    useEffect(() => {
        if (!selectedJobTitle) {
            // Khi selectedJobTitle là '' (Tất cả chức danh), hiển thị TẤT CẢ khóa học
            setFilteredCourses(allCourses);
        } else {
            const courseCodesForJobTitle = jobTitlePrograms
                .filter(p => p.chuc_danh === selectedJobTitle)
                .map(p => p.ma_kh);
            
            const newFilteredCourses = allCourses.filter(course => courseCodesForJobTitle.includes(course.ma_kh));
            setFilteredCourses(newFilteredCourses);
        }
    }, [selectedJobTitle, allCourses, jobTitlePrograms]);

    const handleCourseSelect = (course) => {
        setSelectedCourse(course);
        setIsModalOpen(true);
    };
    
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedCourse(null);
    };

    // --- XỬ LÝ SUBMIT (Đã cập nhật cho logic ĐƠN và HÀNG LOẠT) ---
    const handleRegistrationSubmit = useCallback(async (registrationData) => {
        const doctype = "Bang dang ky khoa hoc";
        const url = `${API_BASE_URL}/${doctype}`;
        
        // --- LOGIC MỚI: KIỂM TRA ĐƠN HOẶC HÀNG LOẠT ---
        const isBulk = Array.isArray(registrationData);

        if (!isBulk) {
            // --- LOGIC ĐĂNG KÝ ĐƠN (Gốc) ---
            try {
                const res = await fetch(url, {
                    method: 'POST',
                    headers: {
                        "Authorization": TOKEN,
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({ data: registrationData }),
                });

                if (!res.ok) {
                    let errorData = { _server_messages: `[{"message":"Lỗi HTTP! Trạng thái: ${res.status}"}]` };
                    try { errorData = await res.json(); } catch {}
                    const serverMessage = JSON.parse(errorData._server_messages || '[]')[0]?.message;
                    throw new Error(serverMessage || `Lỗi HTTP! Trạng thái: ${res.status}`);
                }

                setNotification(`Đăng ký khóa học "${registrationData.ten_kh}" thành công!`);
                setTimeout(() => setNotification(''), 3000);

            } catch (err) {
                console.error("Lỗi khi đăng ký khóa học:", err);
                if (err.message && err.message.includes('Duplicate entry')) {
                    throw new Error("Nhân viên này đã được đăng ký vào khóa học này rồi.");
                }
                throw new Error(err.message || "Không thể hoàn tất đăng ký.");
            }
        } else {
            // --- LOGIC ĐĂNG KÝ HÀNG LOẠT (Mới) ---
            const allRegistrationData = registrationData; // Đây là một mảng
            const total = allRegistrationData.length;
            let successCount = 0;
            const errors = [];
            // const courseName = allRegistrationData[0]?.ten_kh || 'khóa học';

            // Lặp qua từng bản ghi và POST riêng lẻ
            for (const doc of allRegistrationData) {
                try {
                    const res = await fetch(url, {
                        method: 'POST',
                        headers: {
                            "Authorization": TOKEN,
                            "Content-Type": "application/json",
                            "Accept": "application/json"
                        },
                        body: JSON.stringify({ data: doc }),
                    });

                    if (!res.ok) {
                         let errorData = { _server_messages: `[{"message":"Lỗi HTTP ${res.status}"}]` };
                         try { errorData = await res.json(); } catch {}
                         const serverMessage = JSON.parse(errorData._server_messages || '[]')[0]?.message;
                         throw new Error(serverMessage || `Lỗi HTTP! ${res.status}`);
                    }
                    successCount++;
                } catch (err) {
                    const errorMsg = (err.message && err.message.includes('Duplicate entry'))
                        ? `Mã NV ${doc.ma_nv}: Đã được đăng ký.`
                        : `Mã NV ${doc.ma_nv}: ${err.message}`;
                    errors.push(errorMsg);
                }
            }

            // Báo cáo kết quả
            setNotification(`Đăng ký hàng loạt: Thành công ${successCount}/${total}.`);
            setTimeout(() => setNotification(''), 5000); // Cho 5s để đọc

            // Ném lỗi TỔNG HỢP để modal hiển thị
            if (errors.length > 0) {
                const displayErrors = errors.slice(0, 5).join('\n- ');
                const moreErrors = errors.length > 5 ? `\n... và ${errors.length - 5} lỗi khác.` : '';
                throw new Error(`Đã có ${errors.length} lỗi:\n- ${displayErrors}${moreErrors}`);
            }
        }
    }, []); // API_BASE_URL và TOKEN là hằng số nên dependencies rỗng

    const handleJobTitleChange = (e) => {
        setSelectedJobTitle(e.target.value);
    };

    // Cập nhật: chỉ loading khi tải khóa học và chức danh (danh sách NV tải ngầm)
    if (loading || jobTitlesLoading) return <div className="p-4 text-center text-gray-500">Đang tải dữ liệu...</div>;
    // Lỗi sẽ hiển thị nếu có bất kỳ lỗi nào (kể cả lỗi tải NV)
    if (error) return <div className="p-4 text-center text-red-500 whitespace-pre-line">{error}</div>;

    return (
        <div className="h-full flex flex-col bg-white rounded-lg shadow-md">
            {notification && (
                <div className="absolute top-5 right-5 bg-green-500 text-white py-2 px-4 rounded-lg shadow-lg animate-bounce z-50">
                    {notification}
                </div>
            )}

            <div className="p-4 border-b flex items-center space-x-4">
                <label htmlFor="jobTitleSelect" className="text-lg font-semibold text-gray-800 shrink-0">Chọn chức danh:</label>
                <select 
                    id="jobTitleSelect"
                    value={selectedJobTitle}
                    onChange={handleJobTitleChange}
                    className="w-full md:w-1/2 lg:w-1/2 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-sky-500 focus:border-sky-500"
                >
                    {/* Thêm option "Tất cả" với value rỗng */}
                    <option value="">-- Tất cả chức danh --</option>
                    {uniqueJobTitles.map(title => (
                        <option key={title} value={title}>{title}</option>
                    ))}
                </select>
            </div>

            <div className="flex-grow overflow-y-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-200 text-gray-700 uppercase text-xs sticky top-0">
                        <tr>
                            <th scope="col" className="px-4 py-3">Bấm vào khóa học để đăng ký 👇</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {filteredCourses.length > 0 ? (
                            filteredCourses.map(course => (
                                <tr
                                    key={course.ma_kh}
                                    onClick={() => handleCourseSelect(course)}
                                    className="cursor-pointer hover:bg-sky-100 transition-colors duration-200"
                                >
                                    <td className="px-4 py-3 font-medium text-gray-800">{course.ten_kh}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td className="px-4 py-4 text-center text-gray-500">
                                    {selectedJobTitle === '' ? 'Không có khóa học nào.' : 'Không có khóa học nào phù hợp với chức danh đã chọn.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <RegistrationModal
                    course={selectedCourse}
                    onClose={handleCloseModal}
                    onSubmit={handleRegistrationSubmit}
                    selectedJobTitle={selectedJobTitle}
                    
                    // Truyền danh sách nhân viên và trạng thái loading xuống modal
                    allEmployees={allEmployees}
                    employeesLoading={employeesLoading}
                />
            )}
        </div>
    );
};

export default DangKyHoc;