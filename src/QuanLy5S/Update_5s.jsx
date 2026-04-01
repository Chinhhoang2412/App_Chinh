import { faFloppyDisk } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, {
  useEffect,
  useMemo,
  useState,
  useRef,
  useLayoutEffect,
} from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { CHECKLIST_ITEMS, BO_PHAN_LIST } from "./Data";

// --- HÀM TÌM NHÂN VIÊN ---
const findEmployee = (valueString, list) => {
  if (!valueString || !list) return null;
  const code = valueString.split(" - ")[0].trim();
  return list.find((e) => e.manv === code);
};

// --- COMPONENT HIỂN THỊ THÔNG TIN CHI TIẾT ---
const EmployeeDetails = ({ title, employee }) => {
  if (!employee) return null;
  return (
    <div className="bg-gray-100 border border-gray-300 p-2 rounded-md text-sm shadow-sm mt-2">
      <div className="font-bold text-blue-700 border-b border-gray-300 mb-1 pb-1">
        Thông tin {title}:
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div>
          <span className="font-semibold">Chức danh:</span> <br />{" "}
          {employee.chucdanh}
        </div>
        <div>
          <span className="font-semibold">Bộ phận:</span> <br />{" "}
          {employee.bophan}
        </div>
        <div>
          <span className="font-semibold">Phòng ban:</span> <br />{" "}
          {employee.phongban}
        </div>
      </div>
    </div>
  );
};

