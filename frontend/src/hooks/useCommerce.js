import { useContext } from "react";

import CommerceContext from "../context/commerce-context";

const useCommerce = () => {
  const context = useContext(CommerceContext);

  if (!context) {
    throw new Error("useCommerce must be used within a CommerceProvider");
  }

  return context;
};

export default useCommerce;
