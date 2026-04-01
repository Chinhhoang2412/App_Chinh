import React from "react";

const ChiTietDungMay = ({ details, calculateTotalTime }) => {
  return (
    <div className="max-w-4xl mx-auto p-4">
      <table className="min-w-full bg-white border border-green-500">
        <caption className="font-bold text-lg text-center mb-2">
          Thông tin dừng máy
        </caption>

        <tbody>
          <tr className="border-b border-green-500">
            <td className="p-2 font-semibold text-blue-700">Máy đúc</td>
            <td className="p-2">{details.may_duc}</td>
            <td className="p-2 font-semibold text-blue-700">Mã hàng</td>
            <td className="p-2">{details.ma_hang}</td>
          </tr>
          <tr className="border-b border-green-500">
            <td className="p-2 font-semibold text-blue-700">Tên hàng</td>
            <td className="p-2">{details.ten_hang}</td>
            <td className="p-2 font-semibold text-blue-700">Mã lỗi</td>
            <td className="p-2">{details.ma_loi}</td>
          </tr>
          <tr className="border-b border-green-500">
            <td className="p-2 font-semibold text-blue-700">
              Thời gian bắt đầu dừng máy
            </td>
            <td className="p-2">{details.tg_dung_may}</td>
            <td className="p-2 font-semibold text-blue-700">
              Thời gian có người xử lý
            </td>
            <td className="p-2">{details.tg_bd_xu_ly}</td>
          </tr>
          <tr className="border-b border-green-500">
            <td className="p-2 font-semibold text-blue-700">Tên lỗi</td>
            <td className="p-2">{details.ten_loi}</td>
            <td className="p-2 font-semibold text-blue-700">Người xử lý</td>
            <td className="p-2">{details.nguoi_xu_ly}</td>
          </tr>
          <tr className="border-b border-green-500">
            <td className="p-2 font-semibold text-blue-700">
              Bộ phận quản lý lỗi
            </td>
            <td className="p-2">{details.bpql_loi}</td>
            <td className="p-2 font-semibold text-blue-700">Tên cho biểu đồ</td>
            <td className="p-2">{details.ten_cho_bieu_do}</td>
          </tr>
          <tr className="border-b border-green-500">
            <td className="p-2 font-semibold text-blue-700">
              Họ và tên người yêu cầu
            </td>
            <td className="p-2">{details.ho_ten_nguoi_yeu_cau}</td>
            <td className="p-2 font-semibold text-blue-700">
              Tài khoản người yêu cầu
            </td>
            <td className="p-2">{details.nguoi_yeu_cau}</td>
          </tr>
          <tr className="border-b border-green-500">
            <td className="p-2 font-semibold text-blue-700">
              Điện thoại/Zalo người yêu cầu
            </td>
            <td className="p-2">{details.dien_thoai}</td>
            <td className="p-2 font-semibold text-blue-700">
              Họ và tên người xử lý
            </td>
            <td className="p-2">{details.ho_ten_nguoi_xu_ly}</td>
          </tr>
          <tr className="border-b border-green-500">
            <td className="p-2 font-semibold text-blue-700">
              Thời gian đợi xử lý (Phút)
            </td>
            <td className="p-2">
              {details.tg_bd_xu_ly
                ? calculateTotalTime(details.tg_dung_may, details.tg_bd_xu_ly)
                : calculateTotalTime(details.tg_dung_may)}
            </td>
            <td className="p-2 font-semibold text-blue-700">
              Thời gian xử lý (Phút)
            </td>
            <td className="p-2">
              {calculateTotalTime(details.tg_bd_xu_ly, details.tg_kt_xu_ly)}
            </td>
          </tr>
        </tbody>
      </table>

      {/* view */}
      <table className="min-w-full border border-black border-collapse mt-2 text-center">
        <caption className="font-bold text-lg text-center mb-2">
          Danh sách đã tiếp nhận thông tin
        </caption>
        <thead>
          <tr>
            <th className="border border-black p-2">Chức danh</th>
            <th className="border border-black p-2">Mã NV</th>
            <th className="border border-black p-2">Họ tên</th>
            <th className="border border-black p-2">Thời gian xử lý</th>
            <th className="border border-black p-2">Hành động xử lý</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-black p-2 font-semibold text-blue-700">
              CN/NV
            </td>
            <td className="border border-black p-2">{details.ma_cnv}</td>
            <td className="border border-black p-2">
              {details.name_cnv}
            </td>
            <td className="border border-black p-2">
              {details.time_cnv}
            </td>
            <td className="border border-black p-2">
              {details.action_cnv}
            </td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-semibold text-blue-700">
              SP/Leader
            </td>
            <td className="border border-black p-2">{details.ma_sp_leader}</td>
            <td className="border border-black p-2">
              {details.name_sp_leader}
            </td>
            <td className="border border-black p-2">
              {details.time_sp_leader}
            </td>
            <td className="border border-black p-2">
              {details.action_sp_leader}
            </td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-semibold text-blue-700">
              Trưởng ca
            </td>
            <td className="border border-black p-2">{details.ma_truong_ca}</td>
            <td className="border border-black p-2">
              {details.name_truong_ca}
            </td>
            <td className="border border-black p-2">
              {details.time_truong_ca}
            </td>
            <td className="border border-black p-2">
              {details.action_truong_ca}
            </td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-semibold text-blue-700">
              GS
            </td>
            <td className="border border-black p-2">{details.ma_gs}</td>
            <td className="border border-black p-2">{details.name_gs}</td>
            <td className="border border-black p-2">{details.time_gs}</td>
            <td className="border border-black p-2">{details.action_gs}</td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-semibold text-blue-700">
              GSCC/PP
            </td>
            <td className="border border-black p-2">{details.ma_gscc_pp}</td>
            <td className="border border-black p-2">{details.name_gscc_pp}</td>
            <td className="border border-black p-2">{details.time_gscc_pp}</td>
            <td className="border border-black p-2">
              {details.action_gscc_pp}
            </td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-semibold text-blue-700">
              TP/TPCC
            </td>
            <td className="border border-black p-2">{details.ma_tp_tpcc}</td>
            <td className="border border-black p-2">{details.name_tp_tpcc}</td>
            <td className="border border-black p-2">{details.time_tp_tpcc}</td>
            <td className="border border-black p-2">
              {details.action_tp_tpcc}
            </td>
          </tr>
          <tr>
            <td className="border border-black p-2 font-semibold text-blue-700">
              PGĐ
            </td>
            <td className="border border-black p-2">{details.ma_pgd}</td>
            <td className="border border-black p-2">{details.name_pgd}</td>
            <td className="border border-black p-2">{details.time_pgd}</td>
            <td className="border border-black p-2">{details.action_pgd}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default ChiTietDungMay;
