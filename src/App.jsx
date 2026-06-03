import { io } from "socket.io-client";
import { Navigate, Route, Routes } from "react-router-dom";
import { DataProvider } from "./ContextAPI/DataContext.jsx";
import { lazy, Suspense, useState } from "react";
import { useEffect } from "react";
import axiosClient2 from "./Authentication/axiosClien2.js";
import RedirectPage from "./RedirectPage.jsx";
import DefaultLayout from "./Components/DefaultLayout.jsx";
import { ConfigProvider } from "antd";
import viVN from "antd/locale/vi_VN";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import Dashboard from "./TayNong/BieuDo/Dashboard.jsx";
import { normalizeBoPhan, normalizePhongBan } from "./Utils/normalize.jsx";

const Home = lazy(() => import("./Home"));
const NotFoundPage = lazy(() => import("./NotFoundPage"));
const CallingSystem = lazy(() => import("./System/CallingSystem"));
const Login = lazy(() => import("./Authentication/Login"));
const Menu = lazy(() => import("./Menu/Menu"));
const QL_Shipping = lazy(() => import("./Shipping/QL_Shipping"));
const History = lazy(() => import("./System/History/History"));
const ThongKe = lazy(() => import("./System/ThongKe/ThongKe"));
const List_5s = lazy(() => import("./QuanLy5S/List_5s"));
const Add_5s = lazy(() => import("./QuanLy5S/Add_5s"));
const Update_5s = lazy(() => import("./QuanLy5S/Update_5s"));
const ThongKe_5s = lazy(() => import("./QuanLy5S/ThongKe/ThongKe_5s"));
const List_phat_the = lazy(() => import("./PhatThe/List_phat_the"));
const Thong_ke = lazy(() => import("./PhatThe/ThongKe/Thong_ke"));
const BanTemVT = lazy(() => import("./BanTemVT/BanTemVT"));
const TransferHandy = lazy(() =>
  import("./QLVatTu/TransferHandy/TransferHandy")
);
const Select = lazy(() => import("./QLVatTu/GiaoDien/Select"));
const Day = lazy(() => import("./QLVatTu/GiaoDien/Day"));
const Input = lazy(() => import("./TatNien/Input"));
const View = lazy(() => import("./TatNien/View"));
const List = lazy(() => import("./SuaChuaTB/List"));
const Add = lazy(() => import("./SuaChuaTB/Add"));
const Edit = lazy(() => import("./SuaChuaTB/Edit"));
const InputKho = lazy(() => import("./InputKho/InputKho"));
const Tkcd = lazy(() => import("./SuaChuaTB/ThongKe/Tkcd"));
const Scan = lazy(() => import("./Scan/Scan"));
const ListIT = lazy(() => import("./QLCV IT/ListIT"));
const AddIT = lazy(() => import("./QLCV IT/AddIT"));
const EditIT = lazy(() => import("./QLCV IT/EditIT"));
const Export = lazy(() => import("./Export/Export"));
const UploadKHSX = lazy(() => import("./FileKHSX/UploadKHSX.jsx"));
const ViewKHSX = lazy(() => import("./FileKHSX/ViewKHSX.jsx"));
const LSRevise = lazy(() => import("./FileKHSX/LSRevise.jsx"));
// const KaizenFormModal = lazy(() => import("./Kaizen/Crud/KaizenFormModal.jsx"));
// const TabKz = lazy(() => import("./Kaizen/TabKz.jsx"));
const TabKz = lazy(() => import("./Kaizen56/TabKz.jsx"));
const AddKz = lazy(() => import("./Kaizen56/Crud/AddKz.jsx"));
const BhldMain = lazy(() => import("./QLBaoHo/BhldMain.jsx"));
const CanteenOrderForm = lazy(() => import("./Datcom/CanteenOrderForm.jsx"));

