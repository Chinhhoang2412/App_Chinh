import React, { useContext, useEffect, useState } from "react";
import ChiTietDungMay from "./ChiTietDungMay";
import Dialog from "../../Tailwind/Dialog";
import { DataContext } from "../../ContextAPI/DataContext";
import moment from "moment";
import RoleDialog from "../../Tailwind/RoleDialog";
import { toast } from "react-toastify";

const DungMay = ({ user, activeButton }) => {
  const { dataDM, setDataDM } = useContext(DataContext);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDetails, setSelectedDetails] = useState(null);
  const loadInitialState = () => {
    const savedState = localStorage.getItem("checkboxState");
    return savedState ? JSON.parse(savedState) : {};
  };
  const [checkboxState, setCheckboxState] = useState(loadInitialState);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [employeeInfo, setEmployeeInfo] = useState(null);

  // ************ HÀM ĐÃ CHỈNH SỬA ************
  const handleRoleClick = (item, role) => {
    // 1. Kiểm tra quyền hạn trước khi mở Dialog
    const isAllowedByDepartment = canEnableRole(item, role);

    if (!isAllowedByDepartment) {
      // Nếu bộ phận lỗi không có chức danh hợp lệ cho role này -> chặn và báo lỗi
      toast.error(
        `Bộ phận ${item.bpql_loi} không có chức danh được phép cho role ${role.label}.`
      );
      return;
    }

    // 2. Nếu có quyền, tiến hành mở dialog
    setSelectedDetails(item);
    setSelectedRole(role);
    setIsRoleDialogOpen(true);
  };

  const getTimeColorClass = (minutes) => {
    if (minutes < 10) return "bg-yellow-100 text-black"; // vàng nhạt
    if (minutes < 30) return "bg-yellow-400 text-black"; // vàng
    if (minutes < 60) return "bg-orange-500 text-white"; // cam
    return "bg-red-600 text-white"; // đỏ
  };

  const calculateTotalTime = (startTime, endTime) => {
    if (!startTime) return 0; // chưa có thời điểm bắt đầu
    const start = moment(startTime);
    const end = moment(endTime || new Date()); // nếu chưa có end → giờ hiện tại
    if (!start.isValid() || !end.isValid()) return 0;
    return end.diff(start, "minutes");
  };

  const handleChiTietClick = (item) => {
    setSelectedDetails(item);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedDetails(null);
  };

  const dataDungMay = dataDM
    .filter((item) => {
      const checkboxKey = `m${item.may_duc}`; // Tạo key như "m1", "m2", ...
      return checkboxState[checkboxKey] === true && item.trang_thai === 0;
    })
    .sort((a, b) => {
      const waitingTimeA = calculateTotalTime(
        a.tg_dung_may,
        a.tg_bd_xu_ly || new Date()
      );
      const waitingTimeB = calculateTotalTime(
        b.tg_dung_may,
        b.tg_bd_xu_ly || new Date()
      );
      return waitingTimeB - waitingTimeA;
    });

  useEffect(() => {
    const fetchEmployeeInfo = async () => {
      try {
        const res = await fetch(
          "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.calling_system.get_all_phong_ban_chuc_danh",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            },
          }
        );
        const data = await res.json();

        if (data.message && Array.isArray(data.message)) {
          setEmployeeInfo(data.message);
        }
      } catch (err) {
        console.error("Lỗi load chức danh:", err);
      }
    };

    fetchEmployeeInfo();
  }, []);

  const roleConfig = [
    { field: "ma_cnv", label: "CN/NV", minutes: 15 },
    { field: "ma_sp_leader", label: "SP/Leader", minutes: 30 },
    { field: "ma_truong_ca", label: "TC", minutes: 45 },
    { field: "ma_gs", label: "GS", minutes: 60 },
    { field: "ma_gscc_pp", label: "GSCC/PP", minutes: 75 },
    { field: "ma_tp_tpcc", label: "TP/TPCC", minutes: 120 },
    { field: "ma_pgd", label: "PGĐ", minutes: 180 },
  ];

  const rolePermissionMap = {
    ma_cnv: ["Công nhân","Nhân viên"],
    ma_sp_leader: ["Tổ trưởng", "Tổ phó", "Nhân viên hỗ trợ quản lý"],
    ma_truong_ca: ["Nhân viên cấp cao", "Trưởng ca"],
    ma_gs: ["Giám sát"],
    ma_gscc_pp: ["Giám sát cấp cao", "Phó phòng"],
    ma_tp_tpcc: ["Trưởng phòng", "Trưởng Phòng Cấp Cao"],
    ma_pgd: ["Phó Giám đốc", "Giám đốc"],
  };

  const canEnableRole = (item, role) => {
    if (role.field === "ma_pgd") return true;
    if (!employeeInfo || !Array.isArray(employeeInfo)) return false;
    if (!item.bpql_loi) return false;

    // 1️⃣ Tìm phòng ban tương ứng trong API theo bpql_loi
    const matchedPhongBan = employeeInfo.find(
      (pb) => pb.phong_ban?.toUpperCase() === item.bpql_loi?.toUpperCase()
    );

    if (!matchedPhongBan) return false;

    // 2️⃣ Lấy danh sách chức danh mà phòng ban đó có
    const chucDanhTrongPhong = matchedPhongBan.chuc_danh.map((x) =>
      x.toUpperCase()
    );

    // 3️⃣ Lấy các chức danh được phép thực hiện role này
    const allowedRoles = (rolePermissionMap[role.field] || []).map((x) =>
      x.toUpperCase()
    );

    // 4️⃣ Nếu 2 tập giao nhau (có chức danh nào thuộc cả 2) thì enable
    const hasPermission = allowedRoles.some((r) =>
      chucDanhTrongPhong.includes(r)
    );

    return hasPermission;
  };

  const getRoleButtonClass = (item, role) => {
    const minutes = calculateTotalTime(item.tg_dung_may);
    const isClickable = canEnableRole(item, role);

    if (!isClickable) {
      return "bg-gray-100 text-gray-400 cursor-not-allowed";
    }

    if (item[role.field]) return "bg-blue-500 text-white";

    if (minutes >= role.minutes) return "bg-red-600 text-white";

    return "bg-gray-200 text-black hover:bg-gray-300";
  };

  const handleRoleSubmit = async ({ employeeCode, action }) => {
    try {
      const response = await fetch(
        "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.calling_system.xac_nhan_role",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          },
          body: JSON.stringify({
            name: selectedDetails.name,
            field: selectedRole.field,
            ma_nv: employeeCode,
            action: action,
            time: moment().format("YYYY-MM-DD HH:mm:ss"),
          }),
        }
      );

      const data = await response.json();
      console.log("Response from server:", data);
      if (data.message?.success) {
        toast.success(data.message?.message);
        setIsRoleDialogOpen(false);
      } else {
        toast.error(data.message?.message || "Có lỗi xảy ra");
      }
    } catch (err) {
      console.error(err);
      toast.error("Lỗi kết nối server");
    }
  };

  return (
    <div className="w-1/3 flex flex-col h-screen overflow-y-auto ml-1">
      <div className="text-red-600 sticky top-0 z-10 bg-blue-300 w-full h-8 text-xl justify-center items-center flex font-bold">
        <div>DỪNG MÁY: {dataDungMay.length}</div>
      </div>
      <div className="border border-black">
        {dataDungMay.map((item) => (
          <div
            key={item.name}
            className="border border-b-green-400 border-b-4 m-1 flex flex-col  space-y-2"
          >
            <div className="bg-gray-100 flex flex-row rounded gap-1">
              <span className="text-2xl justify-center items-center font-bold rounded px-3 bg-yellow-600">
                {item.may_duc}
              </span>
              <span className="text-black ml-2">{item.ma_hang}</span>

              <div className="bg-green-300 rounded-lg px-2 ml-auto font-bold">
                Thuộc BP: {item.bpql_loi}
              </div>
            </div>
            <div className="bg-white rounded shadow">
              <div className="flex flex-row ">
                <div>
                  <div className="text-black">
                    Người báo: {item.ho_ten_nguoi_yeu_cau}
                  </div>
                  <div className="text-black">
                    Lỗi: {item.ma_loi} -{" "}
                    {item.ma_loi -
                    item.ten_loi.toLowerCase().startsWith("lỗi khác")
                      ? `${item.ten_loi} : ${item.loi_khac}`
                      : item.ten_loi}
                  </div>
                </div>
                <div className="ml-auto text-center">
                  <div
                    className={`mb-1 font-bold px-1 rounded-lg ${getTimeColorClass(
                      item.tg_bd_xu_ly
                        ? calculateTotalTime(item.tg_dung_may, item.tg_bd_xu_ly)
                        : calculateTotalTime(item.tg_dung_may)
                    )}`}
                  >
                    TG chờ XL:{" "}
                    {item.tg_bd_xu_ly
                      ? calculateTotalTime(item.tg_dung_may, item.tg_bd_xu_ly)
                      : calculateTotalTime(item.tg_dung_may)}
                    '
                  </div>
                  {item.tg_bd_xu_ly && (
                    <div
                      className={`mb-1 font-bold px-1 rounded-lg ${getTimeColorClass(
                        item.tg_bd_xu_ly
                          ? calculateTotalTime(
                              item.tg_bd_xu_ly,
                              item.tg_kt_xu_ly
                            )
                          : calculateTotalTime(item.tg_bd_xu_ly)
                      )}`}
                    >
                      TG XL:{" "}
                      {/* {calculateTotalTime(item.tg_bd_xu_ly, item.tg_kt_xu_ly)} */}
                      {item.tg_bd_xu_ly
                        ? calculateTotalTime(item.tg_bd_xu_ly, item.tg_kt_xu_ly)
                        : calculateTotalTime(item.tg_bd_xu_ly)}
                      '
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 p-1">
                {roleConfig.map((role) => (
                  <div key={role.field} className="relative group">
                    <button
                      className={`border text-sm rounded-md px-1 w-full ${getRoleButtonClass(
                        item,
                        role
                      )}`}
                      onClick={() => handleRoleClick(item, role)}
                    >
                      {role.label}
                    </button>

                    {/* Tooltip hiển thị khi hover */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-20">
                      <div className="bg-gray-100 text-xs rounded px-2 py-1 whitespace-nowrap shadow-md">
                        Sau {role.minutes} phút báo đỏ
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1 p-1">
                {roleConfig.map((role) => {
                  const fullName =
                    item[`${role.field.replace("ma_", "name_")}`];
                  const shortName = fullName
                    ? fullName.trim().split(" ").pop()
                    : "";
                  return (
                    <div
                      key={role.field}
                      className="border text-sm rounded-md px-1 text-center relative group"
                    >
                      {shortName || "-"}
                      {/* Tooltip */}
                      {item[`action_${role.field.replace("ma_", "")}`] && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-10 min-w-[70px]">
                          {/* tooltip box */}
                          <div className="bg-gray-200 text-black text-xs rounded p-1 relative">
                            {item[`action_${role.field.replace("ma_", "")}`]}

                            {/* đuôi hình tam giác */}
                            <div
                              className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 
                        border-l-4 border-r-4 border-t-4 
                        border-l-transparent border-r-transparent border-t-black"
                            ></div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-row mb-1">
                {!item.tg_bd_xu_ly ? (
                  <div
                    className={`font-bold text-sm rounded-lg p-1 ${getTimeColorClass(
                      item.tg_bd_xu_ly
                        ? calculateTotalTime(item.tg_dung_may, item.tg_bd_xu_ly)
                        : calculateTotalTime(item.tg_dung_may)
                    )}`}
                  >
                    Tạo lúc {item.tg_dung_may} - Chờ đến xử lý
                  </div>
                ) : !item.tg_kt_xu_ly ? (
                  <div className="text-white font-bold rounded-lg p-1 bg-yellow-600">
                    Đã đến xử lý lúc {item.tg_bd_xu_ly} - Chờ báo xong
                  </div>
                ) : (
                  <div className="text-white font-bold rounded-lg p-1 bg-green-600">
                    Đã xử lý xong lúc {item.tg_kt_xu_ly} - Chờ xác nhận
                  </div>
                )}
                <button
                  onClick={() => handleChiTietClick(item)}
                  className="rounded-lg text-sm p-1 font-bold text-white ml-auto bg-blue-400"
                >
                  Chi tiết
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Dialog isOpen={isDialogOpen} onClose={handleCloseDialog}>
        {selectedDetails && (
          <ChiTietDungMay
            calculateTotalTime={calculateTotalTime}
            details={selectedDetails}
          />
        )}
      </Dialog>
      <RoleDialog
        isOpen={isRoleDialogOpen}
        onClose={() => setIsRoleDialogOpen(false)}
        selectedRole={selectedRole}
        selectedDetails={selectedDetails}
        onSubmit={handleRoleSubmit}
      />
    </div>
  );
};

export default DungMay;
