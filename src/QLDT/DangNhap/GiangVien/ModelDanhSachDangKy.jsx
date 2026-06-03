import React from "react";
import Select from "react-select";

// Danh sách phòng học chỉ dùng trong Modal nên ta chuyển hẳn sang file này
const phongHocOptions = [
    "P1_T1", "P2_T1", "P3_T1", "P4_T2", "P5_T2", "P6_T3", "P8_T3", "P_DAOTAO_LT_T3", "P_DAOTAO_TH_T3"
].map((p) => ({ value: p, label: p }));

export default function ModelDangDanhSachDangKy({
    isOpen,
    onClose,
    formData,
    formErrors,
    modalNvOptions,
    isModalLoading,
    onSubmit,
    onChange,
    onSoBuoiChange,
    onNgayHocChange
}) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-md w-full max-w-5xl max-h-[90vh] flex flex-col">
                <h3 className="text-xl font-semibold mb-4 flex-shrink-0">➕ Thêm mới lớp học</h3>
                
                <form onSubmit={onSubmit} className="flex-grow overflow-y-auto space-y-4 pr-2">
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
                                    onChange('ma_gv', selected?.value || "");
                                }}
                                value={modalNvOptions.find(opt => opt.value === formData.ma_gv) || null}
                                placeholder={isModalLoading ? "Đang tải GV..." : "Chọn giảng viên"}
                                className="w-full mt-1"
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
                                onChange={onSoBuoiChange} 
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
                                    <label className="block text-sm font-medium text-gray-700">Buổi {index + 1} - Ngày</label>
                                    <input
                                        type="date"
                                        value={buoi.date || ''}
                                        onChange={e => onNgayHocChange(index, 'date', e.target.value)}
                                        className="w-full border p-2 rounded mt-1"
                                    />
                                    {formErrors.ngay_hoc?.[index]?.date && <p className="text-red-500 text-xs mt-1">{formErrors.ngay_hoc[index].date}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Phòng học</label>
                                    <Select
                                        options={phongHocOptions}
                                        value={phongHocOptions.find(o => o.value === buoi.phong_hoc) || null}
                                        onChange={(opt) => onNgayHocChange(index, 'phong_hoc', opt?.value || "")}
                                        className="mt-1"
                                        placeholder="Chọn phòng..."
                                        menuPortalTarget={document.body}
                                        styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
                                    />
                                    {formErrors.ngay_hoc?.[index]?.phong_hoc && <p className="text-red-500 text-xs mt-1">{formErrors.ngay_hoc[index].phong_hoc}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Giờ bắt đầu</label>
                                    <input
                                        type="time"
                                        value={buoi.gio_bd || ''}
                                        onChange={e => onNgayHocChange(index, 'gio_bd', e.target.value)}
                                        className="w-full border p-2 rounded mt-1"
                                    />
                                    {formErrors.ngay_hoc?.[index]?.gio_bd && <p className="text-red-500 text-xs mt-1">{formErrors.ngay_hoc[index].gio_bd}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Giờ kết thúc</label>
                                    <input
                                        type="time"
                                        value={buoi.gio_kt || ''}
                                        onChange={e => onNgayHocChange(index, 'gio_kt', e.target.value)}
                                        className="w-full border p-2 rounded mt-1"
                                    />
                                    {formErrors.ngay_hoc?.[index]?.gio_kt && <p className="text-red-500 text-xs mt-1">{formErrors.ngay_hoc[index].gio_kt}</p>}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Nút bấm */}
                    <div className="flex justify-end gap-2 pt-4 border-t flex-shrink-0">
                        <button type="button" className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300" onClick={onClose}>Hủy</button>
                        <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700">Tạo lớp</button>
                    </div>
                </form>
            </div>
        </div>
    );
}