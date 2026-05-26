import { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';

// --- CẤU HÌNH QUYỀN ADMIN ---
export const ADMIN_ID = "HP3804";
export const ADMIN_DEPARTMENTS = [
  "Bảo Vệ", "Bếp Ăn", "Ca A", "Ca B", "Ca C", "Cải tiến", "Cơ Điện", "HCNS", 
  "In + Hot", "Iso", "IT", "Kế Toán - XNK", "Kho", "Kho - NVL", "Kho - Vật tư", 
  "Khuôn", "Kinh Doanh", "Kỹ thuật", "Mua Hàng", "Nguyên Vật Liệu Sản Xuất", 
  "PC", "QA", "QC", "Văn phòng sản xuất", "Sorting + Lắp Ráp", "Tạp Vụ", 
  "Tổ Xe", "Tự Động Hóa", "Văn Phòng Kho", "Kỹ thuật line", "Kỹ thuật sản xuất", 
  "Đào tạo", "Quản lý sản xuất", "Văn phòng QC", "BOD Office & NMD"
];

export const useCaiTien5sModel = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [currentUserMaNv, setCurrentUserMaNv] = useState("");
  const [currentDept, setCurrentDept] = useState("");

  const [selectedKzName, setSelectedKzName] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedForUpgrade, setSelectedForUpgrade] = useState(null);
  const [upgradeData, setUpgradeData] = useState({ hang_muc: '', bang_nv: [] });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [masterHangMuc, setMasterHangMuc] = useState([]);
  const [filteredHm, setFilteredHm] = useState([]);
  const [showHmDropdown, setShowHmDropdown] = useState(false);

  const [tongThoiGianToanBo, setTongThoiGianToanBo] = useState(0);
  const [soGiayGiam, setSoGiayGiam] = useState(0);
  const [tongTgSauGiam, setTongTgSauGiam] = useState(0);

  const [fromDate, setFromDate] = useState(() => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1).toISOString().split('T')[0];
  });
  const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);

  const dataCache = useRef({});
  const masterHmCache = useRef([]);

  useEffect(() => {
    const stored = localStorage.getItem('employee');
    if (stored) {
      try {
        const user = JSON.parse(stored);
        const maNv = user.ma_nv || user.manv || "";
        setCurrentUserMaNv(maNv);

        if (maNv === ADMIN_ID) {
          setCurrentDept("Cải tiến");
        } else {
          setCurrentDept( user.bo_phan || "");
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  useEffect(() => {
    if (!currentDept) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const cacheKey = `${currentDept}_${fromDate}_${toDate}`;
        if (dataCache.current[cacheKey]) {
            setData(dataCache.current[cacheKey]);
            setLoading(false);
            return;
        }

        const filters = JSON.stringify([
          ["vi_tri", "=", currentDept],
          ["ngay", ">=", fromDate],
          ["ngay", "<=", toDate],
          ["hieu_qua", "=", "5S"],
          ["kz_duyet", "=", "Duyệt"] 
        ]);

        const fields = JSON.stringify(["name", "ngay", "ma_nv", "ho_ten", "chu_de", "giam_time"]);
        const url = `https://apps.htmp.vn:444/api/resource/Kaizen?filters=${filters}&fields=${fields}&limit_page_length=None`;

        const res = await fetch(url, {
          method: "GET",
          headers: {
            "Authorization": "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          }
        });

        const result = await res.json();
        if (result.data) {
          setData(result.data);
          dataCache.current[cacheKey] = result.data;
        } else {
          setData([]);
        }
      } catch (error) {
        toast.error("Lỗi kết nối máy chủ khi lấy Kaizen");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentDept, fromDate, toDate]);

  useEffect(() => {
    const fetchMasterHangMuc = async () => {
      if (masterHmCache.current.length > 0) {
        setMasterHangMuc(masterHmCache.current);
        return;
      }
      try {
        const res = await fetch(`https://apps.htmp.vn:444/api/resource/QL hang muc?fields=["name","hang_muc"]&limit_page_length=None`, {
          headers: { "Authorization": "token 422e900aa1fee43:d0cc88ed0f4c948" }
        });
        const result = await res.json();
        if (result.data) {
          setMasterHangMuc(result.data);
          masterHmCache.current = result.data;
        }
      } catch (e) {
        console.error("Lỗi tải danh sách hạng mục", e);
      }
    };
    fetchMasterHangMuc();
  }, []);

  useEffect(() => {
    if (!currentDept) return;
    const fetchTongThoiGian = async () => {
      try {
        const url = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_nv_va_chi_tiet_hang_muc?bo_phan=${encodeURIComponent(currentDept)}`;
        const res = await fetch(url, {
          headers: { "Authorization": "token 422e900aa1fee43:d0cc88ed0f4c948" }
        });
        const result = await res.json();
        if (result.message && result.message.status === "success") {
          setTongThoiGianToanBo(result.message.tong_thoi_gian_toan_bo || 0);
        }
      } catch (e) {
        console.error("Lỗi lấy tổng thời gian toàn bộ", e);
      }
    };
    fetchTongThoiGian();
  }, [currentDept]);

  useEffect(() => {
    let giam = 0;
    if (upgradeData.bang_nv && upgradeData.bang_nv.length > 0) {
      upgradeData.bang_nv.forEach(nv => {
        const timeCu = Number(nv.time_st) || 0;
        const timeMoi = Number(nv.time_ed) || 0;
        giam += (timeCu - timeMoi);
      });
    }
    setSoGiayGiam(giam);
    setTongTgSauGiam((Number(tongThoiGianToanBo) || 0) - giam); // Thêm Number để an toàn
  }, [upgradeData.bang_nv, tongThoiGianToanBo]);

  const handleRowClick = (name) => {
    setSelectedKzName(name);
    setShowModal(true);
  };

  const handleOpenUpgrade = (e, item) => {
    e.stopPropagation(); 
    setSelectedForUpgrade(item);
    setUpgradeData({ hang_muc: '', bang_nv: [] });
    setSoGiayGiam(0); 
    setShowUpgradeModal(true);
  };

  const handleHangMucInput = (val) => {
    setUpgradeData({ ...upgradeData, hang_muc: val });
    setShowHmDropdown(true);
    if (val.trim()) {
      setFilteredHm(masterHangMuc.filter(hm => hm.hang_muc.toLowerCase().includes(val.toLowerCase())));
    } else {
      setFilteredHm(masterHangMuc);
    }
  };

  const handleSelectHangMuc = async (hmName) => {
    setUpgradeData(prev => ({ ...prev, hang_muc: hmName }));
    setShowHmDropdown(false);

    if (!currentDept) {
      toast.warning("Không xác định được bộ phận để tải danh sách nhân viên!");
      return;
    }

    try {
      const url = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.get_employees_by_dept_and_category?bo_phan=${encodeURIComponent(currentDept)}&hang_muc=${encodeURIComponent(hmName)}`;
      const res = await fetch(url, {
        method: "GET",
        headers: { "Authorization": "token 422e900aa1fee43:d0cc88ed0f4c948" }
      });

      const result = await res.json();
      if (result.message && result.message.status === "success" && result.message.data) {
        const employeesList = result.message.data.map(emp => ({
          ma_nv: emp.ma_nv || '',
          ten_nv: emp.ten_nv || '',
          bo_phan: emp.bo_phan || '',
          time_st: emp.thoi_gian || 0,
          time_ed: 0, 
          hang_muc: hmName, 
          hang_muc_ql: [], 
          table_anh: []    
        }));
        setUpgradeData(prev => ({ ...prev, bang_nv: employeesList }));
      } else {
        setUpgradeData(prev => ({ ...prev, bang_nv: [] }));
      }
    } catch (e) {
      console.error(e);
      toast.error("Lỗi khi tải danh sách nhân viên");
    }
  };

  const handleAddNvToUpgrade = () => {
    setUpgradeData({
      ...upgradeData,
      bang_nv: [
        ...upgradeData.bang_nv, 
        { ma_nv: '', ten_nv: '', bo_phan: '', time_st: 0, time_ed: 0, hang_muc: upgradeData.hang_muc, hang_muc_ql: [], table_anh: [] }
      ]
    });
  };

  const handleRemoveNvFromUpgrade = (index) => {
    const newBangNv = [...upgradeData.bang_nv];
    newBangNv.splice(index, 1);
    setUpgradeData({ ...upgradeData, bang_nv: newBangNv });
  };

  const handleChangeUpgradeNv = (index, field, value) => {
    const newBangNv = [...upgradeData.bang_nv];
    newBangNv[index][field] = value;
    setUpgradeData({ ...upgradeData, bang_nv: newBangNv });
  };

  const handleSubmitUpgrade = async () => {
    if (!upgradeData.hang_muc.trim()) {
      toast.warning("Vui lòng nhập hạng mục!");
      return;
    }

    setIsSubmitting(true);
    try {
      const stored = localStorage.getItem('employee');
      const user = stored ? JSON.parse(stored) : {};
      const today = new Date().toISOString().split('T')[0];

      const mappedBangNv = upgradeData.bang_nv.map(nv => ({
        ...nv,
        hang_muc: upgradeData.hang_muc
      }));

      const payload = {
        ngay: today,
        ma_ld: user.name || user.ma_nv || '',
        ten_ld: user.ho_ten || user.ten_nv || '',
        id_kz: selectedForUpgrade.name,
        chu_de: selectedForUpgrade.chu_de,
        hang_muc: upgradeData.hang_muc,
        bang_nv: mappedBangNv, 
        so_giay: soGiayGiam,
        tong_tg: tongTgSauGiam,
        tg_truoc: tongThoiGianToanBo  
      };

      // 1. LƯU LỊCH SỬ CẢI TIẾN
      const res = await fetch(`https://apps.htmp.vn:444/api/resource/QL cai tien hang muc`, {
        method: "POST",
        headers: {
          "Authorization": "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        toast.success("Áp dụng hạng mục cải tiến thành công!");
        
        // --- 2. GỌI API CẬP NHẬT LẠI T.GIAN GỐC TRÊN NHÂN VIÊN ---
        const updatePayload = upgradeData.bang_nv.map(nv => ({
            ma_nv: nv.ma_nv,
            hang_muc: upgradeData.hang_muc,
            time_ed: nv.time_ed
        }));

        const updateRes = await fetch(`https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.5s1.cap_nhat_thoi_gian_hang_muc`, {
            method: "POST",
            headers: {
                "Authorization": "token 422e900aa1fee43:d0cc88ed0f4c948",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ data: updatePayload })
        });

        const updateResult = await updateRes.json();
        
        if (updateResult.message && updateResult.message.status === "success") {
            console.log("Đã ghi đè thời gian mới vào CSDL gốc.");
        } else {
            toast.warning("Cải tiến OK, nhưng quá trình cập nhật thời gian gốc gặp sự cố ngầm.");
            console.error("Lỗi update DB:", updateResult);
        }

        setShowUpgradeModal(false);
      } else {
        const err = await res.json();
        toast.error(`Lỗi: ${err.exception?.split(':').pop() || "Không thể lưu dữ liệu"}`);
      }
    } catch (e) {
      toast.error("Lỗi kết nối máy chủ!");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    data, loading,
    currentUserMaNv, currentDept, setCurrentDept,
    selectedKzName, showModal, setShowModal,
    showUpgradeModal, setShowUpgradeModal, selectedForUpgrade,
    upgradeData, isSubmitting,
    masterHangMuc, filteredHm, showHmDropdown, setShowHmDropdown, setFilteredHm,
    fromDate, setFromDate, toDate, setToDate,
    tongThoiGianToanBo, soGiayGiam, tongTgSauGiam,
    handleRowClick, handleOpenUpgrade, handleHangMucInput, handleSelectHangMuc,
    handleAddNvToUpgrade, handleRemoveNvFromUpgrade, handleChangeUpgradeNv, handleSubmitUpgrade
  };
};