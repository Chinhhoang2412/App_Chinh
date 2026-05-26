import React, { useEffect, useRef, useState } from "react";
import KJS from "../../BanTemVT/handyAPI.js";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import Select from "react-select";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars } from "@fortawesome/free-solid-svg-icons";
import { searchMaHH, searchTenHH, searchVTKho } from "../../Utils/Search";

const TransferHandy = () => {
  const [isSaving, setIsSaving] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [qrInput, setQrInput] = useState("");
  const [arrMa, setArrMa] = useState([]);
  const [maNV, setMaNV] = useState(() => localStorage.getItem("maNV") || "");
  const [maVT, setMaVT] = useState("");
  const [tenVT, setTenVT] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const [soLuong, setSoLuong] = useState(0);
  const [nguonOptions, setNguonOptions] = useState([]);
  const [selectedNguon, setSelectedNguon] = useState(null);
  const [dich, setDich] = useState("");
  const [suggestVTKho, setSuggestVTKho] = useState([]);
  const [showSuggestVTKho, setShowSuggestVTKho] = useState(false);
  const dichRef = useRef(null);
  const [slht, setSlht] = useState("");
  const [dataVT, setDataVT] = useState([]);

  const [suggestMa, setSuggestMa] = useState([]);
  const [suggestTen, setSuggestTen] = useState([]);

  const [showSuggestMa, setShowSuggestMa] = useState(false);
  const [showSuggestTen, setShowSuggestTen] = useState(false);

  const resetForm = () => {
    setQrInput("");
    setArrMa([]);
    setMaVT("");
    setTenVT("");
    setGhiChu("");
    setSoLuong(0);
    setNguonOptions([]);
    setSelectedNguon(null);
    setDich("");
    setSuggestVTKho([]);
    setShowSuggestVTKho(false);
    setSlht("");
    setDataVT([]);

    setSuggestMa([]);
    setSuggestTen([]);
    setShowSuggestMa(false);
    setShowSuggestTen(false);
  };

  useEffect(() => {
    localStorage.setItem("maNV", maNV);
  }, [maNV]);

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

  const searchVT = async (txt) => {
    const result = await searchVTKho(txt);

    setSuggestVTKho(result);
    setShowSuggestVTKho(true);
  };

  useEffect(() => {
    if (maVT && selectedNguon) {
      const matchingNguon = nguonOptions.find(
        (nguon) => nguon.value === selectedNguon.value
      );
      if (matchingNguon) {
        setSlht(matchingNguon.so_luong || "0"); // Cập nhật SLHT
      } else {
        setSlht(""); // Không tìm thấy nguồn phù hợp
      }
    }
  }, [maVT, selectedNguon]);

  window.onbeforeunload = function () {
    if (arrMa.length > 0) {
      return "Data chưa được lưu\n Bạn có thực sự muốn thoát?";
    }
  };

  const toggleMenu = () => {
    setShowMenu(!showMenu);
  };

  const handleQrKeyDown = (e) => {
    if (e.key === "Enter") {
      const value = qrInput.trim();

      if (value.includes(";")) {
        const parts = value.split(";");
        const maVatTu = parts[0]; // Mã vật tư luôn ở vị trí đầu tiên
        const soLuongTem = parts.length === 2 ? parts[1] : null; // Số lượng chỉ có khi tem có đúng 1 dấu ;
        const parsedSoLuongTem = soLuongTem ? parseInt(soLuongTem, 10) : 0;

        if (arrMa.includes(value)) {
          handleBuzzerAndLed();
          toast.error("Tem đã được bắn");
          setQrInput("");
          return;
        }

        if (!maVT) {
          // Trường hợp lần đầu quét
          setMaVT(maVatTu);
          const matchingItem = dataVT.find((item) => item.ma === maVatTu);
          setTenVT(matchingItem ? matchingItem.ten : "");
          setArrMa((prev) => [...prev, value]);
          setSoLuong(parsedSoLuongTem || 1);
          setQrInput("");
          return;
        }

        if (maVatTu === maVT) {
          if (parts.length > 2) {
            setSoLuong((prev) => prev + 1);
            setArrMa((prev) => [...prev, value]);
          } else {
            setArrMa((prev) => [...prev, value]);
            setSoLuong((prev) => prev + parsedSoLuongTem);
          }
        } else {
          handleBuzzerAndLed();
          toast.error("Mã vật tư không khớp với mã đã quét!");
        }
        setQrInput("");
        return;
      } else {
        toast.warning("Vui lòng bắn đúng tem !");
        handleBuzzerAndLed();
      }
      setQrInput("");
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

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);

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

    if (parseInt(soLuong) > parseInt(slht)) {
      toast.error(`Số lượng điều chuyển lớn hơn SL hiện tại `);
      setIsSaving(false);
      return;
    }

    const isSanXuat = dich === "San xuat";
    const postData = {
      type: isSanXuat ? "out" : "transfer",
      ma_vt: maVT,
      so_luong_chuyen: Number(soLuong),
      khach_hang: "",
      ghi_chu: ghiChu || "",
      so_phieu: "",
      chuyen: "",
      ma_nv: maNV,
      from_vt: selectedNguon?.value,
      to_vt: dich,
    };
    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.khovt.stock_transfer`,
        {
          method: "POST",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(postData),
        }
      );
      const result = await response.json();
      console.log("Response from API:", result);
      if (response.ok) {
        toast.success("Thực hiện thành công!");
        resetForm();
      } else {
        toast.error("Có lỗi xảy ra!");
        console.error("Error details:", result);
      }
    } catch (error) {
      toast.error("Thực hiện thất bại");
    } finally {
      setIsSaving(false);
    }
  };

  const fetchPositions = async (maVatTu) => {
    if (!maVatTu) return;

    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/Ton kho theo vi tri?filters=[["ma_vt","=","${maVatTu}"]]&limit=500&fields=["vi_tri","so_luong_ton"]`,
        {
          method: "GET",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
        }
      );
      const result = await response.json();

      if (response.ok) {
        const nguonOptions = result.data.map((e) => ({
          value: e.vi_tri,
          label: e.vi_tri,
          so_luong: e.so_luong_ton,
        }));
        setNguonOptions(nguonOptions);
      } else {
        toast.error("Không thể tải danh sách vị trí!");
      }
    } catch (error) {
      toast.error("Có lỗi xảy ra !");
    }
  };

  useEffect(() => {
    fetchPositions(maVT);
  }, [maVT]);

  return (
    <div className="flex flex-col min-h-screen bg-gray-100 text-sm sm:text-sm">
      <div className="bg-purple-600 flex items-center justify-between p-1 ">
        <button
          onClick={toggleMenu}
          className="rounded-lg p-1 bg-white lg:hidden transition-transform duration-300 ease-in-out transform hover:scale-105"
        >
          <FontAwesomeIcon icon={faBars} />
        </button>
        <span className="text-white  font-bold">ĐIỀU CHUYỂN</span>
        <span></span>
      </div>

      <div
        className={`fixed inset-x-0 top-10 transform ${
          showMenu ? "translate-x-0" : "-translate-x-full"
        } transition-transform duration-300 mx-2 w-1/2 h-full ease-in-out z-40 bg-opacity-95 bg-gray-100 rounded-md p-2 shadow-lg text-black`}
      >
        <ul className="space-y-2">
          <li>
            <Link
              to="/ban-tem-vt-new"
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
        <div className="border border-black p-1 bg-white rounded-md shadow-md">
          <div className="grid grid-cols-2 gap-1">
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
              Nguồn:
              <Select
                options={nguonOptions}
                value={selectedNguon}
                onChange={(e) => setSelectedNguon(e)}
                placeholder="Chọn nguồn"
                className="border border-black rounded-md w-full"
                isClearable
                isDisabled={!maVT}
              />
            </div>
            <div className="relative">
              <label>Đích:</label>
              <input
                ref={dichRef}
                value={dich}
                onChange={(e) => {
                  const value = e.target.value;
                  setDich(value);

                  if (!value.trim()) {
                    setSuggestVTKho([]);
                    setShowSuggestVTKho(false);
                    return;
                  }

                  searchVT(value);
                }}
                className="border p-2 w-full"
                placeholder="Nhập vị trí đích"
                autoComplete="off"
              />

              {showSuggestVTKho && suggestVTKho.length > 0 && (
                <div className="absolute bg-white border w-full max-h-60 overflow-auto z-50">
                  {suggestVTKho.map((item, index) => (
                    <div
                      key={index}
                      className="p-2 hover:bg-gray-200 cursor-pointer"
                      onMouseDown={() => {
                        setDich(item.vi_tri);
                        setSuggestVTKho([]);
                        setShowSuggestVTKho(false);
                      }}
                    >
                      {item.vi_tri}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="col-span-2 flex gap-1">
              <div>
                SL điều chuyển:
                <input
                  type="number"
                  value={soLuong}
                  onChange={(e) => setSoLuong(e.target.value)}
                  className="border border-black rounded-md w-full p-2"
                />
              </div>
              <div>
                SL hiện tại:
                <input
                  value={slht}
                  className="border border-black p-2 rounded-md w-full"
                  disabled
                />
              </div>

              <div>
                Mã NV:
                <input
                  value={maNV}
                  onChange={(e) => setMaNV(e.target.value)}
                  placeholder="Nhập mã nv thực hiện"
                  className="border border-black p-2 rounded-md w-full"
                />
              </div>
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
            <div className="col-span-2 text-center">
              <button
                onClick={handleSave}
                className="bg-blue-500 text-white p-2 rounded-md font-bold"
              >
                Thực hiện
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransferHandy;
