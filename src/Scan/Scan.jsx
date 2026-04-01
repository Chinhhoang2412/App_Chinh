import React, { useState, useEffect, useRef } from "react";
import QrScanner from "qr-scanner"; // Import qr-scanner library

const Scan = () => {
  const [result, setResult] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef(null); // Refs for the video element

  useEffect(() => {
    let qrScanner = null;

    if (isScanning && videoRef.current) {
      qrScanner = new QrScanner(videoRef.current, (decodedText) => {
        setResult(decodedText); // Lưu kết quả quét vào state
        setIsScanning(false); // Dừng quét sau khi mã QR được quét thành công
        qrScanner.stop(); // Dừng camera khi có kết quả
      });

      qrScanner.start(); // Bắt đầu quét

      return () => {
        if (qrScanner) {
          qrScanner.stop(); // Dừng quét khi component unmount hoặc khi isScanning đổi thành false
        }
      };
    }
  }, [isScanning]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <h1 className="text-2xl font-bold mb-4">Quét Mã QR</h1>

      {/* Ô input hiển thị kết quả mã QR */}
      <input
        type="text"
        value={result}
        readOnly
        placeholder="Kết quả mã QR"
        className="w-full max-w-lg p-2 mb-4 border rounded"
      />

      {!isScanning && (
        <button
          onClick={() => setIsScanning(true)}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg shadow hover:bg-blue-600"
        >
          Mở Camera
        </button>
      )}

      {isScanning && (
        <div className="mt-4 w-full max-w-lg">
          <video
            ref={videoRef}
            className="w-full max-w-lg"
            style={{ height: "auto" }}
            onClick={() => setIsScanning(false)} // Dừng camera khi click vào video
          ></video>

          <button
            onClick={() => setIsScanning(false)}
            className="px-4 py-2 mt-4 bg-red-500 text-white rounded-lg shadow hover:bg-red-600"
          >
            Đóng Camera
          </button>
        </div>
      )}

      <p className="mt-4 text-lg">
        Mã đã quét: <span className="font-bold">{result || "Chưa có mã nào"}</span>
      </p>
    </div>
  );
};

export default Scan;
