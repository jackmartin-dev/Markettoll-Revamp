import React, { useContext, useEffect } from "react";
import LoginForm from "../../components/Auth/LoginForm";
import { AuthContext } from "../../context/authContext";

const LoginPage = () => {
  const {setVerificationStatus}=useContext(AuthContext)
  useEffect(() => {
    setVerificationStatus({
      email: false,
      phone: false,
    });
  }, []);


  return (
    <LoginForm />
  );
};

export default LoginPage;