const TestCam = lazy(() => import("./TestCamera/TestCam.jsx"));
const TabCon = lazy(() => import("./Container/TabCon.jsx"));
const DangKyXe = lazy(() => import("./Container/DangKyXe.jsx"));
const XeRa = lazy(() => import("./Container/XeRa.jsx"));
const TongHieuSuat = lazy(() => import("./HieuSuatNV/tonghieusuat.jsx"));
const Viewpccc = lazy(() => import("./PCCC/Viewpccc.jsx"));
const TabTon = lazy(() => import("./QLTonKH/TabTon.jsx"));
const BieuDo = lazy(() => import("./QLDT/DangNhap/BieuDo.jsx"));
const GiaoDienChinh = lazy(() =>
  import("./QLDT/KhongDangNhap/GiaoDienChinh.jsx")
);
const BaoCaoSX = lazy(() => import("./BaoCaoSX/Main.jsx"));
const TabMain = lazy(() => import("./XinNghi/TabMain.jsx"));
const QuanlyCam = lazy(() => import("./QuanLyCamera/Main.jsx"));
const ListTN = lazy(() => import("./TayNong/Crud/ListTN.jsx"));
const AddTN = lazy(() => import("./TayNong/Crud/AddTN.jsx"));
const EditTN = lazy(() => import("./TayNong/Crud/EditTN.jsx"));
const Ql10phut = lazy(() => import("./QL5S/Nhanvien/Ql10phut.jsx"));
const Quanly5s = lazy(() => import("./QL5S/Quanly/QuanLy5s.jsx"));
const QLXuatTP = lazy(() => import("./QLXuatTP/Main.jsx"));
const QLDungMay = lazy(() => import("./QuanLyDungMay/QuanLyDungMay"));
const QL5S = lazy(() => import("./QL5S/Nhanvien/Ql10phut.jsx"));
const AddTrip = lazy(() => import("./DieuXe/Crud/AddTrip"));
const EditTrip = lazy(() => import("./DieuXe/Crud/EditTrip"));
const TabTrip = lazy(() => import("./DieuXe/TabTrip"));
const Manage = lazy(() => import("./DieuXe/Crud/Manage"));
const TabVT = lazy(() => import("./NewQLVatTu/PC/TabVT.jsx"));
const TransferNew = lazy(() => import("./NewQLVatTu/Handy/TransferHandy.jsx"));
const BanTemVTNew = lazy(() => import("./NewQLVatTu/Handy/BanTemVT.jsx"));
const QLClaim = lazy(() => import("./QLClaim/MainClaim.jsx"));
const ROOT_PRIVATE_ELEMENT = import.meta.env.DEV ? <Menu /> : <RedirectPage />;

const FULLSCREEN_PRIVATE_PATHS = new Set(["/chon-may-duc", "/calling-system"]);

const SELF_MANAGED_HEADER_PATHS = new Set([
  "/ql-10-phut",
  "/quan-ly-cam",
  "/pccc/*",
  "/qly-5s",
]);

const WIDE_LAYOUT_PATHS = new Set([
  ...FULLSCREEN_PRIVATE_PATHS,
  ...SELF_MANAGED_HEADER_PATHS,
]);

const withRouteLayout = (route) => {
  return (
    <DefaultLayout
      title={route.title || "HTMP"}
      contentClassName={
        route.useWideContent || WIDE_LAYOUT_PATHS.has(route.path)
          ? "!max-w-none !px-0 !py-0"
          : ""
      }
    >
      {route.element}
    </DefaultLayout>
  );
};

