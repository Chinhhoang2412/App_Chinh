import React, { useEffect, useState, useMemo } from "react";
import Select from "react-select";

const TOKEN = "token 422e900aa1fee43:d0cc88ed0f4c948";

const phongHocOptions = [
    "P1_T1", "P2_T1", "P3_T1", "P4_T2", "P5_T2", "P6_T3", "P8_T3", "P_DAOTAO_LT_T3", "P_DAOTAO_TH_T3"
].map((p) => ({ value: p, label: p }));

const FilterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-funnel-fill inline-block ml-1 cursor-pointer text-gray-400 hover:text-gray-600" viewBox="0 0 16 16">
        <path d="M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.128.334L10 8.692V13.5a.5.5 0 0 1-.342.474l-3 1.5A.5.5 0 0 1 6 14.5V8.692L1.628 3.834A.5.5 0 0 1 1.5 3.5v-2z"/>
    </svg>
);

const ConfirmationPopover = ({ target, onConfirm, onCancel }) => {
    if (!target) return null;
    const style = { position: 'fixed', top: `${target.rect.bottom}px`, left: `${target.rect.right}px`, transform: 'translateX(-100%) translateY(10px)' };
    return (
        <div className="fixed inset-0 z-50" onClick={onCancel}>
            <div style={style} className="relative bg-white rounded-md shadow-lg p-4 border min-w-max" onClick={(e) => e.stopPropagation()}>
                <div className="absolute top-0 -translate-y-full w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[10px] border-b-white drop-shadow-md" style={{ right: `${target.rect.width / 2}px`, transform: 'translateX(50%)' }}></div>
                <p className="text-center text-sm text-gray-800 mb-3">Bạn có chắc chắn muốn hủy đăng ký này?</p>
                <div className="flex justify-center gap-2">
                    <button onClick={onCancel} className="px-3 py-1 text-xs rounded bg-gray-200 hover:bg-gray-300 font-semibold">Hủy</button>
                    <button onClick={() => onConfirm(target.id)} className="px-3 py-1 text-xs rounded bg-red-600 text-white hover:bg-red-700 font-semibold">OK</button>
                </div>
            </div>
        </div>
    );
};

const WarningPopover = ({ target, message, onClose }) => {
    if (!target) return null;
    const style = { position: 'fixed', top: `${target.rect.bottom}px`, left: `${target.rect.right}px`, transform: 'translateX(-100%) translateY(10px)' };
    return (
        <div className="fixed inset-0 z-50" onClick={onClose}>
            <div style={style} className="relative bg-white rounded-md shadow-lg p-4 border min-w-max" onClick={(e) => e.stopPropagation()}>
                <div className="absolute top-0 -translate-y-full w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[10px] border-b-white drop-shadow-md" style={{ right: `${target.rect.width / 2}px`, transform: 'translateX(50%)' }}></div>
                <p className="text-center text-sm text-gray-800 mb-3">{message}</p>
                <div className="flex justify-center">
                    <button onClick={onClose} className="px-4 py-1 text-xs rounded bg-blue-500 text-white hover:bg-blue-600 font-semibold">Đã hiểu</button>
                </div>
            </div>
        </div>
    );
};

