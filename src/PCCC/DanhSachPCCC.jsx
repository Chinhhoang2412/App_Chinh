import React, { useState, useEffect, useMemo } from "react";

// Modal hiển thị chi tiết thành viên trong tổ (KHÔNG THAY ĐỔI)
const TeamDetailModal = ({ isOpen, onClose, team }) => {
  if (!isOpen || !team) return null;

  const sortedMembers = [...team.members].sort((a, b) => {
    if (a.trang_thai === "Yes" && b.trang_thai !== "Yes") return -1;
    if (a.trang_thai !== "Yes" && b.trang_thai === "Yes") return 1;
    return 0;
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-3xl max-h-[80vh] flex flex-col">
        <div className="flex justify-between items-center mb-4 border-b pb-2 flex-shrink-0">
          <h3 className="text-2xl font-bold text-gray-800">{team.name}</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 text-3xl font-bold"
          >
            &times;
          </button>
        </div>
        <div className="overflow-y-auto">
          <table className="w-full table-auto text-sm border-separate border-spacing-0">
            <thead className="sticky top-0 bg-gray-100">
              <tr>
                <th className="border border-black px-3 py-2 text-left">STT</th>
                <th className="border border-black px-3 py-2 text-left">
                  Tên nhân viên
                </th>
                <th className="border border-black px-3 py-2 text-left">
                  Mã NV
                </th>
                <th className="border border-black px-3 py-2 text-left">
                  Vai trò
                </th>
                <th className="border border-black px-3 py-2 text-left">SĐT</th>
                <th className="border border-black px-3 py-2 text-left">
                  Trạng thái
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedMembers.map((m, i) => (
                <tr
                  key={m.manv || i}
                  className={`${
                    m.trang_thai === "Yes" ? "bg-green-100" : "bg-red-100"
                  } hover:bg-gray-50`}
                >
                  <td className="border  border-gray-400 px-3 py-1 text-center">
                    {i + 1}
                  </td>
                  <td className="border  border-gray-400 px-3 py-1 font-medium">
                    {m.hovaten}
                  </td>
                  <td className="border  border-gray-400 px-3 py-1">
                    {m.manv}
                  </td>
                  <td className="border  border-gray-400 px-3 py-1 font-semibold text-blue-700">
                    {m.vai_tro}
                  </td>
                  <td className="border  border-gray-400 px-3 py-1">
                    {m.sdt || "Chưa có"}
                  </td>
                  <td className="border  border-gray-400 px-3 py-1 text-center font-semibold">
                    {m.trang_thai === "Yes" ? "Có mặt" : "Vắng"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Card hiển thị thông tin một thành viên (đội trưởng/phó) (KHÔNG THAY ĐỔI)
const MemberCard = ({ member, color = "gray" }) => {
  const colorClasses = {
    red: { bg: "bg-red-500", text: "text-black" },
    green: { bg: "bg-green-500", text: "text-black" },
    gray: { bg: "bg-gray-300", text: "text-black" },
  };
  const classes = colorClasses[color] || colorClasses.gray;
  const borderClass = "border border-black";

  if (!member) {
    return (
      <div className={`p-2 rounded-lg ${classes.bg} w-32 ${borderClass}`}>
        <p
          className={`font-semibold text-xs ${classes.text} h-14 flex items-center justify-center`}
        >
          Chưa có thông tin
        </p>
      </div>
    );
  }
  return (
    <div
      className={`p-2 rounded-lg ${classes.bg} text-left text-xs w-32 ${borderClass}`}
    >
      <p className={`font-bold text-xs ${classes.text} whitespace-nowrap`}>
        {member.hovaten}
      </p>
      <p className={`${classes.text} truncate`}>
        <span className="font-semibold">Mã NV:</span> {member.manv}
      </p>
      <p className={`${classes.text} truncate`}>
        <span className="font-semibold">Vai trò:</span> {member.vai_tro}
      </p>
      <p className={`${classes.text} truncate`}>
        <span className="font-semibold">SĐT:</span> {member.sdt || "Chưa có"}
      </p>
    </div>
  );
};

// Card hiển thị thông tin một tổ PCCC (KHÔNG THAY ĐỔI)
const TeamCard = ({ team, onSelect }) => (
  <div className="flex flex-col items-center relative pt-0">
    <div className="h-full md:px-2 flex flex-col items-center bg-white rounded-xl p-2 w-auto min-w-[10rem] border border-black shadow-sm">
      <h3 className="font-bold text-blue-800 text-lg text-center mb-2">
        {team.name}
      </h3>
      <div className="flex flex-nowrap justify-center items-center gap-2 mb-3 min-h-[100px] p-2">
        {team.deputies.length > 0 ? (
          team.deputies.map((d) => (
            <div key={d.manv} className="flex flex-col items-center">
              <MemberCard
                member={d}
                color={d.trang_thai === "Yes" ? "green" : "red"}
              />
            </div>
          ))
        ) : (
          <MemberCard member={null} />
        )}
      </div>
      <div
        className="w-full text-center bg-gray-100 p-3 border border-black rounded-lg mb-3 cursor-pointer hover:bg-gray-200 transition"
        onClick={onSelect}
      >
        <p className="text-xs font-semibold text-gray-500">QUÂN SỐ</p>
        <p className="text-lg font-bold text-blue-800">
          {team.working} / {team.total}
        </p>
        <div className="w-full bg-gray-300 rounded-full h-3 mt-2 overflow-hidden border border-gray-400">
          <div
            className={`h-full transition-all duration-500 ${
              team.working / team.total >= 1 ? "bg-green-500" : "bg-yellow-500"
            }`}
            style={{ width: `${(team.working / team.total) * 100}%` }}
          />
        </div>
      </div>
    </div>
  </div>
);

// Component hiển thị sơ đồ tổ chức (KHÔNG THAY ĐỔI)
const OrgChart = ({ teamsData }) => {
  const [selectedTeam, setSelectedTeam] = useState(null);

  if (!teamsData || teamsData.length === 0) {
    return (
      <p className="text-center text-gray-600 mt-10">
        Không có dữ liệu tổ đội để hiển thị.
      </p>
    );
  }

  const leader = teamsData
    .flatMap((t) => t.deputies)
    .find((d) => d.vai_tro === "Đội trưởng");
  const numberOfTeams = teamsData.length;

  return (
    <div className="flex flex-col items-center w-full h-full p-0 sm:p-4 font-sans">
      <h2 className="text-2xl font-bold text-red-700 mb-4 text-center">
        SƠ ĐỒ TỔ CHỨC PCCC
      </h2>
      <div className="w-50">
        <MemberCard
          member={leader}
          color={leader?.trang_thai === "Yes" ? "green" : "red"}
        />
      </div>
      <div className="w-px h-8 bg-black" />
      <div className="relative flex w-full justify-center mt-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[90%] md:w-[67%] h-px bg-black" />
        {teamsData.map((team, index) => {
          const position = (100 / numberOfTeams) * (index + 0.5);
          return (
            <div
              key={`line-${index}`}
              className="absolute top-0 w-px h-8 bg-black"
              style={{ left: `${position}%` }}
            />
          );
        })}
        <div className="flex w-full flex-nowrap mt-8">
          {teamsData.map((team) => (
            <div key={team.name} className="flex-1 flex justify-center">
              <TeamCard team={team} onSelect={() => setSelectedTeam(team)} />
            </div>
          ))}
        </div>
      </div>
      <TeamDetailModal
        isOpen={selectedTeam !== null}
        onClose={() => setSelectedTeam(null)}
        team={selectedTeam}
      />
    </div>
  );
};

const groupByPhongBan = (members) => {
  const result = {};
  members.forEach((m) => {
    const pb = m.phong_ban || "Không xác định";
    if (!result[pb]) result[pb] = { total: 0, diLam: 0 };
    result[pb].total += 1; // Logic mới: Dùng trạng thái "Yes" đã được tính toán từ API
    if (m.trang_thai === "Yes") result[pb].diLam += 1;
  });
  return result;
};

function DanhSachPCCC() {
  const [orgChartData, setOrgChartData] = useState([]);
  const [departmentTableData, setDepartmentTableData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // API TỔNG HỢP MỚI TỪ FRAPPE

  const FRAPPE_API_METHOD = "ql_cong_viec_htmp.api.pccc.get_pccc_status";

  const teamsForTables = useMemo(() => {
    if (!departmentTableData.length) return null;
    const filterByTeam = (teamName) =>
      groupByPhongBan(
        departmentTableData.filter((m) => m.to_pccc === teamName)
      );

    return {
      "Tổ chữa cháy": filterByTeam("Tổ chữa cháy"),
      "Tổ thông tin": filterByTeam("Tổ thông tin"),
      "Tổ cứu hộ": filterByTeam("Tổ cứu hộ"),
    };
  }, [departmentTableData]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true); // Chỉ gọi 1 API duy nhất // Mới:

        const response = await fetch(
          `https://apps.htmp.vn:444/api/method/${FRAPPE_API_METHOD}`,
          {
            method: "GET",
            headers: {
              Authorization: `token 422e900aa1fee43:d0cc88ed0f4c948`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          const errorText = await response.text();
          console.error("API Response Error Text:", errorText);
          throw new Error(
            `Lỗi API Frappe: ${response.status} ${response.statusText}`
          );
        }

        const json = await response.json(); // Dữ liệu trả về (processedMembers) đã được tính toán trạng thái
        const processedMembers = Array.isArray(json.message)
          ? json.message
          : []; // Xử lý dữ liệu cho Sơ đồ tổ chức (OrgChart)

        const resultForOrgChart = Object.values(
          processedMembers.reduce((acc, item) => {
            const name = item.to_pccc;
            if (!acc[name]) {
              acc[name] = {
                name,
                total: 0,
                working: 0,
                deputies: [],
                members: [],
              };
            }
            const isWorking = item.trang_thai === "Yes";

            acc[name].total++;
            if (isWorking) acc[name].working++;
            const memberData = {
              manv: item.manv,
              hovaten: item.hovaten,
              trang_thai: item.trang_thai, // "Yes" hoặc "No"
              vai_tro: item.vai_tro,
              sdt: item.sdt,
            };

            if (["Đội trưởng", "Đội phó"].includes(item.vai_tro)) {
              acc[name].deputies.push(memberData);
            }
            acc[name].members.push(memberData);
            return acc;
          }, {})
        );
        setOrgChartData(resultForOrgChart); // Gửi dữ liệu đã xử lý cho Bảng (Tables)

        setDepartmentTableData(processedMembers);

        setError(null);
      } catch (err) {
        setError("Không thể tải dữ liệu. Vui lòng kiểm tra lại kết nối.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 3000000); // Giữ lại interval 30 giây
    return () => clearInterval(interval);
  }, []); // Rỗng để chỉ chạy 1 lần khi mount // Phần JSX return (KHÔNG THAY ĐỔI)

  return (
    <div className="[zoom:90%] min-h-screen bg-white grid grid-cols-1 lg:grid-cols-5 gap-4 p-0">
      <div className="lg:col-span-3 bg-gray-50 rounded-lg shadow-md p-0 w-full h-full overflow-auto">
        {loading && (
          <p className="text-center text-xl text-gray-700 mt-10">
            Đang tải dữ liệu...
          </p>
        )}
        {error && (
          <p className="text-center text-xl text-red-600 mt-10">{error}</p>
        )}
        {!loading && !error && <OrgChart teamsData={orgChartData} />}
      </div>
      {/* --- CỘT BÊN PHẢI: 3 BẢNG THỐNG KÊ --- */}
      <div className="lg:col-span-2 bg-gray-50 rounded-lg shadow-md p-6 w-full h-full flex flex-col">
        {loading && (
          <p className="text-center text-gray-600">Đang tải bảng thống kê...</p>
        )}
        {!loading && !error && teamsForTables && (
          <>
            <h2 className="text-2xl font-bold text-red-700 mb-4 text-center">
              THỐNG KÊ QUÂN SỐ THEO PHÒNG BAN
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
              {Object.keys(teamsForTables).map((teamName) => (
                <table
                  key={teamName}
                  className="w-full text-xs border border-black border-collapse"
                >
                  <thead>
                    <tr className="bg-gray-300">
                      <th className="p-2 text-base text-center text-black border border-black">
                        {teamName}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(teamsForTables[teamName]).map(
                      ([phongBan, thongKe]) => (
                        <tr
                          key={phongBan}
                          className={
                            thongKe.diLam < thongKe.total
                              ? "bg-red-200"
                              : "bg-white"
                          }
                        >
                          <td className="p-2 text-center font-medium border border-black">
                            {phongBan}: {thongKe.diLam} / {thongKe.total}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default DanhSachPCCC;