const privateRoutes = [
  { path: "/", element: ROOT_PRIVATE_ELEMENT, title: "Danh sách chức năng" },
  { path: "/chon-may-duc", element: <Home />, title: "Chọn máy đúc" },
  {
    path: "/calling-system",
    element: <CallingSystem />,
    title: "Calling System",
    noLayout: true,
  },
  { path: "/thong-ke", element: <ThongKe />, title: "Thống kê" },
  {
    path: "/ql-shipping",
    element: <QL_Shipping />,
    title: "Quản lý Shipping",
  },
  { path: "/history", element: <History />, title: "Lịch sử" },
  { path: "/ql-5s", element: <List_5s />, title: "Chấm điểm 5S" },
  { path: "/add-5s", element: <Add_5s />, title: "Thêm 5S" },
  { path: "/update/:name", element: <Update_5s />, title: "Cập nhật 5S" },
  { path: "/thong-ke-5s", element: <ThongKe_5s />, title: "Thống kê 5S" },
  { path: "/phat-the", element: <List_phat_the />, title: "Phạt thẻ 5S" },
  {
    path: "/thong-ke-phat-the",
    element: <Thong_ke />,
    title: "Thống kê phạt thẻ",
  },
  {
    path: "/select",
    element: <Select />,
    title: "Quản lý vật tư",
    useWideContent: true,
  },
  {
    path: "/day/:dayId",
    element: <Day />,
    title: "Quản lý vật tư",
    useWideContent: true,
  },
  { path: "/co-dien", element: <List />, title: "Sửa chữa thiết bị" },
  { path: "/them-loi", element: <Add />, title: "Thêm lỗi thiết bị" },
  { path: "/edit/:name", element: <Edit />, title: "Cập nhật lỗi thiết bị" },
  { path: "/tk-cd", element: <Tkcd />, title: "Thống kê cơ điện" },
  { path: "/it", element: <ListIT />, title: "Quản lý công việc IT" },
  { path: "/add-it", element: <AddIT />, title: "Thêm công việc IT" },
  {
    path: "/edit-it/:name",
    element: <EditIT />,
    title: "Cập nhật công việc IT",
  },
  { path: "/kaizen", element: <TabKz />, title: "Kaizen System" },
  {
    path: "/add-kaizen",
    element: <AddKz />,
    title: "Thêm Kaizen",
  },
  // {
  //   path: "/edit-kaizen/:name",
  //   element: <KaizenFormModal mode="edit" />,
  //   title: "Chỉnh sửa Kaizen",
  // },
  { path: "/dk-xe", element: <TabCon />, title: "Quản lý xe vào ra" },
  { path: "/dk-xe/:name", element: <DangKyXe />, title: "Đăng ký xe" },
  { path: "/xe-ra/:name", element: <XeRa />, title: "Xe ra" },
  {
    path: "/tong-hieu-suat",
    element: <TongHieuSuat />,
    title: "Tổng hiệu suất",
  },
  { path: "/dat-com", element: <CanteenOrderForm />, title: "Đặt cơm" },
  { path: "/ql-bhld", element: <BhldMain />, title: "Quản lý bảo hộ lao động" },
  { path: "/pccc/*", element: <Viewpccc />, title: "Quản lý PCCC" },
  { path: "/ton-kh", element: <TabTon />, title: "Quản lý tồn khách hàng" },
  { path: "/quan-ly-cam", element: <QuanlyCam />, title: "Quản lý Camera" },
  { path: "/tay-nong", element: <ListTN />, title: "Tẩy nòng" },
  { path: "/add-tn", element: <AddTN />, title: "Thêm tẩy nòng" },
  { path: "/edit-tn/:name", element: <EditTN />, title: "Cập nhật tẩy nòng" },
  {
    path: "/dashboard-tn",
    element: <Dashboard />,
    title: "Dashboard tẩy nòng",
  },
  { path: "/ql-10-phut", element: <Ql10phut />, title: "Quản lý 10 phút" },
  { path: "/dieu-xe", element: <TabTrip />, title: "Điều xe" },
  { path: "/add-dieu-xe", element: <AddTrip />, title: "Thêm điều xe" },
  {
    path: "/edit-dieu-xe/:name",
    element: <EditTrip />,
    title: "Cập nhật điều xe",
  },
  { path: "/dieu-xe/:name", element: <Manage />, title: "Quản lý điều xe" },
  { path: "/qly-5s", element: <Quanly5s />, title: "Quản lý 5S" },
  { path: "/don-xin-nghi", element: <TabMain />, title: "Đơn xin nghỉ" },
  { path: "/ql-claim", element: <QLClaim />, title: "Quản lý claim" },
];

const publicRoutes = [
  { path: "/login", element: <Login /> },
  { path: "/ton-kho", element: <TabVT /> },
  { path: "/dieu-chuyen", element: <TransferNew />, noLayout: true },
  { path: "/ban-tem-vt", element: <BanTemVTNew />, noLayout: true },
  { path: "/input-kho", element: <InputKho />, noLayout: true },
  { path: "/scan", element: <Scan />, title: "Quét mã" },
  { path: "/export", element: <Export />, title: "Xuất kho" },
  { path: "/input", element: <Input />, title: "Nhập liệu" },
  { path: "/view", element: <View /> },
  { path: "/test", element: <TestCam /> },
  { path: "/upload-khsx", element: <UploadKHSX /> },
  { path: "/view-khsx", element: <ViewKHSX />, title: "Kế hoạch sản xuất" },
  { path: "/lich-su-revise", element: <LSRevise /> },
  { path: "/quan-ly-dao-tao", element: <BieuDo /> },
  { path: "/qldt", element: <GiaoDienChinh /> },
  { path: "/qldt/:maNv", element: <GiaoDienChinh /> },
  { path: "/baocaosx", element: <BaoCaoSX />, title: "Báo cáo sản xuất" },
  { path: "/xuat-tp", element: <QLXuatTP /> },
  { path: "/ql-dung-may", element: <QLDungMay /> },
];

