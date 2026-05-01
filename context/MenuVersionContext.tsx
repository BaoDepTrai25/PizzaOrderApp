import { createContext, useContext } from "react";

export const MenuVersionContext = createContext(0);
export const useMenuVersion = () => useContext(MenuVersionContext);
