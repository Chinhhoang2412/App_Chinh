import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";

// ==========================================================
// 💡 HÀM HỖ TRỢ ĐỊNH DẠNG VÀ TÁCH GIÁ TRỊ
// ==========================================================

// 1. Hàm định dạng số có dấu phẩy (ví dụ: 10000 -> 10,000)
const formatNumberWithCommas = (value) => {
    if (value === null || value === undefined || value === '') return '';
    
    // Loại bỏ dấu phẩy khỏi giá trị trước khi định dạng
    const cleanValue = String(value).replace(/,/g, '');
    
    // Kiểm tra nếu giá trị không phải là số (ví dụ: đang gõ dấu âm, chữ, v.v.)
    if (isNaN(parseFloat(cleanValue))) return String(value);

    // Xử lý các trường hợp đặc biệt như rỗng hoặc chỉ có dấu âm
    if (cleanValue.trim() === '' || cleanValue === '-') return cleanValue;

    // Tách phần số nguyên và phần thập phân (nếu có)
    const parts = cleanValue.split('.');
    const integerPart = parts[0];
    const decimalPart = parts.length > 1 ? '.' + parts[1] : '';

    // Thêm dấu phẩy vào phần số nguyên
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    
    return formattedInteger + decimalPart;
};

// 2. Hàm loại bỏ ký tự không phải số và dấu phẩy (lấy giá trị thô)
const getRawValue = (displayValue) => {
    if (displayValue === null || displayValue === undefined) return '';
    // Loại bỏ dấu phẩy và ký tự %
    return String(displayValue).replace(/,/g, '').replace(/ %/g, '').trim();
};


// ==========================================================
// 💡 COMPONENT INPUT CELL MỚI (Xử lý Format và %)
// ==========================================================
function InputCell({
    fieldName,
    initialValue,
    isError,
    isReadOnly,
    isTextArea = false,
    isPercentage,
    onValueChange,
    autoResizeTextarea
}) {
    // Lưu trữ giá trị DƯỚI DẠNG THÔ (chỉ số, không có dấu phẩy, không có %)
    const [rawValue, setRawValue] = useState(getRawValue(initialValue));

    // useEffect để đồng bộ khi prop initialValue (từ cha) thay đổi
    useEffect(() => {
        setRawValue(getRawValue(initialValue));
    }, [initialValue]);

    // Giá trị hiển thị ra màn hình (có dấu phẩy, có %)
    const displayValue = useMemo(() => {
        if (rawValue === '') return '';
        const formatted = formatNumberWithCommas(rawValue);
        return isPercentage ? `${formatted} %` : formatted;
    }, [rawValue, isPercentage]);


    // Xử lý khi người dùng gõ phím
    const handleLocalChange = (e) => {
        const input = e.target.value;
        
        // 1. Loại bỏ tất cả các ký tự không phải số, dấu phẩy, dấu chấm, dấu âm, và ký tự '%'
        const cleanInput = input.replace(/[^0-9.,-]/g, '');

        // 2. Cập nhật state nội bộ (rawValue)
        setRawValue(cleanInput);

        // 3. Tính toán giá trị thô để gửi lên component cha
        const rawValueToSend = getRawValue(cleanInput);

        // 4. Gửi giá trị thô (chỉ số) lên component cha (BangNhapLieuChinh)
        onValueChange(fieldName, rawValueToSend);

        // 5. Nếu là textarea, tự động dãn
        if (isTextArea && autoResizeTextarea) {
            autoResizeTextarea(e);
        }
    };
    
    const inputClass = `w-full h-7 text-center outline-none focus:bg-blue-50 p-1 resize-none overflow-hidden
        ${isError ? "bg-red-200" : ""}
        disabled:bg-gray-100 disabled:cursor-not-allowed
    `;

    return isTextArea ? (
        <textarea
            value={displayValue}
            onChange={handleLocalChange}
            onInput={autoResizeTextarea}
            name={fieldName}
            className={inputClass}
            rows={1}
            disabled={isReadOnly}
        />
    ) : (
        <input
            type="text"
            value={displayValue}
            onChange={handleLocalChange}
            name={fieldName}
            className={inputClass}
            disabled={isReadOnly}
        />
    );
}

// --- 🔽 COMPONENT CHÍNH CỦA TỆP NÀY 🔽 ---

export default function KhoiA({
    // Props cho Bảng Khối A
    viTri,
    khoiAData,
    onKhoiAChange,

    // Props cho Bảng Nhập Lỗi (Child Table)
    bangLoiData,	
    onBangLoiChange,	
    onAddLoiRow,	

    // Prop để Reset
    resetKey,

    // 💡 THÊM MỚI: Prop "chỉ đọc", mặc định là false
    isReadOnly = false,
}) {
    return (
        <div className="min-h-screen bg-gray-100 p-0">
            {/* 1. BẢNG NHẬP LIỆU CHÍNH (KHỐI A) */}
            <BangNhapLieuChinh
                // Đảm bảo khoiAData là đối tượng rỗng nếu null/undefined để tránh lỗi
               viTri={viTri} // THÊM DÒNG NÀY ĐỂ TRUYỀN DỮ LIỆU XUỐNG
                khoiAData={khoiAData || {}}
                onKhoiAChange={onKhoiAChange}
                resetKey={resetKey}
                isReadOnly={isReadOnly}
            />

            {/* 2. BẢNG NHẬP LỖI (CHILD TABLE) */}
            <BangNhapLoi
                // Đảm bảo bangLoiData là mảng rỗng nếu null/undefined để tránh lỗi .map
                bangLoiData={bangLoiData || []} 
                onBangLoiChange={onBangLoiChange}	
                onAddLoiRow={onAddLoiRow}	
                resetKey={resetKey}	
                isReadOnly={isReadOnly}
            />
        </div>
    );
}

// --- 1. COMPONENT BẢNG NHẬP LIỆU CHÍNH (KHỐI A) ---

