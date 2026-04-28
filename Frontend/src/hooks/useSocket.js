// hooks/useSocket.js
import { useContext } from "react";
import { SocketContext } from "../context/SocketContext";

export function useSocket() {
  return useContext(SocketContext); // returns null if not logged in — handle that in components
}
