import React, { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { DataContext } from "../../../ContextAPI/DataContext";
import moment from "moment";
import dataThung from "../../../Form/DataThung";

const Kho = ({ user, activeButton }) => {
  const { khoData, setKhoData } = useContext(DataContext);
  const loadInitialState = () => {
    const savedState = localStorage.getItem("checkboxState");
    return savedState ? JSON.parse(savedState) : {};
  };
  const [checkboxState, setCheckboxState] = useState(loadInitialState);

  const fetchDataGoiKho = async () => {
    const apiUrl = `https://apps.htmp.vn:444/api/resource/QL Goi Kho/?limit=500&fields=["name","nguoi_tao","ho_ten_nguoi_tao","bo_phan","tg_tao","dien_thoai","may_duc","hang_day","gate_day","may_loi_cap_nhua","goi_thung","goi_nhua","ma_thung","ma_nhua","so_luong_thung","so_luong_nhua","tg_xu_ly","tg_ket_thuc","tong_tg_xu_ly","nguoi_xu_ly","ho_ten_nguoi_xu_ly","trang_thai","xoa"]&filters=[["trang_thai","=","0"],["xoa","=","0"]]`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
        "Content-Type": "application/json",
      },
    });
    const khoData = await response.json();
    setKhoData(khoData.data);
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

  const handleXulyKho = async (item) => {
    if (user?.bo_phan.toUpperCase() === activeButton) {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/QL Goi Kho/${item.name}`;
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
          await fetchDataGoiKho();
          toast.success("Cập nhật thành công");
        } else {
          toast.error("Cập nhật thất bại");
        }
      } catch (error) {
        console.log("Error", error);
        toast.error("Có lỗi xảy ra");
      }
    } else if (activeButton === "PC_LOGISTICS" && user?.phong_ban === "PC_LOGISTICS") {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/QL Goi Kho/${item.name}`;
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
          await fetchDataGoiKho();
          toast.success("Cập nhật thành công ");
        } else {
          toast.error("Cập nhật thất bại");
        }
      } catch (error) {
        console.log("Error", error);
        toast.error("Có lỗi xảy ra");
      }
    } else {
      toast.warning("Bạn không có quyền thao tác lỗi này");
    }
  };

  const handleKetThucXulyKho = async (item) => {
    if (user?.bo_phan.toUpperCase() === activeButton) {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/QL Goi Kho/${item.name}`;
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
          await fetchDataGoiKho();
          toast.success("Cập nhật thành công");
        } else {
          toast.error("Cập nhật thất bại");
        }
      } catch (error) {
        console.log("Error", error);
        toast.error("Có lỗi xảy ra");
      }
    } else if (activeButton === "PC_LOGISTICS" && user?.phong_ban === "PC_LOGISTICS") {
      const apiUrl = `https://apps.htmp.vn:444/api/resource/QL Goi Kho/${item.name}`;
      const endTime = getCurrentDatetime(); // Thời gian kết thúc xử lý
      const processingTime = calculateTotalTime(item.tg_xu_ly, endTime);
      const putData = {
        tg_ket_thuc: endTime,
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
          await fetchDataGoiKho();
          toast.success("Cập nhật thành công ");
        } else {
          toast.error("Cập nhật thất bại");
        }
      } catch (error) {
        console.log("Error", error);
        toast.error("Có lỗi xảy ra");
      }
    } else {
      toast.warning("Bạn không có quyền thao tác lỗi này");
    }
  };

  const handleXacNhanKho = async (item) => {
    if (user?.bo_phan === item.bo_phan || user?.bo_phan === 'Ca A' || user?.bo_phan === 'Ca B' || user?.bo_phan === 'Ca C' ||user?.phong_ban === 'Sản xuất') {
      if (item.nguoi_xu_ly) {
        const apiUrl = `https://apps.htmp.vn:444/api/resource/QL Goi Kho/${item.name}`;
        const putData = {
          nguoi_xac_nhan: user?.ma_nv,
          ho_ten_nguoi_xac_nhan: user?.ho_va_ten,
          trang_thai: 1,
          tg_xac_nhan: getCurrentDatetime(),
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
            await fetchDataGoiKho();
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
      toast.warning("Bạn không có quyền xác nhận lỗi này.");
    }
  };

  const handleXoa = async(item)=>{
    if (item.nguoi_xu_ly !== null) {
      toast.error('Không thể xóa mục này vì đã có người xử lý.');
      return;
    }

    if (user?.bo_phan === item.bo_phan || user?.bo_phan === 'Ca A' || user?.bo_phan === 'Ca B' || user?.bo_phan === 'Ca C' ||user?.phong_ban === 'Sản xuất') {
    const confirmed = window.confirm("Bạn có chắc chắn muốn xóa mục này?");
    if (confirmed) {
      try {
        const apiUrl = `https://apps.htmp.vn:444/api/resource/QL Goi Kho/${item.name}`;
        const response = await fetch(apiUrl, {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({xoa:1}),
        });
        if(response.ok){
          await fetchDataGoiKho();
          toast.success("Đã xóa thành công.")
        }else{
          toast.error("Có lỗi xảy ra")
        }
      } catch (error) {
        console.error("Lỗi khi xóa:", error);
        toast.error("Xóa thất bại. Vui lòng thử lại.");
      }
    }
    }else{
      toast.error('Bạn không thể xoá mục này !')
    }
  }

  const dataGoiKho = khoData
  .filter((item) => {
    const checkboxKey = `m${item.may_duc}`;
    return checkboxState[checkboxKey] === true && item.trang_thai === 0 && item.xoa === 0;
  })
  .sort((a, b) => {
    if (!a.tg_ket_thuc && b.tg_ket_thuc) return -1; // `a` lên trước nếu chưa có `tg_ket_thuc`
    if (a.tg_ket_thuc && !b.tg_ket_thuc) return 1; // `b` lên trước nếu `a` đã có `tg_xac_nhan`

    const timeA = calculateTotalTime(a.tg_tao, a.tg_xu_ly);
    const timeB = calculateTotalTime(b.tg_tao, b.tg_xu_ly);

    return timeB - timeA; // Thời gian lớn hơn lên đầu
  });

  return (
    <div className="overflow-y-auto ">
      <div className="text-red-600 bg-blue-300 sticky top-0 z-10 w-full h-8 text-xl justify-center items-center flex font-bold">
        {activeButton} - KHÁC: {dataGoiKho.length}
      </div>
      <div className="border border-black">
        {dataGoiKho.map((item) => (
          <div
            key={item.name}
            className="border border-b-green-400 border-b-4 m-1 flex flex-col space-y-1"
          >
            <div className="bg-gray-100 flex flex-row justify-between rounded gap-2">
              <span className="text-2xl font-bold rounded px-3 bg-yellow-600">
                {item.may_duc}
              </span>
              <button 
                className='p-1 rounded-md text-white font-bold bg-blue-500'
                onClick={()=>handleXoa(item)}
                >
                  Xoá
              </button>
            </div>
            <div className="bg-white rounded shadow">
              <div className="flex flex-row ">
                <div>
                  <div className="text-black">
                    Người báo: {item.ho_ten_nguoi_tao}
                  </div>
                  <div></div>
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

              <div className="grid grid-rows-2 items-center">
                <div className="grid grid-cols-3 mb-1 gap-2 items-center justify-center text-center">
                  {item.hang_day === 1 && (
                    <div className="bg-blue-500  text-white rounded">
                      Hàng đầy
                    </div>
                  )}
                  {item.gate_day === 1 && (
                    <div className="bg-green-500  text-white rounded">
                      Gate đầy
                    </div>
                  )}
                  {item.may_loi_cap_nhua === 1 && (
                    <div className="bg-red-500  text-white rounded">
                      Máy lỗi liên quan cấp nhựa
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 text-center mb-2">
                  {item.goi_thung === 1 && (
                    <div className="bg-yellow-500  text-white rounded">
                      <div>
                        Gọi thùng: {item.ma_thung} 
                        <p>Tên: {dataThung.find((thung) => thung.mavt === item.ma_thung)?.tenvt || ""}</p>
                      </div>
                    </div>
                  )}
                  {item.goi_nhua === 1 && (
                    <div className="bg-purple-500  text-white rounded">
                      <div>
                        Gọi nhựa: {item.ma_nhua} - SL: {item.so_luong_nhua}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-row mb-1">
                {!item.tg_xu_ly ? (
                  <button
                    onClick={() => handleXulyKho(item)}
                    className="text-white  rounded-lg p-1 bg-red-600 "
                  >
                    Tạo lúc {item.tg_tao} - Chờ đến xử lý
                  </button>
                ) : !item.tg_ket_thuc ? (
                  <button
                    onClick={() => handleKetThucXulyKho(item)}
                    className="text-white  rounded-lg p-1 bg-yellow-600 "
                  >
                    Đã đến xử lý lúc {item.tg_xu_ly} - Chờ báo xong
                  </button>
                ) : (
                  <button className="text-white  rounded-lg p-1 bg-green-600 ">
                    Đã xử lý xong lúc {item.tg_ket_thuc} - Chờ xác nhận
                  </button>
                )}
                <button
                  onClick={() => handleXacNhanKho(item)}
                  className="rounded-lg p-1   text-white ml-auto bg-gray-400"
                >
                  Xác nhận
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Kho;
