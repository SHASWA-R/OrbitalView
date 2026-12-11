import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';

const getMessage = (error) => {
  if (!error) return null;
  if (typeof error === 'string') return error;
  if (error.message) return error.message;
  if (error.error) return error.error;
  return 'An unexpected error occurred';
};

const ErrorHandler = () => {
  const authError = useSelector((state) => state.auth.error);
  const deptError = useSelector((state) => state.departments.error);
  const projectError = useSelector((state) => state.projects.error);
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const err = authError || deptError || projectError;
    if (err) { setMessage(getMessage(err)); setVisible(true); }
  }, [authError, deptError, projectError]);

  if (!visible || !message) return null;

  return (
    <div className="error-banner-container">
      <span>⚠️</span>
      <span>{message}</span>
      <button className="error-close" onClick={() => setVisible(false)}>✕</button>
    </div>
  );
};

export default ErrorHandler;