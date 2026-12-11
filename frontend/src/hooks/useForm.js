import { useState } from "react";

const useForm = (initialValues = {}) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setValues((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((prev) => {
      if (!Object.prototype.hasOwnProperty.call(prev, name)) {
        return prev;
      }

      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleSubmit = (onSubmit) => (e) => {
    e.preventDefault();

    if (typeof onSubmit === "function") {
      onSubmit(values);
    }
  };

  const resetForm = () => {
    setValues({ ...initialValues });
    setErrors({});
  };

  return {
    values,
    setValues,
    errors,
    setErrors,
    handleChange,
    handleSubmit,
    resetForm,
  };
};

export default useForm;