function BangNhapLieuChinh({ viTri,khoiAData, onKhoiAChange, resetKey, isReadOnly }) {
    // State nội bộ để quản lý việc reset (nếu cần)
    const [internalData, setInternalData] = useState(khoiAData);
    const [errors, setErrors] = useState({});
    const isEERO = viTri === "EERO";

    // Đồng bộ state nội bộ khi props (từ cha) hoặc resetKey thay đổi
    useEffect(() => {
        // Cập nhật state nội bộ khi dữ liệu từ prop thay đổi
        setInternalData(khoiAData);
        setErrors({}); // Xóa hết lỗi khi reset

    }, [khoiAData, resetKey]); // ❗ Lắng nghe cả khoiAData và resetKey

    // 💡 HÀM XỬ LÝ CHANGE TỪ INPUT CELL (Đã chỉnh sửa để hoạt động với giá trị thô)
    const handleChange = useCallback((fieldName, value) => {
        
        // 💡 BỔ SUNG: DỪNG HÀNH ĐỘNG KHI CHỈ ĐỌC
        if (isReadOnly) return;

        if (!fieldName) {
            return; // Nếu ô không được gán biến (fieldName là undefined), DỪNG LẠI.
        }

        // Dùng value thô (không có dấu phẩy, không có %)
        const rawValue = value; 

        // Helper 1: Tính toán tỷ lệ
        const calculate = (numerator, denominator, subtract = 0) => {
            const num = parseFloat(numerator) || 0;
            const den = parseFloat(denominator) || 0;
            if (den === 0) return "";
            let result;
            if (subtract !== 0) {
                result = ((den - num) / den) * 100;
            } else {
                result = (num / den) * 100;
            }
            // Làm tròn đến 1 chữ số thập phân (cho các tỷ lệ khác)
            const roundedResult = Math.round(result * 10) / 10; 
            return roundedResult.toString();
        };

        // Helper 2: Tính tổng (Giữ nguyên)
        const sumValues = (...values) => {
            const sum = values.reduce((acc, val) => {
                return acc + (parseFloat(val) || 0);
            }, 0);
            return sum.toString(); // Trả về dạng chuỗi
        };
        
// Helper 3: Tính OEE/Bốc tay theo %
const calculateOEE = (oe2, oe3, oe4) => {
    const percent1 = (parseFloat(oe2) || 0) / 100;
    const percent2 = (parseFloat(oe3) || 0) / 100;
    const percent3 = (parseFloat(oe4) || 0) / 100;

    const result = percent1 * percent2 * percent3 * 100;

    const roundedResult = Math.round(result * 1000) / 1000;

    return roundedResult === 0 ? "" : roundedResult.toString();
};

        // Tạo 'changes' với giá trị người dùng nhập
        const changes = { [fieldName]: rawValue };
        // Tạo 'nextState' giả lập DỰA TRÊN STATE HIỆN TẠI
        const nextState = { ...internalData, ...changes };


        // --- 2. LOGIC VALIDATION (Giữ nguyên logic so sánh số) ---
        const newErrors = { ...errors };
        const floatVal = (key) => parseFloat(nextState[key]) || 0; // Helper cho Validation

        // 1. Kiểm tra: at2 = at3 + at4
        if (["at2", "at3", "at4"].includes(fieldName)) {
            if (floatVal("at3") + floatVal("at4") !== floatVal("at2")) {
                newErrors.at2 = true;
            } else {
                delete newErrors.at2;
            }
        }

        // 2. Kiểm tra: pc2 = pc3 + pc4
        if (["pc2", "pc3", "pc4"].includes(fieldName)) {
            if (floatVal("pc3") + floatVal("pc4") !== floatVal("pc2")) {
                newErrors.pc2 = true;
            } else {
                delete newErrors.pc2;
            }
        }

        // 3. Kiểm tra: 5s2 = 5s3 + 5s4
        if (["5s2", "5s3", "5s4"].includes(fieldName)) {
            if (floatVal("5s3") + floatVal("5s4") !== floatVal("5s2")) {
                newErrors["5s2"] = true;
            } else {
                delete newErrors["5s2"];
            }
        }

        // 4. Kiểm tra: at5 = at6 + at7
        if (["at5", "at6", "at7"].includes(fieldName)) {
            if (floatVal("at6") + floatVal("at7") !== floatVal("at5")) {
                newErrors.at5 = true;
            } else {
                delete newErrors.at5;
            }
        }

        // 5. Kiểm tra: pc5 = pc6 + pc7
        if (["pc5", "pc6", "pc7"].includes(fieldName)) {
            if (floatVal("pc6") + floatVal("pc7") !== floatVal("pc5")) {
                newErrors.pc5 = true;
            } else {
                delete newErrors.pc5;
            }
        }

        // 6. Kiểm tra: 5s5 = 5s6 + 5s7
        if (["5s5", "5s6", "5s7"].includes(fieldName)) {
            if (floatVal("5s6") + floatVal("5s7") !== floatVal("5s5")) {
                newErrors["5s5"] = true;
            } else {
                delete newErrors["5s5"];
            }
        }

        // 7. Kiểm tra: m3 = m4 + m5
        if (["m3", "m4", "m5"].includes(fieldName)) {
            if (floatVal("m4") + floatVal("m5") !== floatVal("m3")) {
                newErrors.m3 = true;
            } else {
                delete newErrors.m3;
            }
        }

        // 8. Kiểm tra: kt3 = kt2 - kt4 + kt6
        if (["kt3", "kt2", "kt4", "kt6"].includes(fieldName)) {
            if (floatVal("kt3") !== (floatVal("kt2") - floatVal("kt4") + floatVal("kt6"))) {
                newErrors.kt3 = true;
            } else {
                delete newErrors.kt3;
            }
        }

        // 9. Kiểm tra: sx3 = sx2 - sx4 + sx6
        if (["sx3", "sx4", "sx6"].includes(fieldName)) {
            if (floatVal("sx3") !== (floatVal("sx2") - floatVal("sx4") + floatVal("sx6"))) {
                newErrors.sx3 = true;
            } else {
                delete newErrors.sx3;
            }
        }

        // 10. Kiểm tra: qc1 = qc2 + qc3
        if (["qc1", "qc2", "qc3"].includes(fieldName)) {
            if (floatVal("qc2") + floatVal("qc3") !== floatVal("qc1")) {
                newErrors.qc1 = true;
            } else {
                delete newErrors.qc1;
            }
        }

        // 11. Kiểm tra: qc4 = qc5 + qc6
        if (["qc4", "qc5", "qc6"].includes(fieldName)) {
            if (floatVal("qc5") + floatVal("qc6") !== floatVal("qc4")) {
                newErrors.qc4 = true;
            } else {
                delete newErrors.qc4;
            }
        }

        // 12. Kiểm tra: cl1 = cl2 + cl3
        if (["cl1", "cl2", "cl3"].includes(fieldName)) {
            if (floatVal("cl2") + floatVal("cl3") !== floatVal("cl1")) {
                newErrors.cl1 = true;
            } else {
                delete newErrors.cl1;
            }
        }

        // 13. Kiểm tra: cl4 = cl5 + cl6
        if (["cl4", "cl5", "cl6"].includes(fieldName)) {
            if (floatVal("cl5") + floatVal("cl6") !== floatVal("cl4")) {
                newErrors.cl4 = true;
            } else {
                delete newErrors.cl4;
            }
        }

        // 14. Kiểm tra: ps1 = ps2 + ps3
        if (["ps1", "ps2", "ps3"].includes(fieldName)) {
            if (floatVal("ps2") + floatVal("ps3") !== floatVal("ps1")) {
                newErrors.ps1 = true;
            } else {
                delete newErrors.ps1;
            }
        }

        // 15. Kiểm tra: ps4 = ps5 + ps6
        if (["ps4", "ps5", "ps6"].includes(fieldName)) {
            if (floatVal("ps5") + floatVal("ps6") !== floatVal("ps4")) {
                newErrors.ps4 = true;
            } else {
                delete newErrors.ps4;
            }
        }

        // 16. Kiểm tra: ht1 = ht2 + ht3
        if (["ht1", "ht2", "ht3"].includes(fieldName)) {
            if (floatVal("ht2") + floatVal("ht3") !== floatVal("ht1")) {
                newErrors.ht1 = true;
            } else {
                delete newErrors.ht1;
            }
        }

        // 17. Kiểm tra: ht4 = ht5 + ht6
        if (["ht4", "ht5", "ht6"].includes(fieldName)) {
            if (floatVal("ht5") + floatVal("ht6") !== floatVal("ht4")) {
                newErrors.ht4 = true;
            } else {
                delete newErrors.ht4;
            }
        }

        // 18. Kiểm tra: ad1 = ad2 + ad3
        if (["ad1", "ad2", "ad3"].includes(fieldName)) {
            if (floatVal("ad2") + floatVal("ad3") !== floatVal("ad1")) {
                newErrors.ad1 = true;
            } else {
                delete newErrors.ad1;
            }
        }

        // 19. Kiểm tra: ad1 = ad4 + ad5
        if (["ad1", "ad4", "ad5"].includes(fieldName)) {
            if (floatVal("ad4") + floatVal("ad5") !== floatVal("ad1")) {
                newErrors.ad1 = true;
            } else {
                delete newErrors.ad1;
            }
        }
        
        // 20. Kiểm tra: oi1 = oi3 + oi4 + oi5 + oi6 + oi7
        if (["oi1", "oi3", "oi4", "oi5", "oi6", "oi7"].includes(fieldName)) {
            const sumOi = floatVal("oi3") + floatVal("oi4") + floatVal("oi5") + floatVal("oi6") + floatVal("oi7");
            if (sumOi !== floatVal("oi1")) {
                newErrors.oi1 = true;
            } else {
                delete newErrors.oi1;
            }
        }

        // 21. Kiểm tra: xl1 = xl3 + xl4
        if (["xl1", "xl3", "xl4"].includes(fieldName)) {
            if (floatVal("xl3") + floatVal("xl4") !== floatVal("xl1")) {
                newErrors.xl1 = true;
            } else {
                delete newErrors.xl1;
            }
        }

        // 22. Kiểm tra: dm3 = dm4 + dm5 + dm6
        if (["dm3", "dm4", "dm5", "dm6"].includes(fieldName)) {
            const sumDm = floatVal("dm4") + floatVal("dm5") + floatVal("dm6");
            if (sumDm !== floatVal("dm3")) {
                newErrors.dm3 = true;
            } else {
                delete newErrors.dm3;
            }
        }

        // 23. Kiểm tra: 4m1 = 4m2 + 4m3 + 4m4 + 4m5
        if (["4m1", "4m2", "4m3", "4m4", "4m5"].includes(fieldName)) {
            const sum4m = floatVal("4m2") + floatVal("4m3") + floatVal("4m4") + floatVal("4m5");
            if (sum4m !== floatVal("4m1")) {
                newErrors["4m1"] = true;
            } else {
                delete newErrors["4m1"];
            }
        }

        // Cập nhật state lỗi NGAY LẬP TỨC
        setErrors(newErrors);


        // --- 3. LOGIC TÍNH TOÁN ---
        
        // Lấy các giá trị TỪ 'nextState' (chỉ dùng cho tính toán)
        const { 
            kt3, kt4, kt6, sx3, sx4, sx6, ng1, ng2, ng3, ng4, 
            oe2, oe3, oe4, // NEW for OEE
            bt2, bt3, bt4  // NEW for Bốc tay
        } = nextState;

        // --- Nhóm Nhân sự (KT) ---
        if (["kt3", "kt4", "kt6"].includes(fieldName)) {
            const kt7_calc = calculate(nextState.kt6, nextState.kt3);
            const kt8_calc = calculate(nextState.kt4, nextState.kt3, 1);
            changes.kt7 = kt7_calc; // Thêm vào 'changes'
            changes.kt8 = kt8_calc; // Thêm vào 'changes'
        }

        // --- Nhóm Nhân sự (SX) ---
        if (["sx3", "sx4", "sx6"].includes(fieldName)) {
            const sx7_calc = calculate(nextState.sx6, nextState.sx3);
            const sx8_calc = calculate(nextState.sx4, nextState.sx3, 1);
            changes.sx7 = sx7_calc; // Thêm vào 'changes'
            changes.sx8 = sx8_calc; // Thêm vào 'changes'
        }

        // --- Nhóm Tỷ lệ NG ---
        if (["ng1", "ng2", "ng3", "ng4"].includes(fieldName)) {
            const ng5_calc = sumValues(nextState.ng2, nextState.ng3, nextState.ng4);
            changes.ng5 = ng5_calc; // Thêm vào 'changes'
        
            const ng6_calc = calculate(ng5_calc, nextState.ng1);
            changes.ng6 = ng6_calc; // Thêm vào 'changes'
        }
        
        // --- 💡 CẬP NHẬT: Nhóm Hiệu suất OEE (oe5 = oe2 * oe3 * oe4) ---
        if (["oe2", "oe3", "oe4"].includes(fieldName)) {
            const oe5_calc = calculateOEE(oe2, oe3, oe4);
            changes.oe5 = oe5_calc;
        }

        // --- 💡 CẬP NHẬT: Nhóm Hiệu suất bốc tay (bt5 = bt2 * bt3 * bt4) ---
        if (["bt2", "bt3", "bt4"].includes(fieldName)) {
            const bt5_calc = calculateOEE(bt2, bt3, bt4);
            changes.bt5 = bt5_calc;
        }

        // --- 4. CẬP NHẬT STATE (CHỈ MỘT LẦN DUY NHẤT) ---
        // 'changes' lúc này chứa cả giá trị gõ vào VÀ giá trị tính toán
        setInternalData((prev) => ({
            ...prev,
            ...changes,	
        }));

        // --- 5. BÁO CÁO LÊN CHA ---

        // Báo cáo tất cả thay đổi (giá trị thô) lên Cha.
        for (const [field, val] of Object.entries(changes)) {
            // Giá trị gửi lên Cha luôn là giá trị thô để tránh lưu trữ ký tự định dạng
            onKhoiAChange(field, String(val)); 
        }
    }, [isReadOnly, internalData, errors, onKhoiAChange]);

    // --- Dữ liệu cố định (Giữ nguyên) ---
    const numRows = 38;
    const numCols = 12;

    // 💡 THAY ĐỔI 2: Danh sách các trường cần hiển thị ký hiệu %
    // Lưu ý: Mặc dù bạn không muốn chia % trong tính toán, các trường OEE/BT vẫn là tỷ lệ (Chỉ số A/P/Q) và cần hiển thị ký hiệu % trên UI.
    const PERCENTAGE_FIELDS = useMemo(() => new Set([
            "oe2", "oe3", "oe4", "oe5", "bt2", "bt3", "bt4", "bt5", // Trường này đã có sẵn
            "kt7", "kt8", "sx7", "sx8", "ng6", "ng_9"// Trường tính toán có sẵn
        ]), []);
        
    // Tiêu đề cột A, B, C...
    const letterColumnHeaders = Array.from({ length: numCols }, (_, i) =>
        String.fromCharCode(65 + i)
    );

    // Tiêu đề cột nội dung
    const newColumnHeaders = [
        "Hạng Mục", "TT", "Nội dung báo cáo", "Tiêu chuẩn", "Số vụ phát sinh",
        "Đã xử lý", "Chưa xử lý", "Tự Audit", "Đã xử lý", "Chưa xử lý", "Ghi chú", "Đánh giá",
    ];

    // Cấu hình gộp ô cho cột A
    const mergeConfig = {
        0: { text: "An toàn", rows: 3 },
        3: { text: "Kế hoạch sản xuất", rows: 2 },
        5: { text: "Nhân sự", rows: 3 },
        8: { text: "Chất lượng", rows: 9 },
        17: { text: "Hiệu suất", rows: 3 },
        20: { text: "Nhựa hủy", rows: 2 },
        22: { text: "Thay khuôn", rows: 2 },
        24: { text: "Dừng máy", rows: 6 },
        30: { text: "Gia công phụ", rows: 2 },
        32: { text: "CVTC", rows: 2 },
        34: { text: "4M", rows: 2 }, // Đã đổi tên
        36: { text: "Cải tiến", rows: 2 },
    };

    const col0MergedRows = new Set();
    for (const key in mergeConfig) {
        const startRow = parseInt(key, 10);
        const rowSpan = mergeConfig[key].rows;
        for (let i = 1; i < rowSpan; i++) {
            col0MergedRows.add(startRow + i);
        }
    }

    // Dữ liệu cột TT (Cột B)
    const ttValues = [
        "1", "2", "1", "TT", "1", "TT", "1", "2", "TT", "1", "2", "3", "4", "STT", "5", "TT",
        "1", "TT", "1", "2", "TT", "1", "TT", "1", "TT", "1", "TT", "2", "TT", "3", "TT",
        "1", "TT", "1", "TT", "1", "TT", "1", "TT",
    ];

    // Dữ liệu cột Nội dung báo cáo (Cột C)
    const contentValues = [
        "An toàn", "PCCC", "5S", "Nội dung báo cáo", "Máy chạy sản xuất", "Nội dung báo cáo",
        "Nhân sự đi làm KT", "Nhân sự đi làm SX", "Nội dung báo cáo", "QC khoanh vùng",
        "Khách hàng claim", "Hàng phát sinh", "Hàng thiếu", "Nội dung báo cáo", "Audit",
        "Nội dung báo cáo", "Tỷ lệ NG trong sản xuất", "Nội dung báo cáo", "Hiệu suất OEE",
        "Hiệu suất bốc tay", "Nội dung báo cáo", "Nhựa hủy", "Nội dung báo cáo", "Thay khuôn",
        "Nội dung báo cáo", "Dừng máy OI", "Nội dung báo cáo", "Tiến độ xử lý",
        "Nội dung báo cáo", "Dừng máy", "Nội dung báo cáo", "Gia công phụ", "Nội dung báo cáo",
        "CVTC", "Nội dung báo cáo", "4M", "Nội dung báo cáo", "Cải tiến",
    ];

    // Dữ liệu chỉ đọc cho các hàng cụ thể (từ cột D trở đi)
    const rowSpecificData = {
        3: { 3: "Máy chạy KH", 4: "Máy chạy thực tế", 5: "Tổng sự cố", 6: "Đã xử lý", 7: "Chưa xử lý", 8: "Máy Không KH" },
        5: { 3: "Nhân sự KH", 4: "Nhân sự trong ca", 5: "Nhân sự thực tế", 6: "Nhân sự nghỉ", 7: "Nhân sự thời vụ, Mới", 8: "Nhân sự làm thêm", 9: "% Làm thêm", 10: "Tỉ lệ đi làm" },
        8: { 3: "Tổng số vụ", 4: "Đã xử lý", 5: "Chưa xử lý", 6: "Số lượng", 7: "Đã xử lý", 8: "Chưa xử lý" },
        13: { 3: "Số vụ", 4: "Leader", 5: "Công nhân", 6: "Rank A", 7: "Rank B" },
        15: { 3: "Số lượng sx", 4: "NG công đoạn", 5: "NG bỏ shot", 6: "NG sau sản xuất", 7: "Tổng NG", 8: "% NG",9: isEERO ? "% NG Top" : null },
        17: { 3: "Tổng TG máy chạy", 4: "Chỉ số A", 5: "Chỉ số P", 6: "Chỉ số Q", 7: "OEE" },
        20: { 3: "Tiêu chuẩn (kg)", 4: "Thực tế (kg)" },
        22: { 3: "KH thay khuôn", 4: "Thực tế", 5: "Chưa xử lý", 6: "TG tiêu chuẩn", 7: "TG thực tế" },
        24: { 3: "Tổng Dừng máy OI", 4: "DM thay khuôn OI", 5: "DM Bảo dưỡng ( C )", 6: "DM xử lý ( M )", 7: "DM NVL ( E )", 8: "DM Cơ điện (D)", 9: "Khác ( K,A,G)" },
        26: { 3: "Số máy dừng", 4: "Thời gian máy dừng", 5: "Đã xử lý", 6: "Chưa xử lý", 7: "Máy chưa xử lý" },
        28: { 3: "Tổng DCM trên thực tế", 4: "Số lượng thùng hàng tách", 5: "Tổng số lượng tách", 6: "Số lượng OK", 7: "Số lượng NG", 8: "Số lượng tồn" },
        30: { 3: "Tổng số mã chạy", 4: "Số mã phải gia công via", 5: "Tiêu chuẩn", 6: "Bất thường" },
        32: { 3: "Tiếu chuẩn", 4: "Đã thực hiện", 5: "Chưa thực hiện" },
        34: { 3: "Tổng số vụ", 4: "Phương pháp", 5: "Con người", 6: "Máy móc", 7: "NVL" },
        36: { 3: "Tiêu chuẩn", 4: "Đã làm được", 5: "Chưa làm được" },
    };

    // Ánh xạ tên trường (field names)
    const fieldNameMapping = {
        0: { 3: "at1", 4: "at2", 5: "at3", 6: "at4", 7: "at5", 8: "at6", 9: "at7", 10: "at8", 11: "at9" },
        1: { 3: "pc1", 4: "pc2", 5: "pc3", 6: "pc4", 7: "pc5", 8: "pc6", 9: "pc7", 10: "pc8", 11: "pc9" },
        2: { 3: "5s1", 4: "5s2", 5: "5s3", 6: "5s4", 7: "5s5", 8: "5s6", 9: "5s7", 10: "5s8", 11: "5s9" },
        4: { 3: "m1", 4: "m2", 5: "m3", 6: "m4", 7: "m5", 8: "m6", 10: "m8", 11: "m9" },
        6: { 3: "kt1", 4: "kt2", 5: "kt3", 6: "kt4", 7: "kt5", 8: "kt6", 9: "kt7", 10: "kt8", 11: "kt9" },
        7: { 3: "sx1", 4: "sx2", 5: "sx3", 6: "sx4", 7: "sx5", 8: "sx6", 9: "sx7", 10: "sx8", 11: "sx9" },
        9: { 3: "qc1", 4: "qc2", 5: "qc3", 6: "qc4", 7: "qc5", 8: "qc6", 10: "qc7", 11: "qc8" },
        10: { 3: "cl1", 4: "cl2", 5: "cl3", 6: "cl4", 7: "cl5", 8: "cl6", 10: "cl7", 11: "cl8" },
        11: { 3: "ps1", 4: "ps2", 5: "ps3", 6: "ps4", 7: "ps5", 8: "ps6", 10: "ps7", 11: "ps8" },
        12: { 3: "ht1", 4: "ht2", 5: "ht3", 6: "ht4", 7: "ht5", 8: "ht6", 10: "ht7", 11: "ht8" },
        14: { 3: "ad1", 4: "ad2", 5: "ad3", 6: "ad4", 7: "ad5", 10: "ad6", 11: "ad7"},
        16: { 3: "ng1", 4: "ng2", 5: "ng3", 6: "ng4", 7: "ng5", 8: "ng6",9: isEERO ? "ng_9" : null, 10: "ng7",11: "ng8" },
        18: { 3: "oe1", 4: "oe2", 5: "oe3", 6: "oe4", 7: "oe5", 10: "oe6", 11: "oe7" },
        19: { 3: "bt1", 4: "bt2", 5: "bt3", 6: "bt4", 7: "bt5", 10: "bt6", 11: "bt7" },
        21: { 3: "nh1", 4: "nh2", 10: "nh3", 11: "nh4" },
        23: { 3: "tk1", 4: "tk2", 5: "tk3", 6: "tk4", 7: "tk5", 10: "tk6", 11: "tk7" },
        25: { 3: "oi1", 4: "oi2", 5: "oi3", 6: "oi4", 7: "oi5", 8: "oi6", 9: "oi7", 10: "oi8", 11: "oi9" },
        27: { 3: "xl1", 4: "xl2", 5: "xl3", 6: "xl4", 7: "xl5", 10: "xl6", 11: "xl7" },
        29: { 3: "dm1", 4: "dm2", 5: "dm3", 6: "dm4", 7: "dm5", 8: "dm6", 10: "dm8", 11: "dm7" },
        31: { 3: "gc1", 4: "gc2", 5: "gc3", 6: "gc4", 10: "gc5", 11: "gc6" },
        33: { 3: "cv1", 4: "cv2", 5: "cv3", 10: "cv4", 11: "cv5" },
        35: { 3: "4m1", 4: "4m2", 5: "4m3", 6: "4m4", 7: "4m5", 10: "4m6", 11: "4m7" },
        37: { 3: "tc1", 4: "tc2", 5: "tc3", 10: "tc4", 11: "tc5" },
    };

    // Hàm tự động dãn textarea
    const autoResizeTextarea = (e) => {
        e.target.style.height = "auto";
        e.target.style.height = e.target.scrollHeight + "px";
    };
    // --- RENDER ---
    return (
        <div className="w-full mt-8 px-4 md:px-6">
            <div className="bg-gray-50 rounded-xl p-0 shadow-inner border border-gray-200 w-full overflow-x-auto">
                <h3 className="text-xl font-semibold mb-4 text-gray-700 border-b pb-2 px-5">
                    ⚙️ Bảng Nhập Liệu Khối A (39 hàng × 12 cột)
                </h3>

                <div className="overflow-x-auto">
                    <table className="min-w-full border border-gray-300 text-center text-xs">
                        {/* TIÊU ĐỀ BẢNG (2 HÀNG) */}
                        <thead className="bg-gray-100 sticky top-0 z-10">
                            <tr>
                                <th
                                    rowSpan={2}
                                    className="border border-gray-300 p-2 bg-gray-200 w-12"
                                >
                                    #
                                </th>
                                {letterColumnHeaders.map((col, i) => (
                                    <th
                                        key={i}
                                        className={`border border-gray-300 p-1 font-semibold text-gray-700
                                            ${i === 0 ? "w-32" : ""}
                                            ${i === 1 ? "w-12" : ""}
                                            ${i === 2 ? "w-40" : ""}
                                            ${i === 10 ? "w-48" : ""}
                                            ${i === 11 ? "w-24" : ""}
                                        `}
                                    >
                                        {col}
                                    </th>
                                ))}
                            </tr>
                            <tr>
                                {newColumnHeaders.map((col, i) => (
                                    <th
                                        key={i}
                                        className={`border border-gray-300 p-2 font-semibold text-gray-700
                                            ${i === 0 ? "w-32" : ""}
                                            ${i === 1 ? "w-12" : ""}
                                            ${i === 2 ? "w-40" : ""}
                                            ${i === 10 ? "w-48" : ""}
                                            ${i === 11 ? "w-24" : ""}
                                        `}
                                    >
                                        {col}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        {/* THÂN BẢNG */}
<tbody>
  {Array.from({ length: numRows }).map((_, rowIndex) => {
    const isEERO = viTri === "EERO";

    // 1. Cấu hình Field Name cho RIÊNG hàng này
    const allFieldMaps = {
      0: { 3: "at1", 4: "at2", 5: "at3", 6: "at4", 7: "at5", 8: "at6", 9: "at7", 10: "at8", 11: "at9" },
      1: { 3: "pc1", 4: "pc2", 5: "pc3", 6: "pc4", 7: "pc5", 8: "pc6", 9: "pc7", 10: "pc8", 11: "pc9" },
      2: { 3: "5s1", 4: "5s2", 5: "5s3", 6: "5s4", 7: "5s5", 8: "5s6", 9: "5s7", 10: "5s8", 11: "5s9" },
      4: { 3: "m1", 4: "m2", 5: "m3", 6: "m4", 7: "m5", 8: "m6", 10: "m8", 11: "m9" },
      6: { 3: "kt1", 4: "kt2", 5: "kt3", 6: "kt4", 7: "kt5", 8: "kt6", 9: "kt7", 10: "kt8", 11: "kt9" },
      7: { 3: "sx1", 4: "sx2", 5: "sx3", 6: "sx4", 7: "sx5", 8: "sx6", 9: "sx7", 10: "sx8", 11: "sx9" },
      9: { 3: "qc1", 4: "qc2", 5: "qc3", 6: "qc4", 7: "qc5", 8: "qc6", 10: "qc7", 11: "qc8" },
      10: { 3: "cl1", 4: "cl2", 5: "cl3", 6: "cl4", 7: "cl5", 8: "cl6", 10: "cl7", 11: "cl8" },
      11: { 3: "ps1", 4: "ps2", 5: "ps3", 6: "ps4", 7: "ps5", 8: "ps6", 10: "ps7", 11: "ps8" },
      12: { 3: "ht1", 4: "ht2", 5: "ht3", 6: "ht4", 7: "ht5", 8: "ht6", 10: "ht7", 11: "ht8" },
      14: { 3: "ad1", 4: "ad2", 5: "ad3", 6: "ad4", 7: "ad5", 10: "ad6", 11: "ad7" },
      16: { 3: "ng1", 4: "ng2", 5: "ng3", 6: "ng4", 7: "ng5", 8: "ng6", 9: isEERO ? "ng_9" : null, 10: "ng7", 11: "ng8" },
      18: { 3: "oe1", 4: "oe2", 5: "oe3", 6: "oe4", 7: "oe5", 10: "oe6", 11: "oe7" },
      19: { 3: "bt1", 4: "bt2", 5: "bt3", 6: "bt4", 7: "bt5", 10: "bt6", 11: "bt7" },
      21: { 3: "nh1", 4: "nh2", 10: "nh3", 11: "nh4" },
      23: { 3: "tk1", 4: "tk2", 5: "tk3", 6: "tk4", 7: "tk5", 10: "tk6", 11: "tk7" },
      25: { 3: "oi1", 4: "oi2", 5: "oi3", 6: "oi4", 7: "oi5", 8: "oi6", 9: "oi7", 10: "oi8", 11: "oi9" },
      27: { 3: "xl1", 4: "xl2", 5: "xl3", 6: "xl4", 7: "xl5", 10: "xl6", 11: "xl7" },
      29: { 3: "dm1", 4: "dm2", 5: "dm3", 6: "dm4", 7: "dm5", 8: "dm6", 10: "dm8", 11: "dm7" },
      31: { 3: "gc1", 4: "gc2", 5: "gc3", 6: "gc4", 10: "gc5", 11: "gc6" },
      33: { 3: "cv1", 4: "cv2", 5: "cv3", 10: "cv4", 11: "cv5" },
      35: { 3: "4m1", 4: "4m2", 5: "4m3", 6: "4m4", 7: "4m5", 10: "4m6", 11: "4m7" },
      37: { 3: "tc1", 4: "tc2", 5: "tc3", 10: "tc4", 11: "tc5" },
    };
    const currentFieldNameMap = allFieldMaps[rowIndex] || {};

    // 2. Cấu hình tiêu đề động
    const dynamicRowSpecificData = {
        15: { 3: "Số lượng sx", 4: "NG công đoạn", 5: "NG bỏ shot", 6: "NG sau sản xuất", 7: "Tổng NG", 8: "% NG", 9: isEERO ? "% NG Top" : null }
    };

   return (
      <tr key={rowIndex}>
        <td className="border border-gray-300 p-1 bg-gray-100 font-medium text-gray-600">{rowIndex + 1}</td>
        {Array.from({ length: numCols }).map((__, colIndex) => {
          
          // ĐÂY LÀ DÒNG QUAN TRỌNG NHẤT:
          const fieldName = currentFieldNameMap[colIndex]; 
          
          const readOnlyData = dynamicRowSpecificData[rowIndex]?.[colIndex] || rowSpecificData[rowIndex]?.[colIndex];
          const isError = errors[fieldName];
          const isReadOnlyGhiChu = colIndex === 10 && rowIndex !== 5 && (ttValues[rowIndex] === "STT" || ttValues[rowIndex] === "TT");

          // LOGIC BÔI XÁM
          if (!fieldName && !readOnlyData && !isReadOnlyGhiChu && colIndex !== 11 && colIndex > 2) {
            return <td key={colIndex} className="border border-gray-300 p-2 bg-gray-100"></td>;
          }

          // --- Cột A (Hạng mục) ---
          if (colIndex === 0) {
            if (col0MergedRows.has(rowIndex)) return null;
            if (mergeConfig[rowIndex]) {
              return <td key={colIndex} rowSpan={mergeConfig[rowIndex].rows} className="border border-gray-300 p-2 bg-gray-100 font-medium text-gray-700 align-middle">{mergeConfig[rowIndex].text}</td>;
            }
            return <td key={colIndex} className="border border-gray-300 p-0"><InputCell fieldName={fieldName} initialValue={internalData[fieldName]} isError={isError} isReadOnly={isReadOnly} isTextArea={true} onValueChange={handleChange} autoResizeTextarea={autoResizeTextarea} /></td>;
          }

          // --- Cột B (TT) ---
          if (colIndex === 1) return <td key={colIndex} className="border border-gray-300 p-1 bg-gray-100 text-gray-500">{ttValues[rowIndex]}</td>;

          // --- Cột C (Nội dung) ---
          if (colIndex === 2) {
            const val = contentValues[rowIndex];
            return val ? <td key={colIndex} className="border border-gray-300 p-2 bg-gray-100 text-left">{val}</td> : <td key={colIndex} className="border border-gray-300 p-0"><InputCell fieldName={fieldName} initialValue={internalData[fieldName]} isReadOnly={isReadOnly} isTextArea={true} onValueChange={handleChange} autoResizeTextarea={autoResizeTextarea} /></td>;
          }

          // --- Các cột dữ liệu và tiêu đề ---
          const isCalculatedField = new Set(["kt7", "kt8", "sx7", "sx8", "ng5", "ng6", "oe5", "bt5"]).has(fieldName);
          const isCellReadOnly = !!readOnlyData || isReadOnlyGhiChu || isCalculatedField;

          if (isCellReadOnly) {
            const isFieldPercentage = PERCENTAGE_FIELDS.has(fieldName);
            const valueDisplay = isCalculatedField ? (internalData[fieldName] || "") : (readOnlyData === "Ghi chú" ? "Ghi chú" : readOnlyData);
            const displayValue = (isFieldPercentage && valueDisplay) ? `${formatNumberWithCommas(valueDisplay)} %` : formatNumberWithCommas(valueDisplay);
            return <td key={colIndex} className={`border border-gray-300 p-2 bg-gray-100 font-medium ${isCalculatedField ? "text-blue-600 font-bold text-center" : "text-left"}`}>{displayValue}</td>;
          }

          return (
            <td key={colIndex} className="border border-gray-300 p-0">
              <InputCell
                fieldName={fieldName}
                initialValue={internalData[fieldName]}
                isError={isError}
                isReadOnly={isReadOnly}
                isPercentage={PERCENTAGE_FIELDS.has(fieldName)}
                onValueChange={handleChange}
              />
            </td>
          );
        })}
      </tr>
    );
  })}
</tbody>
                    </table>
                </div>
                </div>
                </div>
    );
}

// --- 2. COMPONENT BẢNG NHẬP LỖI (CHILD TABLE) ---
// (Giữ nguyên - không thay đổi định dạng số ở đây)

function BangNhapLoi({ bangLoiData, onBangLoiChange, onAddLoiRow, resetKey, isReadOnly }) {
    // Hàm xử lý khi gõ vào Bảng Lỗi
    const handleChange = (rowIndex, colName, value) => {
        // 1. Tạo một bản sao mới của mảng dữ liệu (từ prop)
        const newData = bangLoiData.map((row, rIdx) => {
            if (rIdx === rowIndex) {
                return { ...row, [colName]: value };
            }
            return row;
        });

        // 2. Báo cáo TOÀN BỘ MẢNG MỚI lên "Cha" (Nhapdulieu.jsx)
        onBangLoiChange(newData);
    };

    // Hàm tự động dãn textarea
    const autoResizeTextarea = (e) => {
        e.target.style.height = "auto";
        e.target.style.height = e.target.scrollHeight + "px";
    };

    // --- Dữ liệu cố định (Giữ nguyên) ---
    const hangMucOptions = [
        "An toàn", "Kế hoạch sản xuất", "Nhân sự", "Chất lượng", "Hiệu suất",
        "Nhựa hủy", "Thay khuôn", "Dừng máy", "Gia công phụ","CVTC",
        "4M", "Cải tiến","5S", // Đã đổi tên
    ];

    const picOptions = [
        "PC_LOGISTICS", "Khuôn", "QC_QA", "IT", "New Model",
        "Cơ điện", "Kỹ thuật", "Sản Xuất","Kinh doanh",
    ];

    const tinhTrangOptions = ["Đã xử lý", "Chưa xử lý"];

    // --- RENDER ---
    return (
        <div className="w-full mt-8 px-2 md:px-2">
            <div className="bg-gray-50 rounded-xl p-5 shadow-inner border border-gray-200 w-full overflow-x-auto">
                {/* TIÊU ĐỀ VÀ NÚT THÊM DÒNG */}
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h3 className="text-xl font-semibold text-gray-700">
                        ⚙️ Bảng Nhập Lỗi (Child Table)
                    </h3>
                    {/* 💡 THÊM MỚI: Chỉ hiển thị nút khi KHÔNG ở chế độ "chỉ đọc" */}
                    {!isReadOnly && (
                        <button
                            type="button"
                            onClick={onAddLoiRow}	
                            className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                            >
                                Thêm dòng
                            </button>
                    )}
                </div>

                {/* BẢNG LỖI */}
                <div className="overflow-x-auto">
                    <table className="min-w-full border border-gray-300 text-center text-xs">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="border border-gray-300 p-2 bg-gray-200 w-12">
                                    STT
                                </th>
                                <th className="border border-gray-300 p-2 font-semibold text-gray-700 w-48">
                                    Hạng mục
                                </th>
                                <th className="border border-gray-300 p-2 font-semibold text-gray-700">
                                    Vấn đề
                                </th>
                                <th className="border border-gray-300 p-2 font-semibold text-gray-700">
                                    Nguyên nhân
                                </th>
                                <th className="border border-gray-300 p-2 font-semibold text-gray-700">
                                    Giải pháp
                                </th>
                                <th className="border border-gray-300 p-2 font-semibold text-gray-700 w-48">
                                    PIC
                                </th>
                                <th className="border border-gray-300 p-2 font-semibold text-gray-700 w-40">
                                    Tình trạng
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* ❗ Render các hàng dựa trên prop "bangLoiData" */}
                            {bangLoiData.map((row, rowIndex) => (
                            <tr key={rowIndex}>
                                {/* STT */}
                                <td className="border border-gray-300 p-1 bg-gray-100 font-medium text-gray-600">
                                    {rowIndex + 1}
                                </td>

                                {/* Hạng mục (Select) */}
                                <td className="border border-gray-300 p-0">
                                    <select
                                            value={row.hang_muc}
                                            name="hang_muc"
                                            onChange={(e) =>
                                                // 💡 Chỉ cho phép thay đổi nếu KHÔNG ở chế độ chỉ đọc
                                                !isReadOnly && handleChange(rowIndex, "hang_muc", e.target.value)
                                            }
                                            className="w-full h-7 text-center outline-none focus:bg-blue-50 bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                                            disabled={isReadOnly} // 💡 THÊM THUỘC TÍNH NÀY
                                        >
                                        {/* ... */}
                                        <option value="">-- Chọn --</option>
                                        {hangMucOptions.map((opt) => (
                                            <option key={opt} value={opt}>
                                                {opt}
                                            </option>
                                        ))}
                                    </select>
                                </td>

                                {/* Vấn đề (Textarea) */}
                                <td className="border border-gray-300 p-0">
                                    <textarea
                                            value={row.van_de}
                                            name="van_de"
                                            onChange={(e) => {
                                                // 💡 Chỉ cho phép thay đổi nếu KHÔNG ở chế độ chỉ đọc
                                                !isReadOnly && handleChange(rowIndex, "van_de", e.target.value);
                                                !isReadOnly && autoResizeTextarea(e);
                                            }}
                                            onInput={autoResizeTextarea}
                                            className="w-full h-7 text-center outline-none focus:bg-blue-50 p-1 overflow-hidden disabled:bg-gray-100 disabled:cursor-not-allowed"
                                            rows={1}
                                            disabled={isReadOnly} // 💡 THÊM THUỘC TÍNH NÀY
                                        />
                                </td>

                                {/* Nguyên nhân (Textarea) */}
                                <td className="border border-gray-300 p-0">
                                        <textarea
                                            value={row.nguyen_nhan}
                                            name="nguyen_nhan"
                                            onChange={(e) => {
                                                !isReadOnly && handleChange(rowIndex, "nguyen_nhan", e.target.value);
                                                !isReadOnly && autoResizeTextarea(e);
                                            }}
                                            onInput={autoResizeTextarea}
                                            className="w-full h-7 text-center outline-none focus:bg-blue-50 p-1 overflow-hidden disabled:bg-gray-100 disabled:cursor-not-allowed"
                                            rows={1}
                                            disabled={isReadOnly}
                                        />
                                </td>

                                {/* Giải pháp (Textarea) */}
                                <td className="border border-gray-300 p-0">
                                        <textarea
                                            value={row.giai_phap}
                                            name="giai_phap"
                                            onChange={(e) => {
                                                !isReadOnly && handleChange(rowIndex, "giai_phap", e.target.value);
                                                !isReadOnly && autoResizeTextarea(e);
                                            }}
                                            onInput={autoResizeTextarea}
                                            className="w-full h-7 text-center outline-none focus:bg-blue-50 p-1 overflow-hidden disabled:bg-gray-100 disabled:cursor-not-allowed"
                                            rows={1}
                                            disabled={isReadOnly}
                                        />
                                </td>

                                {/* PIC (Select) */}
                                <td className="border border-gray-300 p-0">
                                    <select
                                        value={row.pic}
                                            name="pic"
                                            onChange={(e) =>
                                                !isReadOnly && handleChange(rowIndex, "pic", e.target.value)
                                            }
                                            className="w-full h-7 text-center outline-none focus:bg-blue-50 bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                                            disabled={isReadOnly}
                                        >
                                        <option value="">-- Chọn --</option>
                                        {picOptions.map((opt) => (
                                            <option key={opt} value={opt}>
                                                {opt}
                                            </option>
                                        ))}
                                    </select>
                                </td>

                                {/* Tình trạng (Select) */}
                                <td className="border border-gray-300 p-0">
                                    <select
                                            value={row.tinh_trang}
                                            name="tinh_trang"
                                            onChange={(e) =>
                                                !isReadOnly && handleChange(rowIndex, "tinh_trang", e.target.value)
                                            }
                                            className="w-full h-7 text-center outline-none focus:bg-blue-50 bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                                            disabled={isReadOnly} // 💡 THÊM
                                        >
                                        <option value="">-- Chọn --</option>
                                        {tinhTrangOptions.map((opt) => (
                                            <option key={opt} value={opt}>
                                                {opt}
                                            </option>
                                        ))}
                                    </select>
                                </td>
                            </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                </div>
            </div>
    );
}