export default function DanhSachDangKy() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const [formData, setFormData] = useState({
        ma_gv: "",
        ma_kh: "",
        ten_kh: "",
        so_buoi: 0, 
        ngay_hoc: [], 
        si_so: "",
        trang_thai: "Chờ xác nhận",
        ds_nv: []
        // Lưu ý: không cần thêm ngay_bd ở đây vì nó được tạo lúc submit
    });

    const [formErrors, setFormErrors] = useState({});
    const [allLecturers, setAllLecturers] = useState([]);
    const [modalNvOptions, setModalNvOptions] = useState([]);
    const [isModalLoading, setIsModalLoading] = useState(false);
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRows, setSelectedRows] = useState([]);
    const [filters, setFilters] = useState({ ma_nv: '', ten_nv: '', ma_kh: '', bo_phan: '', ngay_dk: '' });
    const [showFilterInputs, setShowFilterInputs] = useState({});
    const [toast, setToast] = useState("");
    const [allCourses, setAllCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [cancelTarget, setCancelTarget] = useState(null);
    const [courseMismatchWarning, setCourseMismatchWarning] = useState(null);

    const resetFormData = () => { 
        setFormData({
            ma_gv: "",
            ma_kh: "",
            ten_kh: "",
            so_buoi: 0, 
            ngay_hoc: [], 
            si_so: "",
            trang_thai: "Chờ xác nhận",
            ds_nv: []
        }); 
    };

    const fetchAllLecturers = async () => { try { const res = await fetch("https://ungdung.htmp.vn/api/dsnvall/"); const data = await res.json(); setAllLecturers(data || []); } catch (err) { console.error("Lỗi fetch toàn bộ NV:", err); } };
    const fetchAllCourses = async () => { try { const fields = encodeURIComponent(JSON.stringify(["ma_kh", "ten_kh"])); const res = await fetch(`https://apps.htmp.vn:444/api/resource/Bang%20khoa%20hoc?fields=${fields}&limit=200`, { headers: { "Authorization": TOKEN } }); const data = await res.json(); setAllCourses(data.data || []); } catch (err) { console.error("Lỗi fetch danh sách khóa học:", err); } };
    const fetchRegistrations = async (courseCode) => { setLoading(true); try { let apiFilterArray = [["tinh_trang", "=", "Chờ xếp lớp"]]; if (courseCode) { apiFilterArray.push(["ma_kh", "=", courseCode]); } const apiFilters = encodeURIComponent(JSON.stringify(apiFilterArray)); const fields = encodeURIComponent(JSON.stringify(["name", "ma_nv", "ten_nv", "ma_kh", "tinh_trang", "ngay_dk","bo_phan"])); const res = await fetch(`https://apps.htmp.vn:444/api/resource/Bang%20dang%20ky%20khoa%20hoc?fields=${fields}&filters=${apiFilters}&limit=100`, { headers: { "Authorization": TOKEN } }); const data = await res.json(); setRegistrations(data.data || []); } catch (err) { console.error("Lỗi fetch danh sách đăng ký:", err); } finally { setLoading(false); } };
    const fetchLecturersForCourse = async (ma_kh) => { if (!ma_kh) { setModalNvOptions([]); return; } setIsModalLoading(true); try { const filters = encodeURIComponent(JSON.stringify([["ma_kh", "like", `%${ma_kh}%`]])); const fields = encodeURIComponent(JSON.stringify(["ma_gv"])); const res = await fetch(`https://apps.htmp.vn:444/api/resource/Bang%20phan%20cong%20giao%20vien?filters=${filters}&fields=${fields}`, { headers: { "Authorization": TOKEN } }); const result = await res.json(); const assignedGvIds = (result.data || []).map(gv => gv.ma_gv); if (assignedGvIds.length > 0) { const foundLecturers = allLecturers.filter(lecturer => assignedGvIds.includes(lecturer.manv)); const options = foundLecturers.map(gv => ({ value: gv.manv, label: `${gv.manv} - ${gv.hovaten}`, data: { ma_gv: gv.manv, ten_gv: gv.hovaten } })); setModalNvOptions(options); } else { setModalNvOptions([]); } } catch (err) { console.error("Lỗi fetch giảng viên theo khóa học:", err); setModalNvOptions([]); } finally { setIsModalLoading(false); } };

    useEffect(() => { fetchAllLecturers(); fetchAllCourses(); fetchRegistrations(null); }, []);
    useEffect(() => { fetchRegistrations(selectedCourse); }, [selectedCourse]);

    const handleCourseSelect = (courseCode) => { if (selectedCourse === courseCode) { setSelectedCourse(null); } else { setSelectedCourse(courseCode); } };
    const handleCreateNew = (event) => { if (selectedRows.length === 0) { alert("Vui lòng chọn ít nhất một nhân viên để tạo lớp."); return; } const selectedEmployees = registrations.filter(reg => selectedRows.includes(reg.name)); const uniqueCourses = [...new Set(selectedEmployees.map(emp => emp.ma_kh))]; if (uniqueCourses.length > 1) { const rect = event.currentTarget.getBoundingClientRect(); const message = `Bạn đang chọn các khóa học: ${uniqueCourses.join(' và ')}. Hãy kiểm tra lại!`; setCourseMismatchWarning({ rect, message }); return; } resetFormData(); setFormErrors({}); const courseCodeToUse = uniqueCourses.length > 0 ? uniqueCourses[0] : (selectedCourse || null); let initialData = {}; if (courseCodeToUse) { initialData.ma_kh = courseCodeToUse; fetchLecturersForCourse(courseCodeToUse); } initialData.si_so = selectedRows.length; setFormData(prev => ({...prev, ...initialData})); setIsModalOpen(true); };
    
    const validateForm = () => {
        const errors = {};
        if (!formData.ma_gv) errors.ma_gv = "Chưa điền thông tin này";
        
        const soBuoi = parseInt(formData.so_buoi, 10);
        if (isNaN(soBuoi) || soBuoi <= 0) {
            errors.so_buoi = "Số buổi phải lớn hơn 0";
        }

        const ngayHocErrors = [];
        let hasChildError = false;

        formData.ngay_hoc.forEach((buoi, index) => {
            const buoiError = {};
            if (!buoi.date) {
                buoiError.date = "Chưa chọn ngày";
                hasChildError = true;
            }
            if (!buoi.phong_hoc) {
                buoiError.phong_hoc = "Chưa chọn phòng";
                hasChildError = true;
            }
            if (!buoi.gio_bd) {
                buoiError.gio_bd = "Chưa nhập giờ";
                hasChildError = true;
            }
            if (!buoi.gio_kt) {
                buoiError.gio_kt = "Chưa nhập giờ";
                hasChildError = true;
            }
            ngayHocErrors[index] = buoiError;
        });

        if (hasChildError) {
            errors.ngay_hoc = ngayHocErrors;
        }
        
        return errors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validateForm();
        if (Object.keys(validationErrors).length > 0) {
            setFormErrors(validationErrors);
            return;
        }
        
        if (selectedRows.length === 0) { alert("Vui lòng chọn ít nhất một nhân viên từ danh sách."); return; }
        const ds_nv_payload = registrations.filter(reg => selectedRows.includes(reg.name)).map(reg => ({ ma_dang_ky: reg.name, ma_nv: reg.ma_nv, ten_nv: reg.ten_nv, ma_kh: reg.ma_kh, bo_phan: reg.bo_phan, trang_thai: "Chờ xác nhận" }));
        
        // Lấy tên giảng viên dựa trên mã
        const selectedLecturer = allLecturers.find(gv => gv.manv === formData.ma_gv);
        const ten_gv = selectedLecturer ? selectedLecturer.hovaten : "";

        // --- BẮT ĐẦU THAY ĐỔI ---
        // Lấy ngày bắt đầu từ hàng đầu tiên của bảng ngay_hoc
        const ngay_bd_value = (formData.ngay_hoc && formData.ngay_hoc.length > 0 && formData.ngay_hoc[0].date)
                          ? formData.ngay_hoc[0].date
                          : null;
        // --- KẾT THÚC THAY ĐỔI ---

        // Thêm ten_gv và ngay_bd vào payload cuối cùng
        const finalPayload = { 
            ...formData, 
            ten_gv: ten_gv, 
            ngay_bd: ngay_bd_value, // Thêm trường ngay_bd
            ds_nv: ds_nv_payload 
        }; 
        
        try {
            const res = await fetch("https://apps.htmp.vn:444/api/resource/Bang%20lop%20hoc", { method: "POST", headers: { "Content-Type": "application/json", "Authorization": TOKEN }, body: JSON.stringify(finalPayload) });
            if (res.ok) {
                const updatePromises = selectedRows.map(rowName => { return fetch(`https://apps.htmp.vn:444/api/resource/Bang%20dang%20ky%20khoa%20hoc/${rowName}`, { method: "PUT", headers: { "Content-Type": "application/json", "Authorization": TOKEN }, body: JSON.stringify({ "tinh_trang": "Đã xếp lớp" }) }); });
                await Promise.all(updatePromises);
                setIsModalOpen(false);
                setToast("✅ Tạo lớp thành công!");
                setTimeout(() => setToast(""), 2000);
                setSelectedRows([]);
                fetchRegistrations(selectedCourse);
            } else {
                const err = await res.json();
                alert("Lỗi khi lưu: " + JSON.stringify(err));
            }
        } catch (err) {
            console.error(err);
            alert("Lỗi kết nối server");
        }
    };

    const handleFormChange = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));

        if (formErrors[name]) {
            setFormErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const handleSoBuoiChange = (e) => {
        let value = parseInt(e.target.value, 10);
        if (isNaN(value) || value < 0) {
            value = 0;
        }
        if (value > 20) { 
            value = 20;
        }

        const currentNgayHoc = formData.ngay_hoc || [];
        const currentLength = currentNgayHoc.length;
        let newNgayHoc = [...currentNgayHoc];

        if (value > currentLength) {
            for (let i = 0; i < value - currentLength; i++) {
                newNgayHoc.push({ date: "", phong_hoc: "", gio_bd: "", gio_kt: "" });
            }
        } else if (value < currentLength) {
            newNgayHoc = newNgayHoc.slice(0, value);
        }

        setFormData(prev => ({
            ...prev,
            so_buoi: value,
            ngay_hoc: newNgayHoc
        }));

        if (formErrors.so_buoi) {
            setFormErrors(prev => ({ ...prev, so_buoi: null }));
        }
        if (formErrors.ngay_hoc) {
            setFormErrors(prev => ({ ...prev, ngay_hoc: null }));
        }
    };

    const handleNgayHocChange = (index, fieldName, value) => {
        const newNgayHoc = formData.ngay_hoc.map((item, idx) => {
            if (index === idx) {
                return { ...item, [fieldName]: value };
            }
            return item;
        });

        setFormData(prev => ({
            ...prev,
            ngay_hoc: newNgayHoc
        }));

        if (formErrors.ngay_hoc && formErrors.ngay_hoc[index] && formErrors.ngay_hoc[index][fieldName]) {
            setFormErrors(prev => {
                const newFormErrors = { ...prev };
                if (newFormErrors.ngay_hoc && newFormErrors.ngay_hoc[index]) {
                    newFormErrors.ngay_hoc[index][fieldName] = null;
                }
                return newFormErrors;
            });
        }
    };


    const handleSelectAll = (e) => { if (e.target.checked) { const allRowNames = filteredData.map((r) => r.name); setSelectedRows(allRowNames); } else { setSelectedRows([]); } };
    const handleSelectRow = (e, name) => { if (e.target.checked) { setSelectedRows((prev) => [...prev, name]); } else { setSelectedRows((prev) => prev.filter((rowName) => rowName !== name)); } };
    const handleFilterChange = (column, value) => { setFilters((prev) => ({ ...prev, [column]: value })); };
    const toggleFilter = (column) => { setShowFilterInputs(prev => ({ ...prev, [column]: !prev[column] })); };
    const filteredData = useMemo(() => { return registrations.filter(item => { return Object.keys(filters).every(key => { const filterValue = filters[key]; if (!filterValue) return true; const itemValue = item[key]; if (key === 'ngay_dk') { return itemValue === filterValue; } const lowerItemValue = itemValue ? itemValue.toString().toLowerCase() : ''; return lowerItemValue.includes(filterValue.toLowerCase()); }); }).sort((a, b) => new Date(b.ngay_dk) - new Date(a.ngay_dk)); }, [registrations, filters]);
    const handleCancelClick = (event, registrationId) => { event.stopPropagation(); const rect = event.currentTarget.getBoundingClientRect(); setCancelTarget({ id: registrationId, rect }); };
    const confirmCancelRegistration = async (registrationId) => { setCancelTarget(null); if (!registrationId) return; try { const res = await fetch(`https://apps.htmp.vn:444/api/resource/Bang%20dang%20ky%20khoa%20hoc/${registrationId}`, { method: "PUT", headers: { "Content-Type": "application/json", "Authorization": TOKEN }, body: JSON.stringify({ "tinh_trang": "Hủy đăng ký" }) }); if (res.ok) { setToast("✅ Hủy đăng ký thành công!"); setTimeout(() => setToast(""), 2000); fetchRegistrations(selectedCourse); } else { const err = await res.json(); alert("Lỗi khi hủy đăng ký: " + JSON.stringify(err)); } } catch (err) { console.error("Lỗi kết nối server khi hủy đăng ký:", err); alert("Lỗi kết nối server khi hủy đăng ký."); } };

    return (
        <div className="flex h-[calc(100vh-60px)] bg-gray-100">
            {toast && (<div className="fixed top-5 right-5 bg-green-500 text-white px-4 py-2 rounded shadow-lg z-50">{toast}</div>)}
            
            <div className="w-1/3 flex flex-col h-full border-r bg-white shadow-md">
                <div className="p-4 border-b ">
                    <h2 className="text-xl font-semibold text-gray-800">📚 Danh sách Khóa học</h2>
                </div>
                <div className="flex-grow overflow-y-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-100 text-gray-700 uppercase text-xs sticky top-0">
                            <tr>
                                <th className="px-4 py-3">Mã Khóa học</th>
                                <th className="px-4 py-3">Tên Khóa học</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {allCourses.map(course => (
                                <tr key={course.ma_kh} onClick={() => handleCourseSelect(course.ma_kh)} className={`cursor-pointer hover:bg-sky-100 ${selectedCourse === course.ma_kh ? 'bg-sky-200' : ''}`}>
                                    <td className="px-4 py-3 font-medium text-gray-900">{course.ma_kh}</td>
                                    <td className="px-4 py-3 text-gray-600">{course.ten_kh}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="w-2/3 flex flex-col h-full p-4">
                <div className="flex-shrink-0 flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-gray-800">📑 Danh sách đăng ký</h2>
                    <button className="bg-blue-600 text-white px-5 py-2 rounded-md hover:bg-blue-700 shadow transition-all duration-200" onClick={handleCreateNew}>
                        Tạo lớp
                    </button>
                </div>

                <div className="flex-grow overflow-hidden bg-white rounded-lg shadow">
                    <div className="h-full overflow-y-auto">
                        <table className="w-full text-sm text-left text-gray-600">
                            <thead className="bg-blue-100 text-gray-700 uppercase text-xs sticky top-0">
                                <tr>
                                    <th scope="col" className="p-4">
                                        <input type="checkbox" onChange={handleSelectAll} checked={!loading && filteredData.length > 0 && selectedRows.length === filteredData.length} />
                                    </th>
                                    {['Mã Nhân viên', 'Tên Nhân viên', 'Mã Khóa học', 'Bộ phận', 'Ngày Đăng kí'].map((header, idx) => {
                                        const field = ['ma_nv', 'ten_nv', 'ma_kh', 'bo_phan', 'ngay_dk'][idx];
                                        return (
                                            <th key={header} scope="col" className="px-6 py-3">
                                                <div className="flex items-center">
                                                    {header}
                                                    <span onClick={() => toggleFilter(field)}><FilterIcon /></span>
                                                </div>
                                                {showFilterInputs[field] && (
                                                    field === 'ngay_dk' ? (
                                                        <input type="date" className="w-full mt-1 p-1 border rounded text-xs" value={filters[field] || ''} onChange={(e) => handleFilterChange(field, e.target.value)} onClick={(e) => e.stopPropagation()} />
                                                    ) : (
                                                        <input type="text" placeholder="Lọc..." className="w-full mt-1 p-1 border rounded text-xs" value={filters[field] || ''} onChange={(e) => handleFilterChange(field, e.target.value)} onClick={(e) => e.stopPropagation()} />
                                                    )
                                                )}
                                            </th>
                                        )
                                    })}
                                    <th scope="col" className="px-6 py-3 text-center">Hủy</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {loading ? (
                                    <tr><td colSpan="7" className="text-center p-6 text-gray-500">Đang tải dữ liệu...</td></tr>
                                ) : filteredData.length === 0 ? (
                                    <tr><td colSpan="7" className="text-center p-6 text-gray-500">Không có nhân viên đăng ký phù hợp.</td></tr>
                                ) : (
                                    filteredData.map((row) => (
                                        <tr key={row.name} className="hover:bg-gray-50">
                                            <td className="w-4 p-4"><input type="checkbox" onChange={(e) => handleSelectRow(e, row.name)} checked={selectedRows.includes(row.name)} /></td>
                                            <td className="px-6 py-4 font-medium text-gray-900">{row.ma_nv}</td>
                                            <td className="px-6 py-4">{row.ten_nv}</td>
                                            <td className="px-6 py-4">{row.ma_kh}</td>
                                            <td className="px-6 py-4">{row.bo_phan}</td>
                                            <td className="px-6 py-4">{row.ngay_dk ? row.ngay_dk.split('-').reverse().join('-') : ''}</td>
                                            <td className="px-6 py-4 text-center">
                                                <button onClick={(e) => handleCancelClick(e, row.name)} className="text-red-600 hover:text-red-800 underline font-medium">
                                                    Hủy
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-md w-full max-w-5xl max-h-[90vh] flex flex-col">
                        <h3 className="text-xl font-semibold mb-4 flex-shrink-0">➕ Thêm mới lớp học</h3>
                        
                        <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto space-y-4 pr-2">
                            {/* Hàng 1: Thông tin cơ bản */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Mã khóa học</label>
                                    <input type="text" name="ma_kh" value={formData.ma_kh || ''} readOnly className="w-full border p-2 rounded bg-gray-100 mt-1" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Mã giảng viên</label>
                                    <Select
                                        options={modalNvOptions}
                                        isLoading={isModalLoading}
                                        onChange={(selected) => {
                                            handleFormChange('ma_gv', selected?.value || "");
                                        }}
                                        value={modalNvOptions.find(opt => opt.value === formData.ma_gv) || null}
                                        placeholder={isModalLoading ? "Đang tải GV..." : "Chọn giảng viên"}
                                        className="w-full mt-1"
                                        // Thêm 2 dòng này để sửa lỗi z-index
                                        menuPortalTarget={document.body}
                                        styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
                                    />
                                    {formErrors.ma_gv && <p className="text-red-500 text-xs mt-1">{formErrors.ma_gv}</p>}
                                </div>
                            </div>

                            {/* Hàng 2: Sĩ số & Số Buổi */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Sĩ số</label>
                                    <input type="number" name="si_so" value={formData.si_so || ''} readOnly className="w-full border p-2 rounded bg-gray-100 mt-1" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Số buổi</label>
                                    <input
                                        type="number"
                                        name="so_buoi"
                                        value={formData.so_buoi || 0}
                                        onChange={handleSoBuoiChange} 
                                        className="w-full border p-2 rounded mt-1"
                                        min="0"
                                        max="20"
                                    />
                                    {formErrors.so_buoi && <p className="text-red-500 text-xs mt-1">{formErrors.so_buoi}</p>}
                                </div>
                            </div>

                            <hr />

                            {/* Hàng 3: Danh sách ngày học động */}
                            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                                <h4 className="text-md font-medium text-gray-800">Chi tiết các buổi học</h4>
                                {formData.ngay_hoc.map((buoi, index) => (
                                    <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-3 border rounded bg-gray-50 items-start">
                                        <div>
                                            {/* --- SỬA LỖI TYPO --- */}
                                            <label className="block text-sm font-medium text-gray-700">Buổi {index + 1} - Ngày</label>
                                            <input
                                                type="date"
                                                value={buoi.date || ''}
                                                onChange={e => handleNgayHocChange(index, 'date', e.target.value)}
                                                className="w-full border p-2 rounded mt-1"
                                            />
                                            {formErrors.ngay_hoc?.[index]?.date && <p className="text-red-500 text-xs mt-1">{formErrors.ngay_hoc[index].date}</p>}
                                        </div>
                                        <div>
                                            {/* --- SỬA LỖI TYPO --- */}
                                            <label className="block text-sm font-medium text-gray-700">Phòng học</label>
                                            <Select
                                                options={phongHocOptions}
                                                value={phongHocOptions.find(o => o.value === buoi.phong_hoc) || null}
                                                onChange={(opt) => handleNgayHocChange(index, 'phong_hoc', opt?.value || "")}
                                                className="mt-1"
                                                placeholder="Chọn phòng..."
                                                // --- SỬA LỖI Z-INDEX ---
                                                menuPortalTarget={document.body}
                                                styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
                                            />
                                            {formErrors.ngay_hoc?.[index]?.phong_hoc && <p className="text-red-500 text-xs mt-1">{formErrors.ngay_hoc[index].phong_hoc}</p>}
                                        </div>
                                        <div>
                                            {/* --- SỬA LỖI TYPO --- */}
                                            <label className="block text-sm font-medium text-gray-700">Giờ bắt đầu</label>
                                            <input
                                                type="time"
                                                value={buoi.gio_bd || ''}
                                                onChange={e => handleNgayHocChange(index, 'gio_bd', e.target.value)}
                                                className="w-full border p-2 rounded mt-1"
                                            />
                                            {formErrors.ngay_hoc?.[index]?.gio_bd && <p className="text-red-500 text-xs mt-1">{formErrors.ngay_hoc[index].gio_bd}</p>}
                                        </div>
                                        <div>
                                            {/* --- SỬA LỖI TYPO --- */}
                                            <label className="block text-sm font-medium text-gray-700">Giờ kết thúc</label>
                                            <input
                                                type="time"
                                                value={buoi.gio_kt || ''}
                                                onChange={e => handleNgayHocChange(index, 'gio_kt', e.target.value)}
                                                className="w-full border p-2 rounded mt-1"
                                            />
                                            {formErrors.ngay_hoc?.[index]?.gio_kt && <p className="text-red-500 text-xs mt-1">{formErrors.ngay_hoc[index].gio_kt}</p>}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Nút bấm */}
                            <div className="flex justify-end gap-2 pt-4 border-t flex-shrink-0">
                                <button type="button" className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300" onClick={() => setIsModalOpen(false)}>Hủy</button>
                                <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Tạo lớp</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <ConfirmationPopover target={cancelTarget} onCancel={() => setCancelTarget(null)} onConfirm={confirmCancelRegistration} />
            <WarningPopover target={courseMismatchWarning} message={courseMismatchWarning?.message} onClose={() => setCourseMismatchWarning(null)} />
        </div>
    );
}