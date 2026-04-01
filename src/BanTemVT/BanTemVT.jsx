import { faBars, faHistory } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import KJS from "./handyAPI.js";
import { searchMaHH, searchTenHH, searchKH1 } from "../Utils/Search";

const BanTemVT = () => {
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
  const [chuyen, setChuyen] = useState(
    () => localStorage.getItem("chuyen") || ""
  );
  const [maVT, setMaVT] = useState("");
  const [tenVT, setTenVT] = useState("");
  const [soPhieu, setSoPhieu] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const [khachHang, setKhachHang] = useState("");

  const [soLuong, setSoLuong] = useState(1);
  const [pallet, setPallet] = useState(1);
  const [slPallet, setSlPallet] = useState(0);
  const [transferErrors, setTransferErrors] = useState([]);
  const [showErrorDialog, setShowErrorDialog] = useState(false);

  const [arrTemSummary, setArrTemSummary] = useState(() => {
    const storedSummary = localStorage.getItem("arrTemSummary");
    return storedSummary ? JSON.parse(storedSummary) : [];
  });
  const [suggestMa, setSuggestMa] = useState([]);
  const [suggestTen, setSuggestTen] = useState([]);
  const [suggestKH, setSuggestKH] = useState([]);

  const [showSuggestMa, setShowSuggestMa] = useState(false);
  const [showSuggestTen, setShowSuggestTen] = useState(false);
  const [showSuggestKH, setShowSuggestKH] = useState(false);

  localStorage.setItem("maNV", maNV);
  localStorage.setItem("chuyen", chuyen);

  useEffect(() => {
    localStorage.setItem("arrTem", JSON.stringify(arrTem));
  }, [arrTem]);

  useEffect(() => {
    localStorage.setItem("arrMa", JSON.stringify(arrMa));
  }, [arrMa]);

  useEffect(() => {
    localStorage.setItem("arrTemSummary", JSON.stringify(arrTemSummary));
  }, [arrTemSummary]);
  const qrInputRef = useRef(null);

  const searchMa = async (txt) => {
    const result = await searchMaHH(txt);

    setSuggestMa(result);
    setShowSuggestMa(true);
  };

  const searchTen = async (txt) => {
    const result = await searchTenHH(txt);

    setSuggestTen(result);
    setShowSuggestTen(true);
  };

  const searchKH = async (txt) => {
    const result = await searchKH1(txt);

    setSuggestKH(result);
    setShowSuggestKH(true);
  };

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

      let maVatTu, tenVT;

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

        const tenvtLower = tenVT.toLowerCase();
        if (/^danpla/.test(tenvtLower) || /^d\d{3}/i.test(tenVT)) {
          const key = /^danpla/.test(tenvtLower)
            ? "Danpla"
            : tenVT.match(/^d\d{3}/i)[0].toUpperCase();

          setArrTemSummary((prevSummary) => {
            const updatedSummary = prevSummary.map((item) => ({ ...item }));
            const existingSummaryIndex = prevSummary.findIndex(
              (item) => item.ten === key
            );

            if (existingSummaryIndex !== -1) {
              updatedSummary[existingSummaryIndex].sl += 1;
            } else {
              updatedSummary.push({ ten: key, sl: 1 });
            }
            return updatedSummary;
          });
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
        setSlPallet((prevSlPallet) => prevSlPallet + 1);
        setQrInput("");
      } else {
        toast.warning("Vui lòng bắn đúng tem !");
        handleBuzzerAndLed();
        return;
      }
      // setQrInput("");
    }
  };

  const handleBuzzerAndLed = () => {
    KJS.Notification.startBuzzer(16, 200, 100, 3); // Bật buzzer
    KJS.Notification.startLed(2, 300, 300, 3); // Nháy đèn
    KJS.Notification.startVibrator(200, 100, 2); // Rung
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

  const checkMaNV = (maNV) => {
    const regex = /^HP\d{4}$/;
    return regex.test(maNV);
  };

  // API Transfer
  const apiTransfer = async ({ maNV, khachHang, maVT, soLuong, ghiChu }) => {
    const postData = {
      ma_nv: maNV,
      id_hang: maVT,
      so_luong: soLuong,
      ghi_chu: ghiChu || "",
      dich: "Kho KH về",
      nguon: khachHang,
    };

    const response = await fetch(
      `http://apps.htmp.vn:8000/api/method/ql_cong_viec_htmp.api.getvattu.transfer_hang_hoa`,
      {
        method: "POST",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(postData),
      }
    );

    if (!response.ok) {
      throw new Error(`Thực hiện điều chuyển thất bại cho mã vật tư ${maVT}`);
    }

    return response.json(); // Trả về kết quả nếu cần
  };

  // API Post
  const apiPost = async ({
    maNV,
    khachHang,
    item,
    soPhieu,
    ghiChu,
    chuyen,
  }) => {
    const postData = {
      ma_nv: maNV,
      khach_hang: khachHang,
      ma_vt: item.ma_vt,
      ten_vt: item.ten_vt,
      so_luong: item.so_luong,
      loi_dc: item.loi_dc,
      so_phieu: soPhieu,
      ghi_chu: ghiChu || "",
      ngay_gio: getCurrentDatetime(),
      chuyen: chuyen,
    };

    const response = await fetch(
      `http://apps.htmp.vn:8000/api/resource/QL Thung vo hoi ve`,
      {
        method: "POST",
        headers: {
          Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(postData),
      }
    );

    if (!response.ok) {
      throw new Error(`Thực hiện post thất bại cho mã vật tư ${item.ma_vt}`);
    }

    return response.json(); // Trả về kết quả nếu cần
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
    if (!soPhieu.trim()) {
      toast.warning("Số phiếu không được để trống!");
      setIsSaving(false);
      return;
    }
    if (!khachHang.trim()) {
      toast.warning("Khách hàng không được để trống!");
      setIsSaving(false);
      return;
    }
    if (!chuyen.trim()) {
      toast.warning("Chuyến không được để trống!");
      setIsSaving(false);
      return;
    }

    if (!checkMaNV(maNV)) {
      toast.error("Mã NV phải có dạng HPxxxx !");
      setIsSaving(false);
      return;
    }
    // Sắp xếp danh sách vật tư
    const sortedArrTem = sortArrTem(arrTem);
    let hasErrors = false;
    try {
      for (const item of sortedArrTem) {
        let loi_dc = 0;

        // Gọi API Transfer
        try {
          await apiTransfer({
            maNV,
            khachHang,
            maVT: item.ma_vt,
            soLuong: item.so_luong,
            ghiChu,
          });
        } catch (error) {
          loi_dc = 1;
        }

        // Gọi API Post
        try {
          await apiPost({
            maNV,
            khachHang,
            item: { ...item, loi_dc },
            soPhieu,
            ghiChu,
            chuyen,
          });
        } catch (error) {
          hasErrors = true;
          toast.error(
            `Ghi dữ liệu thất bại cho vật tư: ${item.ten_vt} (Mã: ${item.ma_vt})`
          );
        }
      }

      if (hasErrors) {
        toast.error("Ghi dữ liệu thất bại");
      } else {
        toast.success("Thực hiện thành công cho tất cả vật tư!");
      }
      setArrTem([]);
      setArrMa([]);
      setArrTemSummary([]);
      setPallet(1);
      setSlPallet(0);
      setKhachHang("");
    } catch (error) {
      toast.error(error.message || "Thực hiện thất bại");
    } finally {
      setIsSaving(false); // Đặt lại trạng thái
    }
  };

  const addItem = () => {
    if (!maVT || !tenVT || soLuong <= 0) {
      toast.warning("Vui lòng nhập mã, tên vật tư và số lượng hợp lệ!");
      return;
    }

    const existingItemIndex = arrTem.findIndex((item) => item.ma_vt === maVT);

    if (existingItemIndex !== -1) {
      // Nếu vật tư đã tồn tại, tăng số lượng
      const updatedArr = [...arrTem];
      updatedArr[existingItemIndex].so_luong += parseInt(soLuong, 10);
      setArrTem(updatedArr);
    } else {
      // Nếu vật tư chưa tồn tại, thêm mới
      const newItem = {
        ma_vt: maVT,
        ten_vt: tenVT,
        so_luong: parseInt(soLuong, 10),
      };
      setArrTem((prevArr) => [...prevArr, newItem]);
    }

    const tenvtLower = tenVT.toLowerCase();
    if (/^danpla/.test(tenvtLower) || /^d\d{3}/i.test(tenVT)) {
      const key = /^danpla/.test(tenvtLower)
        ? "Danpla"
        : tenVT.match(/^d\d{3}/i)[0].toUpperCase();

      setArrTemSummary((prevSummary) => {
        const updatedSummary = prevSummary.map((item) => ({ ...item }));
        const existingSummaryIndex = prevSummary.findIndex(
          (item) => item.ten === key
        );

        if (existingSummaryIndex !== -1) {
          // Tăng số lượng `sl` của item trong arrTemSummary
          updatedSummary[existingSummaryIndex].sl += parseInt(soLuong, 10);
        } else {
          // Thêm mới vào arrTemSummary nếu chưa tồn tại
          updatedSummary.push({ ten: key, sl: parseInt(soLuong, 10) });
        }
        return updatedSummary;
      });
    }

    setSlPallet((prevSlPallet) => prevSlPallet + parseInt(soLuong, 10));
    setMaVT("");
    setTenVT("");
    setSoLuong(1);
  };

  const incrementPallet = () => {
    setPallet((prevPallet) => prevPallet + 1);
    setSlPallet(0);

    if (qrInputRef.current) {
      qrInputRef.current.focus();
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
    setSlPallet((prevSlPallet) => prevSlPallet - itemToDelete.so_luong);
    toast.success("Xóa thành công!");
  };

  const confirmDelete = (index) => {
    const confirmed = window.confirm("Bạn có chắc chắn muốn xóa vật tư này?");
    if (confirmed) {
      deleteItem(index);
    }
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
        <div className="font-bold text-white">VẬT TƯ VỀ</div>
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
              to="/input-kho"
              className="block px-4 py-2 hover:bg-gray-300 rounded-md"
            >
              Input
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
            {/* <button onClick={handleBuzzerAndLed}>Rung</button> */}

            <div>
              Mã NV:
              <input
                value={maNV}
                onChange={(e) => setMaNV(e.target.value)}
                placeholder="Nhập mã nv thực hiện"
                className="border border-black p-2 rounded-md w-full"
              />
            </div>

            <div className="">
              Chuyến:
              <input
                type="text"
                value={chuyen}
                onChange={(e) => setChuyen(e.target.value)}
                className="border border-black p-2 rounded-md w-full"
                placeholder="Nhập số chuyến"
              />
            </div>
            <div>
              Số phiếu:
              <input
                type="text"
                value={soPhieu}
                onChange={(e) => setSoPhieu(e.target.value)}
                className="border border-black p-2 rounded-md w-full"
                placeholder="Nhập số phiếu"
              />
            </div>
            <div className="relative">
              <label>Khách hàng</label>
              <input
                value={khachHang}
                onChange={(e) => {
                  const value = e.target.value;
                  setKhachHang(value);
                  if (!value.trim()) {
                    setSuggestKH([]);
                    setShowSuggestKH(false);
                    return;
                  }
                  searchKH(value);
                }}
                className="border p-2 w-full"
              />

              {showSuggestKH && suggestKH.length > 0 && (
                <div className="absolute bg-white border w-full max-h-60 overflow-auto z-50">
                  {suggestKH.map((item, index) => (
                    <div
                      key={index}
                      className="p-2 hover:bg-gray-200 cursor-pointer"
                      onMouseDown={() => {
                        setKhachHang(item.ten_khach_hang);
                        setSuggestKH([]);
                        setShowSuggestKH(false);
                      }}
                    >
                      {item.ten_khach_hang}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <label>Mã vật tư</label>
              <input
                value={maVT}
                onChange={(e) => {
                  const value = e.target.value;
                  setMaVT(value);
                  if (!value.trim()) {
                    setTenVT("");
                    setSuggestMa([]);
                    setShowSuggestMa(false);
                    return;
                  }

                  searchMa(value);
                }}
                className="border p-2 w-full"
              />

              {showSuggestMa && suggestMa.length > 0 && (
                <div className="absolute bg-white border w-full max-h-60 overflow-auto z-50">
                  {suggestMa.map((item, index) => (
                    <div
                      key={index}
                      className="p-2 hover:bg-gray-200 cursor-pointer"
                      onMouseDown={() => {
                        setMaVT(item.ma);
                        setTenVT(item.ten);
                        setSuggestMa([]);
                        setShowSuggestMa(false);
                      }}
                    >
                      {item.ma}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="relative">
              <label>Tên vật tư</label>
              <input
                value={tenVT}
                onChange={(e) => {
                  const value = e.target.value;

                  setTenVT(value);

                  if (!value.trim()) {
                    setMaVT("");
                    setSuggestTen([]);
                    setShowSuggestTen(false);
                    return;
                  }

                  searchTen(value);
                }}
                className="border p-2 w-full"
              />

              {showSuggestTen && suggestTen.length > 0 && (
                <div className="absolute bg-white border w-full max-h-60 overflow-auto z-50">
                  {suggestTen.map((item, index) => (
                    <div
                      key={index}
                      className="p-2 hover:bg-gray-200 cursor-pointer"
                      onMouseDown={() => {
                        setMaVT(item.ma);
                        setTenVT(item.ten);
                        setSuggestTen([]);
                        setShowSuggestTen(false);
                      }}
                    >
                      {item.ten}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              Số lượng:
              <input
                type="number"
                value={soLuong}
                onChange={(e) => setSoLuong(e.target.value)}
                className="border border-black rounded-md w-full p-2"
              />
            </div>
            <div className="flex justify-center">
              <button
                onClick={addItem}
                className="border mt-4 py-2 px-4 rounded-md font-bold text-white bg-blue-500"
              >
                Thêm
              </button>
            </div>
            <div className="flex  items-center gap-4 col-span-2">
              <div className="font-bold">
                Tổng: {arrTem.reduce((total, item) => total + item.so_luong, 0)}
              </div>
              <div className="font-bold">Pallet: {pallet}</div>
              <div className="font-bold">SL/pallet: {slPallet}</div>
              <button
                onClick={incrementPallet}
                className="border p-2 rounded-md font-bold text-white bg-blue-500"
              >
                Ngắt Pallet
              </button>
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
              <h2 className="font-semibold ">Quét mã:</h2>
              <input
                type="text"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                onKeyDown={handleQrKeyDown}
                ref={qrInputRef}
                placeholder="Nhập hoặc quét mã QR/Barcode"
                className="border border-black p-2 rounded-md w-full "
              />
            </div>

            <div className="col-span-2">
              <h2 className="text-lg font-semibold">
                Danh sách vật tư đặc biệt
              </h2>
              <div className="mt-2 space-y-2">
                {arrTemSummary.length > 0
                  ? arrTemSummary.map((item, index) => (
                      <div
                        key={index}
                        className="border border-gray-300 rounded-md p-2 flex justify-between"
                      >
                        <div>
                          <span className="font-bold">Tên:</span> {item.ten}
                        </div>
                        <div>
                          <span className="font-bold">SL:</span> {item.sl}
                        </div>
                      </div>
                    ))
                  : ""}
              </div>
            </div>

            <div className="col-span-2 mt-4">
              <h2 className="text-lg font-semibold">Danh sách vật tư khác</h2>
              <div className="mt-2 space-y-2">
                {arrTem
                  // .filter(
                  //   (item) =>
                  //     !/^danpla/i.test(item.ten_vt) &&
                  //     !/^d\d{3}/i.test(item.ten_vt)
                  // )
                  .map((item, index) => (
                    <div
                      key={index}
                      className="border border-gray-300 rounded-md p-2 flex justify-between"
                    >
                      <div>
                        <span className="font-bold">Mã:</span> {item.ma_vt}
                      </div>
                      <div>
                        <span className="font-bold">Tên:</span> {item.ten_vt}
                      </div>
                      <div>
                        <span className="font-bold">SL:</span> {item.so_luong}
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
      {showErrorDialog && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg p-4 max-w-md w-full">
            <h2 className=" font-bold">Lỗi Điều Chuyển</h2>
            <p>Khách hàng: {khachHang}</p>
            <ul className="mt-2 ">
              {transferErrors.map((error, index) => (
                <li key={index} className="border-b py-1">
                  <span className="font-bold">Mã vật tư:</span> {error.ma_vt},{" "}
                  <span className="font-bold">Số lượng:</span> {error.so_luong}
                </li>
              ))}
            </ul>
            <div className="mt-4 text-right">
              <button
                className="bg-blue-500 text-white px-4 py-2 rounded-md"
                onClick={() => setShowErrorDialog(false)}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BanTemVT;
