import React, { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { DataContext } from "../../../ContextAPI/DataContext";
import moment from "moment";
import Dialog2 from "../../../Tailwind/Dialog2";
import FormXacNhan from "./FormGoiKhac/FormXacNhan";
import FormKetThuc from "./FormGoiKhac/FormKetThuc";
import FormXuLy from "./FormGoiKhac/FormXuLy";

const Khac = ({ user, activeButton }) => {
  const { khacData, setKhacData } = useContext(DataContext);
  const [showFormXuLy, setShowFormXuLy] = useState(false);
  const [showFormKetThuc, setShowFormKetThuc] = useState(false);
  const [showFormXacNhan, setShowFormXacNhan] = useState(false);
  const loadInitialState = () => {
    const savedState = localStorage.getItem("checkboxState");
    return savedState ? JSON.parse(savedState) : {};
  };
  const [checkboxState, setCheckboxState] = useState(loadInitialState);
  const [currentItem, setCurrentItem] = useState(null);

  const fetchDataGoiKhac = async () => {
    const apiUrl = `https://apps.htmp.vn:444/api/resource/Cac yeu cau van de may duc/?limit=500&fields=["name","nguoi_tao","ho_ten_nguoi_tao","bo_phan","tg_tao","dien_thoai","may_duc","noi_dung_yeu_cau","bpql_loi","nguoi_xu_ly","ho_ten_nguoi_xu_ly","tg_xu_ly","tg_ket_thuc","tong_tg_xu_ly","trang_thai"]&filters=[["trang_thai","=","0"]]`;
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
    setKhacData(filteredData);
  };
  // useEffect(() => {
  //   fetchDataGoiKhac();
  //   const interval = setInterval(fetchDataGoiKhac, 5000);
  //   return () => clearInterval(interval);
  // }, [activeButton]);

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

  const getCurrentDatetime = () => {
    const currentDatetime = new Date();
    const year = currentDatetime.getFullYear();
    const month = String(currentDatetime.getMonth() + 1).padStart(2, "0");
    const day = String(currentDatetime.getDate()).padStart(2, "0");
    const hours = String(currentDatetime.getHours()).padStart(2, "0");
    const minutes = String(currentDatetime.getMinutes()).padStart(2, "0");
    const seconds = String(currentDatetime.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const handleXulyKhac = async (item) => {
    if (user?.bo_phan.toUpperCase() === activeButton) {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Cac yeu cau van de may duc/${item.name}`;
      const putData = {
        nguoi_xu_ly: user?.ma_nv,
        ho_ten_nguoi_xu_ly: user?.ho_va_ten,
        tg_xu_ly: getCurrentDatetime(),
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
          await fetchDataGoiKhac();
          toast.success("Cập nhật thành công");
        } else {
          toast.error("Cập nhật thất bại");
        }
      } catch (error) {
        console.log("Error", error);
        toast.error("Có lỗi xảy ra");
      }
    } else {
      setCurrentItem(item);
      setShowFormXuLy(true);
    }
  };

  const handleKetThucXulyKhac = async (item) => {
    if (user?.bo_phan.toUpperCase() === activeButton) {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/Cac yeu cau van de may duc/${item.name}`;
      const endTime = getCurrentDatetime(); // Thời gian kết thúc xử lý
      const processingTime = calculateTotalTime(item.tg_xu_ly, endTime);
      const putData = {
        tg_ket_thuc: getCurrentDatetime(),
        tong_tg_xu_ly: processingTime,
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
          await fetchDataGoiKhac();
          toast.success("Cập nhật thành công");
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

  const handleXacNhanKhac = async (item) => {
    if (
      user?.bo_phan === item.bo_phan ||
      user?.bo_phan === "Ca A" ||
      user?.bo_phan === "Ca B" ||
      user?.bo_phan === "Ca C" ||
      user?.phong_ban === "Sản xuất"
    ) {
      if (item.nguoi_xu_ly) {
        const apiUrl = `https://apps.htmp.vn:444/api/resource/Cac yeu cau van de may duc/${item.name}`;
        const putData = {
          nguoi_xac_nhan: user?.ma_nv,
          ho_ten_nguoi_xac_nhan: user?.ho_va_ten,
          trang_thai: 1,
          tg_xac_nhan: getCurrentDatetime(),
        };
        console.log("item bộ phận", item.bo_phan);
        console.log("user", user.bo_phan);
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
            await fetchDataGoiKhac();
            toast.success("Xác nhận thành công");
          } else {
            toast.error("Xác nhận thất bại");
          }
        } catch (error) {
          console.error("Error:", error);
          toast.error("Có lỗi xảy ra");
        }
      } else {
        toast.warning("Yêu cầu chưa được xử lý.");
      }
    } else {
      setCurrentItem(item);
      setShowFormXacNhan(true);
    }
  };

  const dataGoiKhac = khacData.filter((item) => {
    // Lọc chỉ các máy có trạng thái checkbox tương ứng được bật (true)
    const checkboxKey = `m${item.may_duc}`; // Tạo key như "m1", "m2", ...
    return checkboxState[checkboxKey] === true && item.trang_thai === 0;
  });

  const handleCloseDialog = () => {
    setShowFormXuLy(false);
    setShowFormKetThuc(false);
    setShowFormXacNhan(false);
  };

  const handleSubmitMaNvSuccess = () => {
    fetchDataDungMay();
    handleCloseDialog();
  };

  return (
    <div className="overflow-y-auto">
      <div className="text-red-600 sticky top-0 z-10 bg-blue-300 w-full h-8 text-xl justify-center items-center flex font-bold">
        {activeButton} - KHÁC: {dataGoiKhac.length}
      </div>
      <div className="border border-black">
        {dataGoiKhac.map((item) => (
          <div
            key={item.name}
            className="border border-b-green-400 border-b-4 mb-1 flex flex-col space-y-4"
          >
            <div className="bg-gray-100 flex flex-row rounded gap-2">
              <span className="text-2xl font-bold rounded px-3 bg-yellow-600">
                {item.may_duc}
              </span>
            </div>
            <div className="bg-white rounded shadow">
              <div className="flex flex-row ">
                <div>
                  <div className="text-black">
                    Người báo: {item.ho_ten_nguoi_tao}
                  </div>
                  <p className="text-black">
                    Nội dung lỗi: {item.noi_dung_yeu_cau}
                  </p>
                </div>
                <div className="ml-auto">
                  <div className="text-white mb-1 font-bold bg-red-600 px-1 rounded-lg ">
                    TG chờ xử lý:{" "}
                    {item.tg_xu_ly
                      ? calculateTotalTime(item.tg_tao, item.tg_xu_ly)
                      : calculateTotalTime(item.tg_tao)}
                    '
                  </div>
                  {item.tg_ket_thuc && (
                    <div className="text-white mb-1 font-bold bg-yellow-600 px-1 rounded-lg">
                      TG xử lý:
                      {calculateTotalTime(item.tg_xu_ly, item.tg_ket_thuc)}'
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-row mb-1">
                {!item.tg_xu_ly ? (
                  <button
                    onClick={() => handleXulyKhac(item)}
                    className="text-white font-bold rounded-lg p-1 bg-red-600 "
                  >
                    Tạo lúc {item.tg_tao} - Chờ đến xử lý
                  </button>
                ) : !item.tg_ket_thuc ? (
                  <button
                    onClick={() => handleKetThucXulyKhac(item)}
                    className="text-white font-bold rounded-lg p-1 bg-yellow-600 "
                  >
                    Đã đến xử lý lúc {item.tg_xu_ly} - Chờ báo xong
                  </button>
                ) : (
                  <button className="text-white font-bold rounded-lg p-1 bg-green-600 ">
                    Đã xử lý xong lúc {item.tg_ket_thuc} - Chờ xác nhận
                  </button>
                )}
                <button
                  onClick={() => handleXacNhanKhac(item)}
                  className="rounded-lg p-1 font-bold hover:bg-blue-500 text-white ml-auto bg-gray-400"
                >
                  Xác nhận
                </button>
              </div>
            </div>
          </div>
        ))}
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
      {showFormXacNhan && (
        <Dialog2
          isOpen={showFormXacNhan}
          onClose={handleCloseDialog}
          title="Nhập mã nhân viên xác nhận"
        >
          <FormXacNhan
            onClose={handleCloseDialog}
            onSuccess={handleSubmitMaNvSuccess}
            activeButton={activeButton}
            currentItem={currentItem}
          />
        </Dialog2>
      )}
    </div>
  );
};

export default Khac;
