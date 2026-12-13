export const productValidation = {
  name: {
    required: "Product name is required",
    validate: (value) =>
      value.trim().length > 0 || "Product name cannot be empty",
  },

  shortDescription: {
    required: "Short description is required",
    validate: (value) =>
      value.trim().length >= 10 ||
      "Short description must contain at least 10 characters",
  },

  description: {
    required: "Product description is required",
    validate: (value) =>
      value.trim().length >= 20 ||
      "Description must contain at least 20 characters",
  },

  price: {
    required: "Price is required",
    valueAsNumber: true,
    validate: (value) =>
      (Number.isFinite(value) && value > 0) ||
      "Price must be greater than zero",
  },

  discountPrice: {
    validate: (value, formValues) => {
      if (value === "" || value == null) return true;

      const discountPrice = Number(value);
      const price = Number(formValues.price);

      if (!Number.isFinite(discountPrice) || discountPrice < 0) {
        return "Discount price must be a non-negative number";
      }

      return (
        discountPrice < price ||
        "Discount price must be less than the original price"
      );
    },
  },

  stock: {
    required: "Stock quantity is required",
    valueAsNumber: true,
    validate: (value) =>
      (Number.isInteger(value) && value >= 0) ||
      "Stock must be a non-negative whole number",
  },

  category: {
    required: "Category is required",
  },

  images: {
    validate: (images) => {
      if (!images?.length) {
        return "Please upload at least one product image";
      }

      if (images.length > 5) {
        return "You can upload a maximum of 5 images";
      }

      return true;
    },
  },
};