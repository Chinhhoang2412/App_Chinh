import React, { createContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { transformData } from "../FetchData/transformData";
import { countRunningMachines,countRunningMachinesByFloor } from "../FetchData/Count";

export const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const [khoData, setKhoData] = useState([]);
  const [khacData, setKhacData] = useState([]);
  const [dungMayData, setDungMayData] = useState([]);
  const [dataDM, setDataDM] = useState([]);
  const [keHoach, setKeHoach] = useState([]);
  const [tang1Stats, setTang1Stats] = useState({ running: 0, total: 0 });
  const [tang2Stats, setTang2Stats] = useState({ running: 0, total: 0 });
  const [baoCao, setBaoCao] = useState("");

  const socketRef = useRef(null);
  const socket = io("https://apps.htmp.vn:445", {
    reconnection: true,
    autoConnect: false,
    reconnectionDelay: 1000
  });

  useEffect(() => {
    socket.connect();
    socketRef.current = socket;
    const subscribeAll = () => {
      socket.emit("subscribe", { apiType: "QLGoiKho" });
      socket.emit("subscribe", { apiType: "YeuCauVanDe" });
      socket.emit("subscribe", { apiType: "DataDungMay" });
      socket.emit("subscribe", { apiType: "KeHoachChayMay" });
    };

    socket.on("connect", () => {
      console.log('connect')
      subscribeAll();
    });

    socket.on("data-update", (payload) => {
      if (payload.updates && payload.updates.length > 0) {
        payload.updates.forEach((update) => {
          if (!update.data) return;
          
          switch (update.type) {
            case "QLGoiKho":
              setKhoData(update.data.data);
              break;
            case "YeuCauVanDe":
              setKhacData(update.data.data);
              break;
            case "DataDungMay":
              setDungMayData(update.data.data);
              setDataDM(update.data.data);
              break;
            case "KeHoachChayMay":
              if (update.data && update.data.data) {
                const result = update.data;
                const transformedData = transformData(result);
    
                const { count,total } = countRunningMachines(result.data);
                const { ngay_ke_hoach } = result.data;
    
                const formattedNgayKeHoach = ngay_ke_hoach
                  ? `${ngay_ke_hoach.slice(8, 10)}/${ngay_ke_hoach.slice(5, 7)}/${ngay_ke_hoach.slice(0, 4)}`
                  : "";
    
                const runningMachinesReport = `Ngày ${formattedNgayKeHoach} số máy chạy: ${count} / ${total}`;
    
                setKeHoach(transformedData);
                const stats = countRunningMachinesByFloor(result.data);

                setTang1Stats({
                  running: stats.tang1Running,
                  total: stats.tang1Total,
                });

                setTang2Stats({
                  running: stats.tang2Running,
                  total: stats.tang2Total,
                });
                setBaoCao(runningMachinesReport);
              }
              break;
            default:
              break;
          }
        });
      }
    });

    return () => {
      console.log("Socket disconnected");
      socket.disconnect(); // cleanup
    };
  }, []);


  return (
    <DataContext.Provider
      value={{
        khoData,
        setKhoData,
        khacData,
        setKhacData,
        dungMayData,
        setDungMayData,
        dataDM,
        setDataDM,
        keHoach, 
        setKeHoach,
        tang1Stats,
        tang2Stats,
        baoCao, 
        setBaoCao
      }}
    >
      {children}
    </DataContext.Provider>
  );
};