const PrivateRoute = ({ children }) => {
  const isDev = import.meta.env.DEV;
  const [authStatus, setAuthStatus] = useState("loading");

  useEffect(() => {
    const fetchMe = async () => {
      try {
        if (isDev) {
          // 👉 DEV: check local login
          const user = localStorage.getItem("user");
          if (user) {
            setAuthStatus("ok");
          } else {
            setAuthStatus("fail");
          }
        } else {
          const res = await axiosClient2.get("/employees/me");
          const employee = res.data.data;
          localStorage.setItem("user", employee.code);
          localStorage.setItem(
            "employee",
            JSON.stringify({
              ma_nv: employee.code,
              ho_va_ten: employee.name,
              dien_thoai: employee.phone,
              bo_phan: normalizeBoPhan(employee.departmentName),
              chuc_danh: employee.positionName,
              phong_ban: normalizePhongBan(employee.displayDepartment),
              roles: employee.role,
            })
          );

          setAuthStatus("ok");
        }
      } catch (error) {
        localStorage.removeItem("user");
        localStorage.removeItem("employee");
        setAuthStatus("fail");
      }
    };

    fetchMe();
  }, []);

  if (authStatus === "loading") return <div className="loader"></div>;
  if (authStatus === "fail") {
    if (isDev) {
      // 👉 DEV: về login local
      return <Navigate to="/login" replace />;
    } else {
      // 👉 PROD: đá sang system 1
      window.location.href = `${import.meta.env.VITE_APP_URL}/login`;
      return null;
    }
  }

  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const hasUser = Boolean(localStorage.getItem("user"));
  const hasEmployee = Boolean(localStorage.getItem("employee"));

  if (hasUser || hasEmployee) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const SuspenseLoader = () => {
  const [shouldShowLoader, setShouldShowLoader] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setShouldShowLoader(true);
    }, 500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, []);

  if (!shouldShowLoader) {
    return null;
  }

  return <div className="loaded loader"></div>;
};

dayjs.locale("vi");

function App() {
  useEffect(() => {
    // 🔥 lắng nghe logout từ tab khác
    const handleStorage = (event) => {
      if (event.key === "logout-event") {
        localStorage.clear();
        window.location.href = "https://apps.htmp.vn:448/login";
      }
    };

    window.addEventListener("storage", handleStorage);

    // 🔌 connect socket
    const user = localStorage.getItem("user");
    let socket;

    if (user?.id) {
      socket = io("https://apps.htmp.vn:447");

      socket.on("connect", () => {
        socket.emit("REGISTER", String(user.id));
      });

      // 🔥 nhận force logout từ BE
      socket.on("force_logout", () => {
        // trigger storage event cho các tab khác
        localStorage.setItem("logout-event", Date.now());

        // logout tab hiện tại
        localStorage.clear();
        window.location.href = "https://apps.htmp.vn:448/login";
      });
    }

    return () => {
      window.removeEventListener("storage", handleStorage);
      if (socket) socket.disconnect();
    };
  }, []);

  return (
    <ConfigProvider locale={viVN}>
      <div className="App min-h-screen bg-[#f5f5f5]">
        <DataProvider>
          <Suspense fallback={<SuspenseLoader />}>
            <Routes>
              {/* Public */}
              {publicRoutes.map((route, index) => {
                const element = route.noLayout
                  ? route.element // 👈 bỏ layout
                  : withRouteLayout(route);

                return (
                  <Route
                    key={index}
                    path={route.path}
                    element={
                      route.path === "/login" ? (
                        <PublicOnlyRoute>{element}</PublicOnlyRoute>
                      ) : (
                        element
                      )
                    }
                  />
                );
              })}

              {/* Private */}
              {privateRoutes.map((route, index) => {
                const element = route.noLayout
                  ? route.element // 👈 không bọc layout
                  : withRouteLayout(route);

                return (
                  <Route
                    key={index}
                    path={route.path}
                    element={<PrivateRoute>{element}</PrivateRoute>}
                  />
                );
              })}

              {/* Default */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </DataProvider>
      </div>
    </ConfigProvider>
  );
}

export default App;
