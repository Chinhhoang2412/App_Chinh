import React, { useContext, useEffect, useState } from "react";
import Kho from "./Kho";
import Khac from "./Khac";
import { toast } from "react-toastify";
import { DataContext } from "../../../ContextAPI/DataContext";
import moment from "moment";
import Dialog2 from "../../../Tailwind/Dialog2";
import FormKetThuc from "./Form/FormKetThuc";
import FormXuLy from "./Form/FormXuLy";
import RoleDialog from "../../../Tailwind/RoleDialog";

const BoPhanDungMay = ({ activeButton, user }) => {
  const { dungMayData, setDungMayData } = useContext(DataContext);
  const [showFormXuLy, setShowFormXuLy] = useState(false);
  const [showFormKetThuc, setShowFormKetThuc] = useState(false);
  const [employeeInfo, setEmployeeInfo] = useState(null);

  const loadInitialState = () => {
    const savedState = localStorage.getItem("checkboxState");
    return savedState ? JSON.parse(savedState) : {};
  };
  const [checkboxState, setCheckboxState] = useState(loadInitialState);

  const [currentItem, setCurrentItem] = useState(null);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedDetails, setSelectedDetails] = useState(null);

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

  const handleRoleClick = (item, role) => {
    const isAllowedByDepartment = canEnableRole(item, role);

    if (!isAllowedByDepartment) {
      toast.error(
        `Bộ phận ${item.bpql_loi} không có chức danh được phép cho role ${role.label}.`
      );
      return;
    }

    setSelectedDetails(item);
    setSelectedRole(role);
    setIsRoleDialogOpen(true);
  };

  const fetchDataDungMay = async () => {
    const apiUrl = `https://apps.htmp.vn:444/api/resource/Data Dung May/?limit=500&fields=["name","may_duc","ma_hang","ten_hang","ma_loi","bpql_loi","nguoi_yeu_cau","ho_ten_nguoi_yeu_cau","bo_phan","ten_loi","loi_khac","tg_dung_may","tg_bd_xu_ly","tg_kt_xu_ly","thoi_gian_xu_ly","nguoi_xu_ly","ho_ten_nguoi_xu_ly","trang_thai","tong_tg_dung_may"]&filters=[["trang_thai","=","0"]]`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-Type": "application/json",
      },
    });
    const data = await response.json();
    const filteredData = data.data.filter(
      (item) => item.bpql_loi === activeButton
    );
    setDungMayData(filteredData);
  };

  const calculateTotalTime = (startTime, endTime = new Date()) => {
    const start = moment(startTime); // Sử dụng moment để chuyển đổi thời gian
    const end = moment(endTime);

    if (!start.isValid() || !end.isValid()) {
      console.error("Thời gian không hợp lệ");
      return NaN;
    }

    const diffInMinutes = end.diff(start, "minutes"); // Tính sự khác biệt trong phút
    return diffInMinutes;
  };

  const getCurrentDatetime = () => moment().format("YYYY-MM-DD HH:mm:ss");

  const getTimeColorClass = (minutes) => {
    if (minutes < 10) return "bg-yellow-100 text-black"; // vàng nhạt
    if (minutes < 30) return "bg-yellow-400 text-black"; // vàng
    if (minutes < 60) return "bg-orange-500 text-white"; // cam
    return "bg-red-600 text-white";
  };

  const handleXuly = async (item) => {
    if (user?.bo_phan.toUpperCase() === activeButton) {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Data Dung May/${item.name}`;
      const putData = {
        nguoi_xu_ly: user?.ma_nv,
        ho_ten_nguoi_xu_ly: user?.ho_va_ten,
        tg_bd_xu_ly: getCurrentDatetime(),
      };
      try {
        const response = await fetch(apiUrl, {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(putData),
        });

        if (response.ok) {
          await fetchDataDungMay();

          toast.success("Bắt đầu xử lý");
        } else {
          toast.error("Cập nhật thất bại");
        }
      } catch (error) {
        console.log("Error", error);
        toast.error("Có lỗi xảy ra");
      }
    } else if (activeButton === "KHO" && user?.phong_ban === "Logistics") {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Data Dung May/${item.name}`;
      const putData = {
        nguoi_xu_ly: user?.ma_nv,
        ho_ten_nguoi_xu_ly: user?.ho_va_ten,
        tg_bd_xu_ly: getCurrentDatetime(),
      };
      try {
        const response = await fetch(apiUrl, {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(putData),
        });

        if (response.ok) {
          await fetchDataDungMay();
          toast.success("Bắt đầu xử lý ");
        } else {
          toast.error("Cập nhật thất bại");
        }
      } catch (error) {
        console.log("Error", error);
        toast.error("Có lỗi xảy ra");
      }
    } else if (activeButton === "SẢN XUẤT" && user?.phong_ban === "Sản xuất") {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Data Dung May/${item.name}`;
      const putData = {
        nguoi_xu_ly: user?.ma_nv,
        ho_ten_nguoi_xu_ly: user?.ho_va_ten,
        tg_bd_xu_ly: getCurrentDatetime(),
      };
      try {
        const response = await fetch(apiUrl, {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(putData),
        });

        if (response.ok) {
          await fetchDataDungMay();
          toast.success("Bắt đầu xử lý ");
        } else {
          toast.error("Cập nhật thất bại");
        }
      } catch (error) {
        console.log("Error", error);
        toast.error("Có lỗi xảy ra");
      }
    } else {
      setCurrentItem(item); // Lưu lại item hiện tại
      setShowFormXuLy(true);
    }
  };

  const handleKetThucXuly = async (item) => {
    if (user?.bo_phan.toUpperCase() === activeButton) {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Data Dung May/${item.name}`; // Thời gian kết thúc xử lý
      const endTime = getCurrentDatetime(); // Thời gian kết thúc xử lý
      const processingTime = calculateTotalTime(item.tg_bd_xu_ly, endTime);
      const putData = {
        tg_kt_xu_ly: getCurrentDatetime(),
        thoi_gian_xu_ly: processingTime,
      };
      try {
        const response = await fetch(apiUrl, {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(putData),
        });

        if (response.ok) {
          console.log(response.message);

          await fetchDataDungMay();
          toast.success("Đã xử lý xong");
        } else {
          toast.error("Cập nhật thất bại");
        }
      } catch (error) {
        console.log("Error", error);
        toast.error("Có lỗi xảy ra");
      }
    } else if (activeButton === "KHO" && user?.phong_ban === "Logistics") {
      // Điều kiện riêng cho trường hợp activeButton = 'KHO' và user.phong_ban = 'Logistic'
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Data Dung May/${item.name}`;
      const endTime = getCurrentDatetime();
      const processingTime = calculateTotalTime(item.tg_bd_xu_ly, endTime);
      const putData = {
        tg_kt_xu_ly: endTime,
        thoi_gian_xu_ly: processingTime,
      };
      try {
        const response = await fetch(apiUrl, {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(putData),
        });

        if (response.ok) {
          await fetchDataDungMay();
          toast.success("Đã xử lý xong ");
        } else {
          toast.error("Cập nhật thất bại");
        }
      } catch (error) {
        console.log("Error", error);
        toast.error("Có lỗi xảy ra");
      }
    } else if (activeButton === "SẢN XUẤT" && user?.phong_ban === "Sản xuất") {
      // Điều kiện riêng cho trường hợp activeButton = 'KHO' và user.phong_ban = 'Logistic'
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Data Dung May/${item.name}`;
      const endTime = getCurrentDatetime();
      const processingTime = calculateTotalTime(item.tg_bd_xu_ly, endTime);
      const putData = {
        tg_kt_xu_ly: endTime,
        thoi_gian_xu_ly: processingTime,
      };
      try {
        const response = await fetch(apiUrl, {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(putData),
        });

        if (response.ok) {
          await fetchDataDungMay();
          toast.success("Đã xử lý xong ");
        } else {
          toast.error("Cập nhật thất bại");
        }
      } catch (error) {
        console.log("Error", error);
        toast.error("Có lỗi xảy ra");
      }
    } else {
      setCurrentItem(item);
      setShowFormKetThuc(true);
    }
  };

  const handleXacNhan = async (item) => {
    const employee = JSON.parse(localStorage.getItem("employee"));

    if (!employee) {
      toast.error("Không tìm thấy thông tin user");
      return;
    }

    if (!employee.ma_nv || !employee.ho_va_ten) {
      toast.error("Dữ liệu user không hợp lệ");
      return;
    }

    const isAllowed =
      employee.bo_phan === item.bo_phan ||
      ["Ca A", "Ca B", "Ca C","Phòng Sản xuất"].includes(employee.bo_phan);

    if (!isAllowed) {
      toast.warning("Bạn không có quyền xác nhận");
      return;
    }

    if (!item.nguoi_xu_ly) {
      toast.warning("Yêu cầu chưa được xử lý.");
      return;
    }

    const apiUrl = `https://apps.htmp.vn:444/api/resource/Data Dung May/${item.name}`;

    const putData = {
      nguoi_xac_nhan: employee.ma_nv,
      ho_ten_nguoi_xac_nhan: employee.ho_va_ten,
      trang_thai: 1,
      tg_xac_nhan: moment().format("YYYY-MM-DD HH:mm:ss"),
      tong_tg_dung_may: calculateTotalTime(item.tg_dung_may),
    };

    try {
      const response = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(putData),
      });

      if (response.ok) {
        toast.success("Xác nhận thành công");
        await fetchDataDungMay();
      } else {
        toast.error("Cập nhật thất bại");
      }
    } catch (error) {
      console.error(error);
      toast.error("Có lỗi xảy ra");
    }
  };

  const dataDungMay = dungMayData
    .filter(
      (item) => item.bpql_loi?.toUpperCase() === activeButton.toUpperCase()
    )
    .filter((item) => {
      const checkboxKey = `m${item.may_duc}`;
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

  const handleCloseDialog = () => {
    setShowFormXuLy(false);
    setShowFormKetThuc(false);
  };

  const handleSubmitMaNvSuccess = () => {
    fetchDataDungMay();
    handleCloseDialog();
  };

  const roleConfig = [
    { field: "ma_cnv", label: "CN/NV", minutes: 15 },
    { field: "ma_sp_leader", label: "SP/Leader", minutes: 30 },
    { field: "ma_truong_ca", label: "Trưởng ca", minutes: 45 },
    { field: "ma_gs", label: "Giám sát", minutes: 60 },
    { field: "ma_gscc_pp", label: "GSCC/PP", minutes: 75 },
    { field: "ma_tp_tpcc", label: "TP/TPCC", minutes: 120 },
    { field: "ma_pgd", label: "PGĐ", minutes: 180 },
  ];

  const rolePermissionMap = {
    ma_cnv: ["Nhân viên", "Công nhân"],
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

    const matchedPhongBan = employeeInfo.find(
      (pb) => pb.phong_ban?.toUpperCase() === item.bpql_loi?.toUpperCase()
    );

    if (!matchedPhongBan) return false;

    const chucDanhTrongPhong = matchedPhongBan.chuc_danh.map((x) =>
      x.toUpperCase()
    );
    const allowedRoles = (rolePermissionMap[role.field] || []).map((x) =>
      x.toUpperCase()
    );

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
      if (data.message?.success) {
        toast.success(data.message?.message);
        setIsRoleDialogOpen(false);
        fetchDataDungMay();
      } else {
        toast.error(data.message?.message || "Có lỗi xảy ra");
      }
    } catch (err) {
      console.error(err);
      toast.error("Lỗi kết nối server");
    }
  };

  return (
    <div className="w-1/3 flex flex-col ml-1">
      <div className="max-h-screen overflow-y-auto">
        <div className="overflow-y-auto">
          <div className="text-red-600 sticky top-0 z-10 bg-blue-300 w-full h-8 text-xl justify-center items-center flex font-bold">
            DỪNG MÁY: {dataDungMay.length}
          </div>
          <div className="border border-black">
            {dataDungMay.map((item) => (
              <div
                key={item.name}
                className="border m-1 border-b-green-400 border-b-4 mb-1 flex flex-col space-y-1"
              >
                <div className="bg-gray-100 flex flex-row rounded gap-2">
                  <span className="text-2xl font-bold rounded px-3 bg-yellow-600">
                    {item.may_duc}
                  </span>
                  <span className="text-black  ml-2">{item.ma_hang}</span>
                  <div className="bg-green-300 rounded-lg px-2 ml-auto font-bold">
                    Thuộc BP: {item.bpql_loi}
                  </div>
                </div>
                <div className="bg-white  rounded shadow">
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
                    <div className="ml-auto">
                      <div
                        className={`mb-1 font-bold px-1 rounded-lg ${getTimeColorClass(
                          item.tg_bd_xu_ly
                            ? calculateTotalTime(
                                item.tg_dung_may,
                                item.tg_bd_xu_ly
                              )
                            : calculateTotalTime(item.tg_dung_may)
                        )}`}
                      >
                        TG chờ XL:{" "}
                        {item.tg_bd_xu_ly
                          ? calculateTotalTime(
                              item.tg_dung_may,
                              item.tg_bd_xu_ly
                            )
                          : calculateTotalTime(item.tg_dung_may)}
                        '
                      </div>
                      {item.tg_kt_xu_ly && (
                        <div
                          className={`mb-1 font-bold px-1 rounded-lg ${getTimeColorClass(
                            calculateTotalTime(
                              item.tg_bd_xu_ly,
                              item.tg_kt_xu_ly
                            )
                          )}`}
                        >
                          TG XL:
                          {calculateTotalTime(
                            item.tg_bd_xu_ly,
                            item.tg_kt_xu_ly
                          )}
                          '
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-1 p-1">
                    {roleConfig.map((role) => (
                      <button
                        key={role.field}
                        className={`border text-sm rounded-md px-1 ${getRoleButtonClass(
                          item,
                          role
                        )}`}
                        onClick={() => handleRoleClick(item, role)}
                      >
                        {role.label}
                      </button>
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
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-10">
                              {/* tooltip box */}
                              <div className="bg-gray-200 text-black text-xs rounded p-1 whitespace-nowrap relative">
                                {
                                  item[
                                    `action_${role.field.replace("ma_", "")}`
                                  ]
                                }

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
                      <button
                        onClick={() => handleXuly(item)}
                        className={`font-bold rounded-lg p-1 ${getTimeColorClass(
                          item.tg_bd_xu_ly
                            ? calculateTotalTime(
                                item.tg_dung_may,
                                item.tg_bd_xu_ly
                              )
                            : calculateTotalTime(item.tg_dung_may)
                        )}`}
                      >
                        Tạo lúc {item.tg_dung_may} - Chờ đến xử lý
                      </button>
                    ) : !item.tg_kt_xu_ly ? (
                      <button
                        onClick={() => handleKetThucXuly(item)}
                        className="text-white font-bold  rounded-lg p-1 bg-yellow-600"
                      >
                        Đã đến xử lý lúc {item.tg_bd_xu_ly} - Chờ báo xong
                      </button>
                    ) : (
                      <button className="text-white font-bold  rounded-lg p-1 bg-green-600">
                        Đã xử lý xong lúc {item.tg_kt_xu_ly} - Chờ xác nhận
                      </button>
                    )}
                    <button
                      disabled={!item.tg_kt_xu_ly}
                      onClick={() => handleXacNhan(item)}
                      className="rounded-lg p-1 font-bold text-white ml-auto hover:bg-blue-500 bg-gray-400"
                    >
                      Xác nhận
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* row2 */}
        {/* {activeButton === "KHO" ? (
          <Kho user={user} activeButton={activeButton} />
        ) : (
          <Khac user={user} activeButton={activeButton} />
        )} */}
      </div>
      {showFormXuLy && (
        <Dialog2
          isOpen={showFormXuLy}
          onClose={handleCloseDialog}
          title="Nhập mã nhân viên xử lý"
        >
          <FormXuLy
            onClose={handleCloseDialog}
            onSuccess={handleSubmitMaNvSuccess}
            activeButton={activeButton}
            currentItem={currentItem}
          />
        </Dialog2>
      )}
      {showFormKetThuc && (
        <Dialog2
          isOpen={showFormKetThuc}
          onClose={handleCloseDialog}
          title="Nhập mã nhân viên kết thúc xử lý"
        >
          <FormKetThuc
            onClose={handleCloseDialog}
            onSuccess={handleSubmitMaNvSuccess}
            activeButton={activeButton}
            currentItem={currentItem}
          />
        </Dialog2>
      )}
      {/*  */}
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

export default BoPhanDungMay;
