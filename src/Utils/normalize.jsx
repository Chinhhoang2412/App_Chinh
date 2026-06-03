export const normalizeBoPhan = (value = "") => {
  const map = {
    "BẢO VỆ": "Bảo vệ",
    "BẾP ĂN": "Bếp ăn",
    "CƠ ĐIỆN": "Cơ điện",
    "IN + HOT": "In+ Hot",
    "KẾ TOÁN - XNK": "Kế toán-XNK",
    "KHO - NVL": "Kho - NVL",
    "KHO - VẬT TƯ": "Kho- Vật tư",
    "KINH DOANH": "Kinh doanh",
    "MUA HÀNG": "Mua hàng",
    "PHÒNG NEW MODEL": "New Model",
    "NEW MODEL": "New Model",
    "SORTING + LẮP RÁP": "Sorting + Lắp ráp",
    "TẠP VỤ": "Tạp vụ",
    "TỔ XE": "Tổ xe",
    "TỰ ĐỘNG HÓA": "Tự động hóa",
    "VĂN PHÒNG KHO": "Văn phòng kho",
    "VĂN PHÒNG SẢN XUẤT": "Phòng Sản xuất",
  };

  return map[value.trim().toUpperCase()] || value;
};

export const normalizePhongBan = (value = "") => {
  const key = value.trim().toUpperCase();

  const map = {
    "PHÒNG SẢN XUẤT": "SẢN XUẤT",
    "PHÒNG HÀNH CHÍNH NHÂN SỰ": "HÀNH CHÍNH NHÂN SỰ",
    "PHÒNG CƠ ĐIỆN": "CƠ ĐIỆN",
    "PHÒNG PC & LOGISTICS": "PC & LOGISTICS",
    "PHÒNG ISO": "ISO",
    "PHÒNG CẢI TIẾN": "CẢI TIẾN",
    "PHÒNG KINH DOANH": "KINH DOANH",
    "PHÒNG NEW MODEL": "NEW MODEL",
    "PHÒNG KẾ TOÁN - XNK": "KẾ TOÁN-XNK",
    "PHÒNG QC_QA": "QC_QA",
    "PHÒNG IT-ERP": "IT-ERP",
  };

  return map[key] || key.replace(/^PHÒNG\s+/, "");
};