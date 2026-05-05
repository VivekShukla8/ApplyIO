import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:4000";

const useSocket = (userId) => {
  const socketRef = useRef(null);

  useEffect(() => {
    // Only connect if userId exists (user is logged in)
    if (!userId) {
      return;
    }

    // Create socket connection
    const socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    // Join the user's private room
    socket.on("connect", () => {
      console.log(`Socket connected: ${socket.id}`);
      socket.emit("join", userId);
    });

    // Cleanup on unmount or userId change
    return () => {
      if (socket) {
        socket.disconnect();
        console.log("Socket disconnected");
      }
    };
  }, [userId]);

  return socketRef;
};

export default useSocket;
