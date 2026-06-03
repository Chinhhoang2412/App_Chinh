import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const MainLayout = () => {
  const navLinkClass = ({ isActive }) =>
    isActive
      ? 'px-4 py-2 bg-blue-600 text-white rounded-md font-bold shadow-md transition-all'
      : 'px-4 py-2 text-gray-600 hover:bg-gray-100 hover:text-blue-600 rounded-md font-medium transition-all';

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🏭</span>
              <h1 className="text-xl font-black text-blue-800 tracking-tight">
                FLOW<span className="text-orange-500">APP</span>
              </h1>
            </div>

            <div className="flex gap-2">
              <NavLink to="/dat-com" className={navLinkClass}>
                Đặt Cơm
              </NavLink>
              <NavLink to="/thuc-don" className={navLinkClass}>
                Lên Thực Đơn
              </NavLink>
              <NavLink to="/danh-sach-dat-com" className={navLinkClass}>
                Danh Sách
              </NavLink>
            </div>
          </div>
        </div>
      </nav>

      <main className="py-8">
        <div className="max-w-6xl mx-auto px-4">
          <Outlet />
        </div>
      </main>

      <footer className="py-6 text-center text-gray-400 text-sm">
        &copy; {new Date().getFullYear()} FLOW APP - Hệ thống quản lý sản xuất
      </footer>
    </div>
  );
};

export default MainLayout;
