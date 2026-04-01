import React, { useState } from "react";
import Dialog from "./Dialog";
import { toast } from "react-toastify";

const RoleDialog = ({ isOpen, onClose, selectedRole, onSubmit }) => {
  const [employeeCode, setEmployeeCode] = useState("");
  const [action, setAction] = useState("");

  const handleSubmit = () => {
    if (!employeeCode) {
      toast.warning("Vui lòng nhập mã nhân viên");
      return;
    }
    if (!action) {
      toast.warning("Vui lòng nhập hành động");
      return;
    }
    onSubmit({ employeeCode, action });
    setEmployeeCode("");
    setAction("");
  };

  return (
    <Dialog isOpen={isOpen} onClose={onClose}>
      <div className="p-4">
        <h2 className="font-bold text-lg mb-2">Xác nhận {selectedRole?.label}</h2>
        <input
          type="text"
          placeholder="Nhập mã nhân viên"
          value={employeeCode}
          onChange={(e) => setEmployeeCode(e.target.value)}
          className="border p-2 m-2 w-full rounded"
        />
        
        <input
          type="text"
          placeholder="Nhập hành động xử lý"
          value={action}
          onChange={(e) => setAction(e.target.value)}
          className="border p-2 m-2 w-full rounded"
        />

        <div className="flex gap-2 mt-4">
          <button
            className="bg-blue-500 text-white px-3 py-1 rounded"
            onClick={handleSubmit}
          >
            Gửi
          </button>
          <button
            className="bg-gray-300 px-3 py-1 rounded"
            onClick={onClose}
          >
            Hủy
          </button>
        </div>
      </div>
    </Dialog>
  );
};

export default RoleDialog;
