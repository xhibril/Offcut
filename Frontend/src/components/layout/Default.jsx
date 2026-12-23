import Notification from "../ui/Notification"
import { Outlet } from "react-router-dom";
import { useEffect } from "react";
export default function Default({small}){

      useEffect(() => {
    document.documentElement.style.fontSize = small
      ? "clamp(14px, 0.83333vw, 18px)"
      : "clamp(16px, 0.83333vw, 18px)";
  }, [small]);

    return (
        <>
        <Notification/>
          <Outlet /> 
          </>
    )
}









