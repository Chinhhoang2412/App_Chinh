import { Navigate, Route, Routes } from "react-router-dom";
import { DataProvider } from "./ContextAPI/DataContext.jsx";
import { lazy, Suspense } from "react";
import { useEffect } from "react";
import axiosClient2 from "./Authentication/axiosClien2.js";

const Home = lazy(() => import("./Home"));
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
const AddKz = lazy(() => import("./Kaizen/Crud/AddKz.jsx"));
const TabKz = lazy(() => import("./Kaizen/TabKz.jsx"));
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

const privateRoutes = [
  { path: "/", element: <Menu /> },
  { path: "/chon-may-duc", element: <Home /> },
  { path: "/calling-system", element: <CallingSystem /> },
  { path: "/thong-ke", element: <ThongKe /> },
  { path: "/ql-shipping", element: <QL_Shipping /> },
  { path: "/history", element: <History /> },
  { path: "/ql-5s", element: <List_5s /> },
  { path: "/add-5s", element: <Add_5s /> },
  { path: "/update/:name", element: <Update_5s /> },
  { path: "/thong-ke-5s", element: <ThongKe_5s /> },
  { path: "/phat-the", element: <List_phat_the /> },
  { path: "/thong-ke-phat-the", element: <Thong_ke /> },
  { path: "/select", element: <Select /> },
  { path: "/day/:dayId", element: <Day /> },
  { path: "/co-dien", element: <List /> },
  { path: "/them-loi", element: <Add /> },
  { path: "/edit/:name", element: <Edit /> },
  { path: "/tk-cd", element: <Tkcd /> },
  { path: "/it", element: <ListIT /> },
  { path: "/add-it", element: <AddIT /> },
  { path: "/edit-it/:name", element: <EditIT /> },
  { path: "/kaizen", element: <TabKz /> },
  { path: "/add-kaizen", element: <AddKz /> },
  { path: "/dk-xe", element: <TabCon /> },
  { path: "/dk-xe/:name", element: <DangKyXe /> },
  { path: "/xe-ra/:name", element: <XeRa /> },
  { path: "/tong-hieu-suat", element: <TongHieuSuat /> },
  { path: "/pccc/*", element: <Viewpccc /> },
  { path: "/ton-kh", element: <TabTon /> },
  { path: "/quan-ly-cam", element: <QuanlyCam /> },
  { path: "/tay-nong", element: <ListTN /> },
  { path: "/add-tn", element: <AddTN /> },
  { path: "/edit-tn/:name", element: <EditTN /> },
  { path: "/ql-10-phut", element: <QL5S /> },
  { path: "/dieu-xe", element: <TabTrip /> },
  { path: "/add-dieu-xe", element: <AddTrip /> },
  { path: "/edit-dieu-xe/:name", element: <EditTrip /> },
  { path: "/dieu-xe/:name", element: <Manage /> },

];

const publicRoutes = [
  { path: "/login", element: <Login /> },
  { path: "/dieu-chuyen", element: <TransferHandy /> },
  { path: "/ban-tem-vt", element: <BanTemVT /> },
  { path: "/input-kho", element: <InputKho /> },
  { path: "/scan", element: <Scan /> },
  { path: "/export", element: <Export /> },
  { path: "/input", element: <Input /> },
  { path: "/view", element: <View /> },
  { path: "/test", element: <TestCam /> },
  { path: "/upload-khsx", element: <UploadKHSX /> },
  { path: "/view-khsx", element: <ViewKHSX /> },
  { path: "/lich-su-revise", element: <LSRevise /> },
  { path: "/quan-ly-dao-tao", element: <BieuDo /> },
  { path: "/qldt", element: <GiaoDienChinh /> },
  { path: "/qldt/:maNv", element: <GiaoDienChinh /> },
  { path: "/baocaosx", element: <BaoCaoSX /> },
  { path: "/don-xin-nghi", element: <TabMain /> },
  { path: "/ql-10-phut", element: <Ql10phut /> },
  { path: "/qly-5s", element: <Quanly5s /> },
  { path: "/xuat-tp", element: <QLXuatTP /> },
  { path: "/ql-dung-may", element: <QLDungMay /> },
];

const PrivateRoute = ({ children }) => {
  return localStorage.getItem("user") ? children : <Navigate to="/login" />;
};

function App() {

  return (
    <div className="App ">
      <DataProvider>
        <Suspense fallback={<div>Đang tải...</div>}>
          <Routes>
            {/* Public */}
            {publicRoutes.map((route, index) => (
              <Route key={index} path={route.path} element={route.element} />
            ))}

            {/* Private */}
            {privateRoutes.map((route, index) => (
              <Route
                key={index}
                path={route.path}
                element={<PrivateRoute>{route.element}</PrivateRoute>}
              />
            ))}

            {/* Default */}
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </Suspense>
      </DataProvider>
    </div>
  );
}

export default App;