// --- COMPONENT AUTOCOMPLETE (FORM CHÍNH) ---
const EmployeeInput = ({
  label,
  value,
  onChange,
  employeeList,
  placeholder,
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredList, setFilteredList] = useState([]);
  const wrapperRef = useRef(null);

  const handleInputChange = (e) => {
    const userInput = e.target.value;
    onChange(userInput);

    if (userInput.length > 0) {
      const filtered = employeeList.filter(
        (emp) =>
          emp.manv.toLowerCase().includes(userInput.toLowerCase()) ||
          emp.hovaten.toLowerCase().includes(userInput.toLowerCase())
      );
      setFilteredList(filtered.slice(0, 10));
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSelect = (emp) => {
    const selectedString = `${emp.manv} - ${emp.hovaten}`;
    onChange(selectedString);
    setShowSuggestions(false);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  return (
    <div
      className="bg-blue-200 border border-blue-400 p-1 rounded-md relative text-sm"
      ref={wrapperRef}
    >
      <span className="font-semibold text-xs">{label}: </span>
      <input
        type="text"
        className="w-full mt-1 p-1 rounded font-bold text-gray-700 focus:outline-none text-sm"
        value={value}
        onChange={handleInputChange}
        onFocus={() => value && handleInputChange({ target: { value } })}
        placeholder={placeholder}
      />
      {showSuggestions && filteredList.length > 0 && (
        <ul className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {filteredList.map((emp) => (
            <li
              key={emp.manv}
              className="p-2 hover:bg-blue-100 cursor-pointer text-xs border-b"
              onClick={() => handleSelect(emp)}
            >
              <span className="font-bold text-blue-600">{emp.manv}</span> -{" "}
              {emp.hovaten}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

// --- COMPONENT AUTOCOMPLETE CHO TABLE ---
const TableEmployeeInput = ({ name, value, onChange, employeeList }) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredList, setFilteredList] = useState([]);
  const wrapperRef = useRef(null);

  const handleInputChange = (e) => {
    const userInput = e.target.value;
    onChange(name, userInput);

    if (userInput && userInput.length > 0) {
      const filtered = employeeList.filter(
        (emp) =>
          emp.manv.toLowerCase().includes(userInput.toLowerCase()) ||
          emp.hovaten.toLowerCase().includes(userInput.toLowerCase())
      );
      setFilteredList(filtered.slice(0, 5));
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSelect = (emp) => {
    const selectedString = `${emp.manv} - ${emp.hovaten}`;
    onChange(name, selectedString);
    setShowSuggestions(false);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  return (
    <td className="border border-black p-0 align-top relative" ref={wrapperRef}>
      <input
        type="text"
        className="w-full h-full p-1 text-center bg-transparent focus:outline-none text-sm"
        value={value || ""}
        onChange={handleInputChange}
        onFocus={() => value && handleInputChange({ target: { value } })}
        placeholder="..."
        autoComplete="off"
      />
      {showSuggestions && filteredList.length > 0 && (
        <ul className="absolute z-50 right-0 top-full w-48 bg-white border border-gray-300 shadow-lg max-h-40 overflow-y-auto text-left">
          {filteredList.map((emp) => (
            <li
              key={emp.manv}
              className="p-2 hover:bg-blue-100 cursor-pointer text-xs border-b border-gray-100"
              onClick={() => handleSelect(emp)}
            >
              <span className="font-bold text-blue-600">{emp.manv}</span> -{" "}
              {emp.hovaten}
            </li>
          ))}
        </ul>
      )}
    </td>
  );
};

// --- COMPONENT Ô NHẬP LIỆU ---
const InputCell = ({
  name,
  value,
  onChange,
  onBlur,
  disabled = false,
  bg = "",
  width = "w-full sm:w-3/4 md:w-1/2",
  type = "text",
}) => {
  const isTextArea = name.startsWith("loi_ph") || name.startsWith("da_xl");
  const textareaRef = useRef(null);

  const adjustHeight = () => {
    const element = textareaRef.current;
    if (element) {
      element.style.height = "auto";
      element.style.height = `${element.scrollHeight}px`;
    }
  };

  useLayoutEffect(() => {
    if (isTextArea) {
      adjustHeight();
    }
  }, [value, isTextArea]);

  return (
    <td className={`border p-1 border-black text-center align-top ${bg}`}>
      {isTextArea ? (
        <textarea
          ref={textareaRef}
          className="text-left w-full bg-transparent resize-none overflow-hidden focus:outline-none p-1"
          placeholder={disabled ? "" : "..."}
          name={name}
          value={value || ""}
          disabled={disabled}
          onChange={onChange}
          onBlur={onBlur}
          rows={1}
          style={{ minHeight: "28px" }}
        />
      ) : (
        <input
          className={`text-center ${width} bg-transparent focus:outline-none text-sm`}
          autoComplete="off"
          placeholder={disabled ? "" : "..."}
          type={type}
          name={name}
          value={value || ""}
          disabled={disabled}
          onChange={onChange}
          onBlur={onBlur}
        />
      )}
    </td>
  );
};

const getRowColor = (ht, hd) => {
  if (!hd) return "";

  const today = new Date().toLocaleDateString("en-CA");

  if (ht) {
    return ht > hd ? "bg-red-300" : "bg-green-300";
  }

  if (today > hd) {
    return "bg-red-300"; // Quá hạn (Realtime > Hạn định) -> Đỏ
  }

  return "";
};

const Update_5s = () => {
  const { name } = useParams();
  const navigate = useNavigate();

  const [ngay, setNgay] = useState("");
  const [inputs, setInputs] = useState({});
  const [ghichu, setGhichu] = useState("");

  const [boPhan, setBoPhan] = useState("");
  const [zone, setZone] = useState("");

  const [employeeList, setEmployeeList] = useState([]);
  const [picChinh, setPicChinh] = useState("");
  const [picDcChon, setPicDcChon] = useState("");
  const [target, setTarget] = useState("");

  const currentUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("employee"));
    } catch {
      return null;
    }
  }, []);

  const currentMaNV = currentUser?.ma_nv || "";

  // tách mã từ "HP0411 - Nguyễn Thế Hải"
  const picDcChonMaNV = useMemo(() => {
    if (!picDcChon) return "";
    return picDcChon.split(" - ")[0].trim();
  }, [picDcChon]);

  const isOwner = currentMaNV === picDcChonMaNV;

  // Load danh sách nhân viên
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await fetch("https://ungdung.htmp.vn/api/dsnvall/");
        const data = await response.json();
        setEmployeeList(data);
      } catch (error) {
        console.error("Error fetching employees:", error);
        toast.error("Không thể tải danh sách nhân viên!");
      }
    };
    fetchEmployees();
  }, []);

  // Load dữ liệu cần sửa
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(
          `https://apps.htmp.vn:444/api/resource/QL Diem 5s/${name}`,
          {
            method: "GET",
            headers: {
              Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
              "Content-Type": "application/json",
            },
          }
        );
        const result = await response.json();
        const data = result.data;

        if (data) {
          setNgay(data.ngay_thang);
          setBoPhan(data.bo_phan);
          setZone(data.zone);
          setPicChinh(data.pic_chinh_ho_ten);
          setPicDcChon(data.pic_dc_chon);
          setTarget(data.target);
          setGhichu(data.ghi_chu);
          setInputs(data);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Không thể tải dữ liệu 5S!");
      }
    };
    if (name) {
      fetchData();
    }
  }, [name]);

  const picChinhInfo = useMemo(
    () => findEmployee(picChinh, employeeList),
    [picChinh, employeeList]
  );
  const picDcChonInfo = useMemo(
    () => findEmployee(picDcChon, employeeList),
    [picDcChon, employeeList]
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setInputs((prev) => ({ ...prev, [name]: value }));
  };

  const handleTablePicChange = (name, value) => {
    setInputs((prev) => ({ ...prev, [name]: value }));
  };

  const handleInputBlur = (e) => {
    const { name, value } = e.target;
    if (value === "") return;

    if (
      name.startsWith("loi_ph") ||
      name.startsWith("da_xl") ||
      name.startsWith("hd_") ||
      name.startsWith("pic_") ||
      name.startsWith("ht_")
    )
      return;

    const numValue = Number(value);
    if (isNaN(numValue)) {
      toast.warning("Vui lòng nhập số hợp lệ!");
      setInputs((prev) => ({ ...prev, [name]: "" }));
      return;
    }

    if (
      name.startsWith("phan_loai") ||
      name.startsWith("sap_xep") ||
      name.startsWith("lau_chui") ||
      name.startsWith("tu_giac")
    ) {
      if (numValue < 1 || numValue > 5 || !Number.isInteger(numValue)) {
        toast.warning("Giá trị trong khoảng từ 1 đến 5");
        setInputs((prev) => ({ ...prev, [name]: "" }));
        return;
      }
    }

    if (name.startsWith("xu_ly")) {
      const suffix = name.replace("xu_ly_", "");
      const phatHienVal = Number(inputs[`phat_hien_${suffix}`] || 0);
      if (numValue > phatHienVal) {
        toast.warning("Số lượng xử lý không được lớn hơn số phát hiện!");
        setInputs((prev) => ({ ...prev, [name]: "" }));
        return;
      }
    }
    setInputs((prev) => ({ ...prev, [name]: numValue }));
  };

  const totals = useMemo(() => {
    let totalScore = 0;
    let countScore = 0;
    let totalPH = 0;
    let totalXL = 0;

    Object.keys(inputs).forEach((key) => {
      if (
        !key.startsWith("loi_ph") &&
        !key.startsWith("da_xl") &&
        !key.startsWith("hd_") &&
        !key.startsWith("pic_") &&
        !key.startsWith("ht_")
      ) {
        const val = Number(inputs[key] || 0);
        if (val > 0) {
          if (
            key.startsWith("phan_loai") ||
            key.startsWith("sap_xep") ||
            key.startsWith("lau_chui") ||
            key.startsWith("tu_giac")
          ) {
            totalScore += val;
            countScore++;
          }
          if (key.startsWith("phat_hien")) totalPH += val;
          if (key.startsWith("xu_ly")) totalXL += val;
        }
      }
    });

    return {
      diem: countScore > 0 ? totalScore / countScore : 0,
      ph: totalPH,
      xl: totalXL,
    };
  }, [inputs]);

  const handleUpdate = async () => {
    if (!boPhan || !zone) {
      toast.error("Vui lòng nhập đầy đủ Bộ phận và Zone!");
      return;
    }
    if (!picDcChon) {
      toast.error("Vui lòng chọn PIC thực hiện!");
      return;
    }

    if (!isOwner) {
      toast.error("Bạn không có quyền chỉnh sửa phiếu này!");
      return;
    }

    const filteredData = {};
    Object.keys(inputs).forEach((key) => {
      let value = inputs[key];

      if (
        key.startsWith("pic_") &&
        typeof value === "string" &&
        value.includes(" - ")
      ) {
        value = value.split(" - ")[0].trim();
      }

      if (
        value !== "" &&
        value !== null &&
        value !== undefined &&
        value !== 0
      ) {
        filteredData[key] = value;
      }
    });

    const payload = {
      ngay_thang: ngay,
      bo_phan: boPhan,
      zone: zone,
      pic_chinh_ho_ten: picChinh,
      target: target,
      ghi_chu: ghichu,
      danh_sach_pic: [],
      ...filteredData,
      tong_diem: totals.diem,
      tong_ph: totals.ph,
      tong_xl: totals.xl,
      pic_dc_chon: picDcChon,
    };

    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/QL Diem 5s/${name}`,
        {
          method: "PUT",
          headers: {
            Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );
      await response.json();
      toast.success("Cập nhật dữ liệu thành công!");
      navigate("/ql-5s");
    } catch (error) {
      console.error("Error updating Diem5s:", error);
      toast.error("Cập nhật thất bại!");
    }
  };

  return (
    <div className="flex flex-col">
      <div className="bg-purple-600 flex items-center justify-between p-2">
        <button className="text-white">
          <Link to="/ql-5s">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </Link>
        </button>
        <span className="text-white text-4xl font-bold">CẬP NHẬT 5S</span>
        <button
          onClick={handleUpdate}
          className={`font-bold text-white text-1xl py-1 px-2 rounded-md
          ${isOwner ? "bg-blue-500" : "bg-gray-400 cursor-not-allowed"}`}
          disabled={!isOwner}
        >
          <FontAwesomeIcon icon={faFloppyDisk} /> Lưu lại
        </button>
      </div>

      <div className="grid grid-cols-5 mx-2 gap-2 mt-2 text-sm">
        <div className="bg-blue-200 border border-blue-400 p-1 rounded-md">
          <span className="font-semibold text-xs">Bộ phận: </span>
          <select
            className="rounded-md font-bold w-full mt-1 p-1 text-sm bg-white"
            value={boPhan}
            onChange={(e) => setBoPhan(e.target.value)}
          >
            <option value="">-Chọn-</option>
            {BO_PHAN_LIST.map((bp, index) => (
              <option key={index} value={bp}>
                {bp}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-blue-200 border border-blue-400 p-1 rounded-md">
          <span className="font-semibold text-xs">Zone: </span>
          <input
            type="text"
            className="w-full mt-1 p-1 rounded font-bold text-sm focus:outline-none"
            placeholder="..."
            value={zone}
            onChange={(e) => setZone(e.target.value)}
          />
        </div>

        <EmployeeInput
          label="PIC Chính"
          value={picChinh}
          onChange={setPicChinh}
          employeeList={employeeList}
          placeholder="Nhập mã/tên..."
        />

        <div className="bg-blue-200 border border-blue-400 p-1 rounded-md">
          <span className="font-semibold text-xs">Target: </span>
          <input
            type="text"
            className="w-full mt-1 p-1 rounded font-bold text-sm focus:outline-none"
            placeholder="..."
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          />
        </div>

        <EmployeeInput
          label="Người thực hiện"
          value={picDcChon}
          onChange={setPicDcChon}
          employeeList={employeeList}
          placeholder="Chọn PIC..."
        />
      </div>

      {(picChinhInfo || picDcChonInfo) && (
        <div className="grid grid-cols-2 mx-2 gap-4 mt-2">
          <div>
            {picChinhInfo && (
              <EmployeeDetails title="PIC Chính" employee={picChinhInfo} />
            )}
          </div>
          <div className="text-right">
            {picDcChonInfo && (
              <EmployeeDetails
                title="Người thực hiện"
                employee={picDcChonInfo}
              />
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-center my-2 overflow-x-auto mt-4 pb-32">
        <table className="border-collapse border border-black min-w-full">
          <thead>
            <tr>
              <th
                rowSpan={2}
                className="border  border-black bg-green-500 p-2 text-center w-12 "
              >
                Hạng mục
              </th>
              <th
                rowSpan={2}
                className="border border-black bg-green-500 p-2 text-center w-64"
              >
                Vị trí kiểm tra
              </th>
              <th
                colSpan={3}
                className="border border-black bg-green-500 p-2 text-center"
              >
                Chấm điểm 5S
              </th>
              <th
                colSpan={7}
                className="border border-black bg-green-500 p-2 text-center"
              >
                Các vấn đề
              </th>
            </tr>
            <tr>
              <th className="border border-black p-2 text-center w-16">
                Phân loại
              </th>
              <th className="border border-black p-2 text-center w-16">
                Sắp xếp
              </th>
              <th className="border border-black p-2 text-center w-16">
                Lau chùi
              </th>
              <th className="border border-black p-2 text-center min-w-[150px]">
                Vấn đề
              </th>
              <th className="border border-black p-2 text-center w-24">
                Số vấn đề{" "}
              </th>
              <th className="border border-black p-2 text-center w-24">
                Vấn đề đã xử lý{" "}
              </th>
              <th className="border border-black p-2 text-center min-w-[150px]">
                Giải pháp
              </th>
              <th className="border border-black p-2 text-center w-32">
                Ngày hạn định
              </th>
              <th className="border border-black p-2 text-center w-48">
                PIC phụ trách
              </th>
              <th className="border border-black p-2 text-center w-32">
                Ngày hoàn thành
              </th>
            </tr>
          </thead>
          <tbody>
            {CHECKLIST_ITEMS.map((item) => {
              // Gọi hàm kiểm tra màu sắc
              const rowClass = getRowColor(
                inputs[`ht_${item.id}`],
                inputs[`hd_${item.id}`]
              );

              return (
                <tr key={item.id} className={rowClass}>
                  <td className="border p-1 border-black text-center bg-rose-300">
                    ({item.id.toUpperCase()})
                  </td>
                  <td className="border p-1 border-black text-left bg-orange-100">
                    {item.label}
                  </td>
                  <InputCell
                    name={`phan_loai_${item.id}`}
                    value={inputs[`phan_loai_${item.id}`]}
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                  />
                  <InputCell
                    name={`sap_xep_${item.id}`}
                    value={inputs[`sap_xep_${item.id}`]}
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                  />
                  <InputCell
                    name={`lau_chui_${item.id}`}
                    value={inputs[`lau_chui_${item.id}`]}
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                  />
                  <InputCell
                    name={`loi_ph_${item.id}`}
                    value={inputs[`loi_ph_${item.id}`]}
                    width="w-full"
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                  />
                  <InputCell
                    name={`phat_hien_${item.id}`}
                    value={inputs[`phat_hien_${item.id}`]}
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                  />
                  <InputCell
                    name={`xu_ly_${item.id}`}
                    value={inputs[`xu_ly_${item.id}`]}
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                  />
                  <InputCell
                    name={`da_xl_${item.id}`}
                    value={inputs[`da_xl_${item.id}`]}
                    width="w-full"
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                  />

                  <InputCell
                    name={`hd_${item.id}`}
                    value={inputs[`hd_${item.id}`]}
                    type="date"
                    width="w-full"
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                  />
                  <TableEmployeeInput
                    name={`pic_${item.id}`}
                    value={inputs[`pic_${item.id}`]}
                    onChange={handleTablePicChange}
                    employeeList={employeeList}
                  />
                  <InputCell
                    name={`ht_${item.id}`}
                    value={inputs[`ht_${item.id}`]}
                    type="date"
                    width="w-full"
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                  />
                </tr>
              );
            })}

            {/* E1 */}
            <tr className={getRowColor(inputs.ht_e1, inputs.hd_e1)}>
              <td className="border p-1 border-black text-center bg-rose-300">
                (E1)
              </td>
              <td className="border p-1 border-black text-left bg-orange-100">
                Tự giác của tổ viên
              </td>
              <td colSpan={3} className="border p-1 border-black text-center">
                <input
                  className="text-center w-full"
                  autoComplete="off"
                  placeholder="..."
                  type="text"
                  name="tu_giac_e1"
                  value={inputs.tu_giac_e1 || ""}
                  onChange={handleInputChange}
                  onBlur={handleInputBlur}
                />
              </td>
              <InputCell
                name="loi_ph_e1"
                value={inputs.loi_ph_e1}
                width="w-full"
                onChange={handleInputChange}
                onBlur={handleInputBlur}
              />
              <InputCell
                name="phat_hien_e1"
                value={inputs.phat_hien_e1}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
              />
              <InputCell
                name="xu_ly_e1"
                value={inputs.xu_ly_e1}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
              />
              <InputCell
                name="da_xl_e1"
                value={inputs.da_xl_e1}
                width="w-full"
                onChange={handleInputChange}
                onBlur={handleInputBlur}
              />

              <InputCell
                name="hd_e1"
                value={inputs.hd_e1}
                type="date"
                width="w-full"
                onChange={handleInputChange}
                onBlur={handleInputBlur}
              />
              <TableEmployeeInput
                name="pic_e1"
                value={inputs.pic_e1}
                onChange={handleTablePicChange}
                employeeList={employeeList}
              />
              <InputCell
                name="ht_e1"
                value={inputs.ht_e1}
                type="date"
                width="w-full"
                onChange={handleInputChange}
                onBlur={handleInputBlur}
              />
            </tr>

            {/* E2 */}
            <tr className={getRowColor(inputs.ht_e2, inputs.hd_e2)}>
              <td className="border p-1 border-black text-center bg-rose-300">
                (E2)
              </td>
              <td className="border p-1 border-black text-left bg-orange-100">
                Tự giác của người giám sát
              </td>
              <td colSpan={3} className="border p-1 border-black text-center">
                <input
                  className="text-center w-full"
                  autoComplete="off"
                  placeholder="..."
                  type="text"
                  name="tu_giac_e2"
                  value={inputs.tu_giac_e2 || ""}
                  onChange={handleInputChange}
                  onBlur={handleInputBlur}
                />
              </td>
              <InputCell
                name="loi_ph_e2"
                value={inputs.loi_ph_e2}
                width="w-full"
                onChange={handleInputChange}
                onBlur={handleInputBlur}
              />
              <InputCell
                name="phat_hien_e2"
                value={inputs.phat_hien_e2}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
              />
              <InputCell
                name="xu_ly_e2"
                value={inputs.xu_ly_e2}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
              />
              <InputCell
                name="da_xl_e2"
                value={inputs.da_xl_e2}
                width="w-full"
                onChange={handleInputChange}
                onBlur={handleInputBlur}
              />

              <InputCell
                name="hd_e2"
                value={inputs.hd_e2}
                type="date"
                width="w-full"
                onChange={handleInputChange}
                onBlur={handleInputBlur}
              />
              <TableEmployeeInput
                name="pic_e2"
                value={inputs.pic_e2}
                onChange={handleTablePicChange}
                employeeList={employeeList}
              />
              <InputCell
                name="ht_e2"
                value={inputs.ht_e2}
                type="date"
                width="w-full"
                onChange={handleInputChange}
                onBlur={handleInputBlur}
              />
            </tr>

            {/* Tổng điểm */}
            <tr>
              <td
                className="border p-1 border-black text-center font-bold"
                colSpan={2}
              >
                Tổng điểm :{" "}
              </td>
              <td
                colSpan={3}
                className="border p-1 border-black text-center font-bold text-red-600"
              >
                {parseFloat(totals.diem).toFixed(2)}
              </td>
              <td className="border bg-gray-200"></td>
              <td className="border p-1 border-black text-center font-bold">
                {totals.ph}
              </td>
              <td className="border p-1 border-black text-center font-bold">
                {totals.xl}
              </td>
              <td className="border bg-gray-200"></td>
              <td className="border bg-gray-200"></td>
              <td className="border bg-gray-200"></td>
              <td className="border bg-gray-200"></td>
            </tr>

            {/* Ghi chú */}
            <tr>
              <td colSpan={12}>
                <label className="m-2 font-bold">Ghi chú:</label>
                <textarea
                  className="w-full p-2 border border-gray-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  value={ghichu}
                  onChange={(e) => setGhichu(e.target.value)}
                  rows="3"
                  placeholder="Nhập ghi chú..."
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Update_5s;
