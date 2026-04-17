import { faBars } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import Select from "react-select";
import KJS from "../BanTemVT/handyAPI";
import { Vitri } from "./Vitri";
import { searchVTKho } from "../Utils/Search";

const InputKho = () => {
  const [vtInput, setVTInput] = useState("");
  const [suggestVT, setSuggestVT] = useState([]);
  const [showSuggestVT, setShowSuggestVT] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [qrInput, setQrInput] = useState("");
  const [arrTem, setArrTem] = useState(() => {
    const storedArrTem = localStorage.getItem("arrTem");
    return storedArrTem ? JSON.parse(storedArrTem) : []; // Khôi phục từ localStorage hoặc gán mảng rỗng
  });
  const [arrMa, setArrMa] = useState(() => {
    const storedArrMa = localStorage.getItem("arrMa");
    return storedArrMa ? JSON.parse(storedArrMa) : [];
  });
  const [maNV, setMaNV] = useState(() => localStorage.getItem("maNV") || "");

  const [ghiChu, setGhiChu] = useState("");
  const [selectedDich, setSelectedDich] = useState(null);
  localStorage.setItem("maNV", maNV);

  useEffect(() => {
    localStorage.setItem("arrTem", JSON.stringify(arrTem));
  }, [arrTem]);

  const searchVT = async (txt) => {
    const res = await searchVTKho(txt);
    const data = res?.message || res || [];

    setSuggestVT(data);
    setShowSuggestVT(true);
  };

  // 3. Lưu arrMa vào localStorage khi nó thay đổi
  useEffect(() => {
    localStorage.setItem("arrMa", JSON.stringify(arrMa));
  }, [arrMa]);

  const sortArrTem = (arr) => {
    return [...arr].sort((a, b) =>
      a.ten_vt.slice(0, 4).localeCompare(b.ten_vt.slice(0, 4))
    );
  };

  window.onbeforeunload = function () {
    if (arrTem.length > 0) {
      return "Data chưa được lưu\n Bạn có thực sự muốn thoát?";
    }
  };

  const toggleMenu = () => {
    setShowMenu(!showMenu);
  };

  const handleQrKeyDown = (e) => {
    if (e.key === "Enter") {
      const value = qrInput.trim();

      let maVatTu, tenVT, maShi;

      if (value.startsWith("V143") || value.includes(";")) {
        if (value.includes(";")) {
          [maVatTu, , tenVT] = value.split(";");
          tenVT = tenVT.trim();
          if (arrMa.includes(value)) {
            handleBuzzerAndLed();
            toast.error("Tem đã được bắn");
            setQrInput("");
            return;
          } else {
            setArrMa((pre) => [...pre, value]);
          }
        }

        const existingItemIndex = arrTem.findIndex(
          (item) => item.ma_vt === maVatTu
        );

        if (existingItemIndex !== -1) {
          // Nếu qrInput đã có trong mảng, tăng số lượng
          const updatedArr = [...arrTem];
          updatedArr[existingItemIndex].so_luong += 1;
          setArrTem(updatedArr);
        } else {
          // Nếu là phần tử mới, thêm vào mảng
          const newItem = {
            ma_vt: maVatTu,
            ten_vt: tenVT,
            so_luong: 1,
          };
          setArrTem((prevArr) => [...prevArr, newItem]);
        }
        setQrInput("");
      } else {
        toast.warning("Vui lòng bắn đúng tem !");
        handleBuzzerAndLed();
        return;
      }
    }
  };

  const handleBuzzerAndLed = () => {
    KJS.Notification.startBuzzer(16, 200, 100, 3); // Bật buzzer
    KJS.Notification.startLed(2, 300, 300, 3); // Nháy đèn
    KJS.Notification.startVibrator(200, 100, 2); // Rung
  };

  const checkMaNV = (maNV) => {
    const regex = /^HP\d{4}$/;
    return regex.test(maNV);
  };

  //API Const
  const apiConst = async ({ maVT, soLuong }) => {
    try {
      const apiUrl = `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getvattu.add_update`; // Đặt đúng endpoint API của bạn
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id_vitri: selectedDich?.value,
          id_hang: maVT,
          so_luong: soLuong,
          ma_nv: maNV,
          ghi_chu: ghiChu,
        }),
      });

      if (!response.ok) {
        throw new Error(`Khai báo thất bại cho mã: ${maVT}`);
      }

      return response.json();
    } catch (error) {
      toast.error("Có lỗi xảy ra. Vui lòng thử lại.");
    }
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);

    // Kiểm tra các điều kiện đầu vào
    if (arrTem.length === 0) {
      toast.warning("Chưa có vật tư nào trong danh sách!");
      setIsSaving(false);
      return;
    }

    if (!maNV.trim()) {
      toast.warning("Mã nhân viên không được để trống!");
      setIsSaving(false);
      return;
    }

    if (!checkMaNV(maNV)) {
      toast.error("Mã NV phải có dạng HPxxxx !");
      setIsSaving(false);
      return;
    }

    if (!selectedDich) {
      toast.warning("Vui lòng chọn vị trí trước khi tiếp tục!");
      setIsSaving(false);
      return;
    }

    // Sắp xếp danh sách vật tư
    const sortedArrTem = sortArrTem(arrTem);

    try {
      await Promise.all(
        sortedArrTem.map((item) =>
          apiConst({
            maVT: item.ma_vt,
            soLuong: item.so_luong,
          })
        )
      );

      toast.success("Thực hiện thành công cho tất cả vật tư!");
      setArrTem([]); // Xóa danh sách vật tư
      setArrMa([]);
      // setSelectedDich(null);
    } catch (error) {
      toast.error(error.message || "Thực hiện thất bại");
    } finally {
      setIsSaving(false); // Đặt lại trạng thái
    }
  };

  const deleteItem = (index) => {
    const itemToDelete = arrTem[index];
    const updatedArr = [...arrTem];
    updatedArr.splice(index, 1); // Xóa vật tư khỏi arrTem

    setArrTem(updatedArr);

    // Cập nhật arrTemSummary
    if (
      /^danpla/i.test(itemToDelete.ten_vt) ||
      /^d\d{3}/i.test(itemToDelete.ten_vt)
    ) {
      const key = /^danpla/i.test(itemToDelete.ten_vt)
        ? "Danpla"
        : itemToDelete.ten_vt.match(/^d\d{3}/i)[0].toUpperCase();

      setArrTemSummary((prevSummary) => {
        const updatedSummary = prevSummary.map((item) => ({ ...item }));
        const existingSummaryIndex = updatedSummary.findIndex(
          (item) => item.ten === key
        );

        if (existingSummaryIndex !== -1) {
          // Giảm số lượng trong arrTemSummary
          if (updatedSummary[existingSummaryIndex].sl > itemToDelete.so_luong) {
            updatedSummary[existingSummaryIndex].sl -= itemToDelete.so_luong;
          } else {
            // Nếu số lượng <= 0, xóa phần tử
            updatedSummary.splice(existingSummaryIndex, 1);
          }
        }
        return updatedSummary;
      });
    }

    // Cập nhật slPallet
    toast.success("Xóa thành công!");
  };

  const confirmDelete = (index) => {
    const confirmed = window.confirm("Bạn có chắc chắn muốn xóa vật tư này?");
    if (confirmed) {
      deleteItem(index);
    }
  };

  const calculateTotalQuantity = () => {
    return arrTem.reduce((total, item) => total + item.so_luong, 0);
  };

  const handleSoLuongChange = (index, value) => {
    const parsedValue = parseInt(value, 10);
    if (parsedValue < 0) {
      toast.warning("Số lượng phải là số nguyên lớn hơn 0!");
      return;
    }

    const updatedArr = [...arrTem];
    updatedArr[index].so_luong = parsedValue;
    setArrTem(updatedArr);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-100 text-sm sm:text-sm">
      <div className="bg-purple-600 flex items-center justify-between p-1 ">
        <button
          onClick={toggleMenu}
          className="rounded-lg p-1 bg-white lg:hidden transition-transform duration-300 ease-in-out transform hover:scale-105"
        >
          <FontAwesomeIcon icon={faBars} />
        </button>

        <div className="text-white font-bold">INPUT</div>
        <div></div>
      </div>

      <div
        className={`fixed inset-x-0 top-10 transform ${
          showMenu ? "translate-x-0" : "-translate-x-full"
        } transition-transform duration-300 mx-2 w-1/2 h-full ease-in-out z-40 bg-opacity-95 bg-gray-100 rounded-md p-2 shadow-lg text-black`}
      >
        <ul className="space-y-2">
          <li>
            <Link
              to="/dieu-chuyen"
              className="block px-4 py-2 hover:bg-gray-300 rounded-md"
            >
              Điều chuyển
            </Link>
          </li>

          <li>
            <Link
              to="/ban-tem-vt"
              className="block px-4 py-2 hover:bg-gray-300 rounded-md"
            >
              Vật tư hồi về
            </Link>
          </li>

          <li>
            <button
              onClick={toggleMenu}
              className="block w-full text-left px-4 py-2 hover:bg-gray-300 rounded-md"
            >
              Quay lại
            </button>
          </li>
        </ul>
      </div>

      <div className="grid grid-cols-1 px-2 md:grid-cols-2 md:gap-4 gap-1 mt-1">
        {/* Phần thông tin nguồn */}
        <div className="border border-black p-2 bg-white rounded-md shadow-md">
          <div className="grid grid-cols-2 gap-2">
            <div>
              Mã NV:
              <input
                value={maNV}
                onChange={(e) => setMaNV(e.target.value)}
                placeholder="Nhập mã nv thực hiện"
                className="border border-black p-2 rounded-md w-full"
              />
            </div>

            <div className="relative">
              Vị trí:
              <input
                value={vtInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setVTInput(val);

                  if (val.length >= 2) {
                    searchVT(val);
                  } else {
                    setShowSuggestVT(false);
                  }
                }}
                placeholder="Nhập vị trí..."
                className="border border-black p-2 rounded-md w-full"
              />
              {/* Dropdown gợi ý */}
              {showSuggestVT && suggestVT.length > 0 && (
                <div className="absolute z-50 bg-white border w-full max-h-40 overflow-auto rounded shadow">
                  {suggestVT.map((item, index) => (
                    <div
                      key={index}
                      onClick={() => {
                        setSelectedDich({
                          value: item.vi_tri,
                          label: item.vi_tri,
                        });
                        setVTInput(item.vi_tri);
                        setShowSuggestVT(false);
                      }}
                      className="p-2 hover:bg-gray-200 cursor-pointer"
                    >
                      {item.vi_tri}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="col-span-2">
              Ghi chú:
              <textarea
                rows={2}
                value={ghiChu}
                onChange={(e) => setGhiChu(e.target.value)}
                className="border border-black p-2 rounded-md w-full"
              />
            </div>

            <div className="col-span-2">
              <h2 className="font-semibold">Tổng số lượng:</h2>
              <div className="border border-gray-300 p-1 rounded-md bg-gray-100">
                <span className="font-bold text-blue-600 text-lg">
                  {calculateTotalQuantity()}
                </span>
              </div>
            </div>

            <div className="col-span-2">
              <h2 className="font-semibold ">Quét mã:</h2>
              <input
                type="text"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                onKeyDown={handleQrKeyDown}
                placeholder="Nhập hoặc quét mã QR/Barcode"
                className="border border-black p-2 rounded-md w-full "
              />
            </div>

            <div className="col-span-2 mt-4">
              <h2 className="text-lg font-semibold">Danh sách vật tư khác</h2>
              <div className="mt-2 space-y-2">
                {arrTem.map((item, index) => (
                  <div
                    key={index}
                    className="border border-gray-300 gap-1 rounded-md p-1 flex justify-between items-center"
                  >
                    {/* <div>
                      <span className="font-bold">Mã:</span> {item.ma_vt}
                    </div> */}
                    <div>
                      <span className="font-bold">Tên:</span> {item.ten_vt}
                    </div>
                    <div className="flex items-center">
                      <span className="font-bold ">SL:</span>
                      <input
                        type="number"
                        value={item.so_luong}
                        onChange={(e) =>
                          handleSoLuongChange(index, e.target.value)
                        }
                        className="border border-black p-1 rounded-md w-16"
                      />
                    </div>
                    <button
                      onClick={() => confirmDelete(index)}
                      className="bg-red-500 text-white px-2 py-1 rounded-md font-bold"
                    >
                      Xóa
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-2 text-center">
              <button
                disabled={isSaving}
                onClick={handleSave}
                className="bg-blue-500 text-white p-2 rounded-md font-bold"
              >
                {isSaving ? "Đang thực hiện..." : "Thực hiện"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InputKho;
