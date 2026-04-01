import { useEffect, useRef, useState } from "react";

const TestCam = () => {
  const videoRef = useRef(null);
  const [error, setError] = useState("");

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError("Không thể mở camera: " + err.message);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-2">Mở Máy Ảnh</h2>
      <video ref={videoRef} autoPlay playsInline className="w-full max-w-md border rounded shadow" />
      <button onClick={startCamera} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded">
        Mở máy ảnh
      </button>
      {error && <p className="text-red-500 mt-2">{error}</p>}
    </div>
  );
};

export default TestCam;
