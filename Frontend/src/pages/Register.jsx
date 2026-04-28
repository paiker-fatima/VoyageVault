import { useState } from "react";
import axiosInstance from "../api/axiosInstance";
import { useNavigate } from "react-router-dom";
import Card from "../ui-components/Card";
import InputField from "../ui-components/InputField";
import Btn from "../ui-components/Btn";
import { useAuth } from "../hooks/useAuth";

function Register() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [isRegister, setIsRegister] = useState(true);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (isRegister) {
        await axiosInstance.post("/auth/register", {
          username,
          email,
          password,
        });
        setIsRegister(false);
        setSuccess(true);
      } else {
        const { data } = await axiosInstance.post("/auth/login", {
          email,
          password,
        });
        login(data.user, data.token);
        setSuccess(true);
        navigate("/home");
      }
    } catch (error) {
      setError(error.response?.data?.message || "Authentication failed");
    }
  };

  return (
    <div className="min-h-screen bg-orange-50/50 flex flex-col items-center justify-center">
      <h1 className="text-[30px] font-bold text-center text-orange-400">
        USER {isRegister ? "Register" : "Login"}
      </h1>
      <Card className="p-6 mt-4 w-full max-w-md">
        {error && (
          <p className="text-sm text-red-400 bg-red-50 rounded-xl px-4 py-2.5 mb-5 border border-red-100">
            {error}
          </p>
        )}
        {success && (
          <p className="text-sm text-green-600 bg-green-50 rounded-xl px-4 py-2.5 mb-5 border border-green-100">
            {isRegister
              ? "User registered successfully!"
              : "Logged in successfully!"}
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex-flex-col overflow-auto">
          <label
            htmlFor="email"
            className="text-[15px] font-medium text-stone-300"
          >
            Email:
          </label>
          <InputField
            type="email"
            placeholder="Email here"
            name="email"
            id="email"
            onChange={(e) => {
              setEmail(e.target.value);
            }}
          />
          <br />
          {isRegister && (
            <>
              <label
                htmlFor="Username"
                className="text-[15px] font-medium text-stone-300"
              >
                Username:
              </label>
              <InputField
                type="text"
                placeholder="Username here"
                name="Username"
                id="Username"
                onChange={(e) => {
                  setUsername(e.target.value);
                }}
              />
              <br />
            </>
          )}
          <label
            htmlFor="password"
            className="text-[15px] font-medium text-stone-300"
          >
            Password:
          </label>
          <InputField
            type="password"
            placeholder="Password here"
            name="password"
            onChange={(e) => {
              setPassword(e.target.value);
            }}
            minLength={6}
          />
          <br />
          <Btn type="submit" className="mt-1 text-md justify-center w-full">
            {isRegister ? "Register" : "Login"}
          </Btn>{" "}
        </form>
        <h3 className="text-sm text-center mt-4 text-stone-500">
          Already have an account:{" "}
          <span onClick={() => setIsRegister(!isRegister)} className="text-orange-400 cursor-pointer">
            {isRegister ? "Login" : "Register"}
          </span>
        </h3>
      </Card>
    </div>
  );
}

export default Register;
