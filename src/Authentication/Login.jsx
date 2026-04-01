import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [employeeInfo, setEmployeeInfo] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const checkUserResponse = await fetch(
        `https://apps.htmp.vn:444/api/resource/HCNS - QL Nhan su/?filters=[["ma_nv","=","${username}"]]`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }
      );

      if (!checkUserResponse.ok) {
        toast.error("Không lấy được thông tin người dùng!");
        return;
      }

      const userData = await checkUserResponse.json();

      if (userData.data.length === 0) {
        toast.error("Tài khoản không tồn tại!");
        return;
      }

      const response = await fetch(
        "https://apps.htmp.vn:444/api/method/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            usr: username,
            pwd: password,
          }),
          credentials: "include",
        }
      );

      if (response.ok) {
        localStorage.setItem("user", username);
        await fetchEmployeeInfo(username);
        navigate("/");
      } else {
        const errorData = await response.json();

        if (errorData.message.includes("Invalid login credentials")) {
          toast.error("Sai mật khẩu!");
        } else {
          toast.error("Đăng nhập thất bại!");
        }
      }
    } catch (error) {
      toast.error("Đăng nhập thất bại, vui lòng thử lại !");
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      handleLogin();
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const fetchEmployeeInfo = async (username) => {
    try {
      const response = await fetch(
        `https://apps.htmp.vn:444/api/resource/HCNS - QL Nhan su?filters=[["ma_nv","=","${username}"]]&fields=["ma_nv","ho_va_ten","chuc_danh","bo_phan","phong_ban","dien_thoai"]`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include", 
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.data.length > 0) {
          const employee = data.data[0];

          const roleResponse = await fetch(
            `https://apps.htmp.vn:444/api/method/ql_cong_viec_htmp.api.getuserinfo.getuserinfo`,
            {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
              },
              credentials: "include", // Đảm bảo cookie được gửi cùng yêu cầu
            }
          );

          if (roleResponse.ok) {
            const roleData = await roleResponse.json();

            localStorage.setItem(
              "employee",
              JSON.stringify({
                ma_nv: employee.ma_nv,
                ho_va_ten: employee.ho_va_ten,
                dien_thoai: employee.dien_thoai,
                bo_phan: employee.bo_phan,
                chuc_danh: employee.chuc_danh,
                phong_ban: employee.phong_ban,
                roles: roleData.message.roles, // Giả sử roles nằm trong trường roles của response
              })
            );
          } else {
            toast.error("Không lấy được thông tin roles");
          }
        } else {
          toast.error("Không tìm thấy nhân viên");
        }
      }
    } catch (error) {
      toast.error("Không tìm thấy nhân viên, vui lòng thử lại");
      console.log("error", error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
        <div className="flex justify-center items-center gap-2">
          <img src="/logo.jpg" className="h-16"></img>
          <span className="font-bold text-xl text-orange-600">
            Thông tin đăng nhập
          </span>
        </div>
        <form onSubmit={(e) => e.preventDefault()}>
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="username"
            >
              Tài khoản
            </label>
            <input
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              id="username"
              type="text"
              placeholder="Nhập mã nhân viên, vd : HP1234"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
          <div className="mb-6">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="password"
            >
              Mật khẩu
            </label>
            <div className="relative">
              <input
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm leading-5"
                onClick={togglePasswordVisibility}
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <button
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
              type="button"
              onClick={handleLogin}
            >
              Đăng nhập
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
