import React, { useState } from "react";
import ChartSection from "./ChartSection";

const ChartParent = () => {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [yearThang, setYearThang] = useState(new Date().getFullYear());
  const [yearNam, setYearNam] = useState(new Date().getFullYear());
  const getISOWeek = (date = new Date()) => {
    const tmpDate = new Date(
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
    );
    const dayNum = tmpDate.getUTCDay() || 7;
    tmpDate.setUTCDate(tmpDate.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(tmpDate.getUTCFullYear(), 0, 1));
    return Math.ceil(((tmpDate - yearStart) / 86400000 + 1) / 7);
  };

  const [week, setWeek] = useState(getISOWeek());

  const labelMap = {
    pb_theo_tuan: "Phòng ban theo tuần(Kaizen)",
    pb1_theo_tuan: "Phòng ban theo tuần",
    giam_ns_theo_tuan: "Giảm nhân sự theo tuần",
    giam_cp_theo_tuan: "Giảm chi phí theo tuần (vnđ)",
    giam_time_theo_tuan: "Giảm thời gian theo tuần (h)",
    giam_dt_theo_tuan: "Giảm diện tích theo tuần (m2)",

    rank_theo_thang: "Xếp hạng theo tháng",
    hq_theo_thang: "Hiệu quả theo tháng",
    sl_kz_bp_thang: "Kaizen bộ phận theo tháng",
    sl_kz_nv_thang: "Kaizen nhân viên theo tháng",
    cd_theo_thang: "Chức danh theo tháng",
    pb_theo_thang: "Phòng ban theo tháng(Kaizen)",
    pb1_theo_thang: "Phòng ban theo tháng",
    bp_theo_thang: "Bộ phận theo tháng",
    check_theo_thang: "Kiểm tra 5% theo tháng",
    giam_ns_theo_thang: "Giảm nhân sự theo tháng",
    giam_cp_theo_thang: "Giảm chi phí theo tháng (vnđ)",
    giam_time_theo_thang: "Giảm thời gian theo tháng (h)",
    giam_dt_theo_thang: "Giảm diện tích theo tháng (m2)",

    rank_theo_nam: "Xếp hạng theo năm",
    hq_theo_nam: "Hiệu quả theo năm",
    sl_kz_nam: "Kaizen theo năm",
    sl_kz_nv_nam: "Kaizen nhân viên theo năm",
    tien_kz_nv_nam: "Giá trị Kaizen nhân viên theo năm",

    cd_theo_nam: "Chức danh theo năm",
    pb_theo_nam: "Phòng ban theo năm(Kaizen)",
    pb1_theo_nam: "Phòng ban theo năm",
    bp_theo_nam: "Bộ phận theo năm",
    giam_ns_theo_nam: "Giảm nhân sự theo năm",
    giam_cp_theo_nam: "Giảm chi phí theo năm (vnđ)",
    giam_time_theo_nam: "Giảm thời gian theo năm (h)",
    giam_dt_theo_nam: "Giảm diện tích theo năm (m2)",

    kz_duyet_theo_tuan: "Kết quả check all theo tuần",
    kz_duyet_theo_thang: "Kết quả check all theo tháng",
    kz_duyet_theo_nam: "Kết quả check all theo năm",

    check_tuan: "Kết quả check all theo phòng ban (tuần)",
    check_thang: "Kết quả check all theo phòng ban (tháng)",
    check_nam: "Kết quả check all theo phòng ban (năm)",

    tp_duyet_theo_tuan: "Tồn Kaizen chưa duyệt của các TP duyệt theo tuần",
    tp_duyet_theo_thang: "Tồn Kaizen chưa duyệt của các TP duyệt theo tháng",
    tp_duyet_theo_nam: "Tồn Kaizen chưa duyệt của các TP duyệt theo năm",
  };

  const apiTuan = [
    "pb_theo_tuan",
    "pb1_theo_tuan",
    "kz_duyet_theo_tuan",
    "check_tuan",
    "tp_duyet_theo_tuan",
    "giam_ns_theo_tuan",
    "giam_cp_theo_tuan",
    "giam_time_theo_tuan",
    "giam_dt_theo_tuan",
  ];

  const apiThang = [
    "pb_theo_thang",
    "pb1_theo_thang",
    "rank_theo_thang",
    "hq_theo_thang",
    "sl_kz_nv_thang",
    "cd_theo_thang",
    "bp_theo_thang",
    "check_theo_thang",
    "kz_duyet_theo_thang",
    "check_thang",
    "tp_duyet_theo_thang",
    "giam_ns_theo_thang",
    "giam_cp_theo_thang",
    "giam_time_theo_thang",
    "giam_dt_theo_thang",
  ];

  const apiNam = [
    "sl_kz_nam",
    "pb_theo_nam",
    "pb1_theo_nam",
    "rank_theo_nam",
    "hq_theo_nam",
    "sl_kz_nv_nam",
    "tien_kz_nv_nam",

    "cd_theo_nam",
    "bp_theo_nam",
    "kz_duyet_theo_nam",
    "check_nam",
    "tp_duyet_theo_nam",
    "giam_ns_theo_nam",
    "giam_cp_theo_nam",
    "giam_time_theo_nam",
    "giam_dt_theo_nam",
  ];

  return (
    <div className="p-2 space-y-2">
      <div>
        <h2 className="font-bold mb-2 mt-6">Theo Tuần</h2>
        <div className="flex gap-2 mb-4">
          <input
            type="number"
            value={yearNam}
            onChange={(e) => setYearNam(Number(e.target.value))}
            className="border p-1 w-24"
            placeholder="Năm"
          />
          <select
            onChange={(e) => setWeek(Number(e.target.value))}
            className="border p-1"
            value={week}
          >
            {Array.from({ length: 52 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                Tuần {i + 1}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {apiTuan.map((api) => (
            <ChartSection
              key={api}
              api={api}
              year={yearNam}
              week={week}
              label={labelMap[api]}
            />
          ))}
        </div>
      </div>
      <div>
        <h2 className="font-bold mb-2">Theo Tháng</h2>
        <div className="flex gap-2 mb-4">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="border p-1"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                Tháng {i + 1}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={yearThang}
            onChange={(e) => setYearThang(Number(e.target.value))}
            className="border p-1 w-24"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {apiThang.map((api) => (
            <ChartSection
              key={api}
              api={api}
              month={month}
              year={yearThang}
              label={labelMap[api]}
            />
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-bold mb-2 mt-6">Theo Năm</h2>
        <div className="flex gap-2 mb-4">
          <input
            type="number"
            value={yearNam}
            onChange={(e) => setYearNam(Number(e.target.value))}
            className="border p-1 w-24"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          {apiNam.map((api) => (
            <ChartSection
              key={api}
              api={api}
              year={yearNam}
              label={labelMap[api]}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChartParent;
