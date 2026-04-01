const predefinedOrder = [
    { bo_phan: "Sản xuất", zones: ["z1", "z2", "z3", "z4", "z5", "z6"] },
    { bo_phan: "Kỹ thuật", zones: ["z1", "z2", "z3", "z4", "z5"] },
    { bo_phan: "Kho", zones: ["z1", "z2", "z3"] },
    { bo_phan: "Khuôn", zones: ["z1"] },
    { bo_phan: "Cơ điện", zones: ["z1"] },
    { bo_phan: "HCNS", zones: ["z1"] },
    { bo_phan: "Kỹ thuật sản xuất", zones: ["z1"] },
    { bo_phan: "New Model", zones: ["z1"] },
    { bo_phan: "QA", zones: ["z1"] },
    { bo_phan: "QC", zones: ["z1"] },
    { bo_phan: "Quản lý sản xuất", zones: ["z1"] },
    { bo_phan: "Kinh doanh", zones: ["z1"] },
    { bo_phan: "Kế toán-XNK", zones: ["z1"] },
    { bo_phan: "Cải tiến", zones: ["z1"] },
  ];

  // Hàm sắp xếp theo thứ tự định trước
  export const sortDataByPredefinedOrder = (data) => {
    return data.sort((a, b) => {
      const boPhanA = a.bo_phan || "Unknown";
      const boPhanB = b.bo_phan || "Unknown";
      const zoneA = a.zone || "Unknown";
      const zoneB = b.zone || "Unknown";
  
      // Tìm thứ tự của bo_phan
      const indexA = predefinedOrder.findIndex((entry) => entry.bo_phan === boPhanA);
      const indexB = predefinedOrder.findIndex((entry) => entry.bo_phan === boPhanB);
  
      // Nếu bo_phan khác nhau thì sắp xếp theo bo_phan
      if (indexA !== indexB) {
        return indexA - indexB;
      }
  
      // Nếu bo_phan giống nhau thì sắp xếp theo zone
      const zoneOrderA = predefinedOrder[indexA]?.zones.indexOf(zoneA);
      const zoneOrderB = predefinedOrder[indexB]?.zones.indexOf(zoneB);
      return zoneOrderA - zoneOrderB;
    });
  };