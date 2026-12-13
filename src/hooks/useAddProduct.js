import { useState } from "react";
import { addProduct } from "../APIS/product.api";

function useAddProduct() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false); 
  const submitProduct = async (payload) => {
    setIsLoading(true);
    setError(null);
    setIsSuccess(false);

    try {
      const response = await addProduct(payload);

      if (response.data?.success === false) {
        throw new Error(
          response.data.message || "Failed to add product",
        );
      }

      setIsSuccess(true);

      return {
        success: true,
        data: response.data,
      };
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Something went wrong. Please try again.";

      setError(message);

      return {
        success: false,
        message,
      };
    } finally {
      setIsLoading(false);
    }
  };

  const resetStatus = () => {
    setError(null);
    setIsSuccess(false);
  };

  return {
    submitProduct,
    isLoading,
    error,
    isSuccess,
    resetStatus,
  };
}

export default useAddProduct;