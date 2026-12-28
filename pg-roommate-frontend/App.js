import React, { useEffect } from "react";
import { Platform } from "react-native";
import AppNavigator from "./navigation/AppNavigator";

export default function App() {

  useEffect(() => {
    if (Platform.OS === "web") {
      const style = document.createElement("style");

      style.innerHTML = `
        input::-ms-reveal,
        input::-ms-clear {
          display: none !important;
        }
      `;

      document.head.appendChild(style);

      return () => {
        document.head.removeChild(style);
      };
    }
  }, []);

  return <AppNavigator />;
}