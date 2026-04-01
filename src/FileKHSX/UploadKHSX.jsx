import { faTimes } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

const UploadKHSX = ({ onClose, date, data, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [isRevise, setIsRevise] = useState(false);
  // const [currentData, setCurrentData] = useState([]);

  useEffect(() => {
    setIsRevise(data && data.length > 0);
  }, [data]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Vui lòng chọn một file Excel!");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const uploadResponse = await fetch(
      `https://apps.htmp.vn:445/api/upload?date=${date}`,
      {
        method: "POST",
        body: formData,
      }
    );

    const uploadResult = await uploadResponse.json();
    if (!uploadResponse.ok) {
      console.log("Upload lỗi:", uploadResult);
      return;
    }
    console.log("Upload thành công");

    const filePath = uploadResult.filePath;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const data = new Uint8Array(event.target.result);
      const workbook = XLSX.read(data, { type: "array" });

      const sheetName = "KH_TODAY 1";
      const sheet = workbook.Sheets[sheetName];
      const allData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

      if (allData.length < 8) {
        alert("File Excel không hợp lệ!");
        return;
      }

      const dataFromB8 = allData.slice(6).map((row) => row.slice(0, 30));
      const dataFromBC8 = allData.slice(6).map((row) => row.slice(54));

      const headers = [
        "may",
        "thu_tu",
        "cs_may",
        "ma_sp",
        "so_khuon",
        "chu_ky",
        "ma_nhua",
        "ty_le_tai_sinh_cho_phep",
        "sl_trong_ngay",
        "nhan_su_sx",
        "sl_thung",
        "loai_thung",
        "so_thung",
        "loai_khay",
        "so_khay",
        "tui",
        "ma_insert_cola_protect",
        "so_insert_cola_protect",
        "nhua_ngay",
        "khoi_luong_sp_shot",
        "khoi_luong_runner_shot",
        "dinh_muc_san_pham",
        "nhua_gio",
        "sl_sp_gio",
        "thoi_gian",
        "cap_do",
        "brom",
        "ma_mau",
        "ky_hieu_khuon_len_xuong",
        "gio_len_xuong_khuon",
        "so_luong_kh_ngay_hom_truoc",
        "ngay_thieu_hang",
        "tk_dap_ung_theo_do",
        "kt_dieu_kien",
        "ck_chuan",
        "tinh_trang_khuon",
        "tg_bd",
        "tg_kt",
        "tg_thay_khuon",
        "mau_nhua_khuon_co_hot",
        "giai_nhua",
        "khuon_co_chiller",
        "tong_tg_thay_khuon",
        "so_po",
        "ten_khach_hang",
        "loai_khach_hang",
        "sl_ngay",
        "cav",
        "gio_bat_dau",
        "sl_ca_1",
        "sl_ca_2",
        "so_thung_gio",
        "ma_he_thong",
        "ma_chuan_hoa",
        "nhan_su_ca_x",
        "nhan_su_ca_y",
        "khuon_family",
        "nhan_su_cac_ma_ca_x",
        "nhan_su_cac_ma_ca_y",
        "pic_khsx_chay_may",
        "khsx_ngay",
        "may_sx_ca_x",
        "may_sx_ca_y",
        "cac_may_sx_ca_x",
        "cac_may_sx_ca_y",
        "so_may_cu",
      ];

      const convertExcelDate = (excelSerial) => {
        if (typeof excelSerial === "number") {
          const parsedDate = XLSX.SSF.parse_date_code(excelSerial);
          if (parsedDate) {
            return `${parsedDate.y}-${String(parsedDate.m).padStart(
              2,
              "0"
            )}-${String(parsedDate.d).padStart(2, "0")}`;
          }
        }
        return excelSerial;
      };

      const dataRows = [];
      for (let index = 1; index < dataFromB8.length; index++) {
        const row = dataFromB8[index];
        if (!row[0]) break;

        const extraData = dataFromBC8[index] || [];
        const rowData = headers.reduce((acc, key, i) => {
          acc[key] = row[i] !== undefined ? row[i] : extraData[i - 30] || "";
          if (key === "ngay_thieu_hang" || key === "khsx_ngay") {
            acc[key] = convertExcelDate(acc[key]);
          }
          return acc;
        }, {});
        dataRows.push(rowData);
      }

      try {
        const checkResponse = await fetch(
          `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.filekhsx.version?date=${date}`,
          {
            method: "GET",
            headers: { Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948" },
          }
        );

        let version = 0;

        if (checkResponse.ok) {
          const result = await checkResponse.json();
          const existVer = result.message || [];

          if (existVer.length !== 0) {
            const maxVer = existVer.reduce((max, ver) => {
              const num = parseInt(ver.version);
              return !isNaN(num) && num > max ? num : max;
            }, -1);
            version = maxVer + 1;
          }
        }
        const [yyyy, mm, dd] = date.split("-");
        const ma = `${dd}${mm}${yyyy.slice(2)}_${version}`;

        const payload = {
          ma,
          ngay: date,
          version,
          link: filePath,
          ke_hoach_chay_may: dataRows,
        };
        console.log("Payload:", payload);

        const response = await fetch(
          "https://apps.htmp.vn:444/api/resource/File KHSX",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
            },
            body: JSON.stringify(payload),
          }
        );

        if (response.ok) {
          toast.success("Upload thành công!");

          try {
            const currentVersion = version;
            const [yyyy, mm, dd] = date.split("-");
            const baseName = `${dd}${mm}${yyyy.slice(2)}`;
            const name2 = `${baseName}_${currentVersion}`;
            const name1 =
              currentVersion > 0 ? `${baseName}_${currentVersion - 1}` : null;

            if (name1) {
              const compareResponse = await fetch(
                "https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.filekhsx.compare",
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: "token 422e900aa1fee43:d0cc88ed0f4c948",
                  },
                  body: JSON.stringify({ name1, name2 }),
                }
              );

              const compareResult = await compareResponse.json();

              if (compareResponse.ok) {
                console.log("Kết quả so sánh:", compareResult);
                toast.success("So sánh dữ liệu thành công!");
                // Nếu muốn: hiển thị bảng so sánh tại đây
              } else {
                console.warn("So sánh thất bại:", compareResult);
                toast.warn("Không thể so sánh dữ liệu!");
              }
            }

            onSuccess();
            onClose();
            // navigate("/view-khsx", { state: { reload: true } });
          } catch (error) {
            console.error("Lỗi khi so sánh dữ liệu:", error);
            toast.error("Lỗi khi gọi API so sánh!");
            onSuccess();
            onClose();
          }
        } else {
          const errorResult = await response.json();
          console.log("Tạo File KHSX thất bại:", errorResult);
          toast.error("Có lỗi xảy ra khi gửi dữ liệu!");
        }
      } catch (error) {
        console.error("Lỗi khi gửi API:", error);
        toast.error("Có lỗi xảy ra khi gửi dữ liệu!");
      }
    };

    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="fixed bottom-0 left-0 w-full bg-gray-300 p-4 shadow-lg flex justify-between items-center">
      <input
        type="file"
        accept=".xlsx"
        onChange={handleFileChange}
        className="text-black"
      />

      <button
        onClick={handleUpload}
        className="p-2 bg-green-500 text-white rounded shadow"
      >
        {isRevise ? "Revise" : "Upload"}
      </button>

      <button className="p-2" onClick={onClose}>
        <FontAwesomeIcon icon={faTimes} className="text-white h-6" />
      </button>
    </div>
  );
};

export default UploadKHSX;
