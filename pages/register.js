import React, { useState } from 'react';
import Head from 'next/head';
import LoginWithGoogle from './components/loginWithGoogle';
import { useRouter } from 'next/router';

const RegisterPage = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); // เพิ่ม confirmPassword
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const router = useRouter();

  const handleRegister = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    // ตรวจสอบว่ารหัสผ่านและ confirmPassword ตรงกันหรือไม่
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please try again.');
      return;
    }

    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error || 'An error occurred during registration.');
        return;
      }

      setSuccessMessage('Registration successful! You can now log in.');
      setUsername('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      router.push('./login');
    } catch (error) {
      setErrorMessage('Failed to connect to the server.');
      console.error('Error during registration:', error);
    }
  };

  return (
    <>
      <div className="relative bg-gray-100 font-kimchi h-screen">
        <button
          onClick={() => router.push('./home')}
          className="w-28 h-10 border-2 border-black rounded-md absolute top-5 left-5"
        >
          Back to home
        </button>
        <div className="flex justify-center items-center h-full">
          <Head>
            <title>Register Page</title>
          </Head>
          <div className="bg-white p-8 rounded-lg shadow-md w-96">
            <h1 className="text-4xl font-bold text-center mb-6">
              Register for ARTBANBAN
            </h1>

            {errorMessage && (
              <p className="text-red-500 mb-4 text-center">{errorMessage}</p>
            )}
            {successMessage && (
              <p className="text-green-500 mb-4 text-center">
                {successMessage}
              </p>
            )}
            <LoginWithGoogle type="Register" />
            <form onSubmit={handleRegister} className="flex flex-col">
              <input
                type="text"
                placeholder="Username"
                className="border-2 border-gray-300 p-2 mb-3 text-lg rounded-md"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <input
                type="email"
                placeholder="Email"
                className="border-2 border-gray-300 p-2 mb-3 text-lg rounded-md"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Password"
                className="border-2 border-gray-300 p-2 mb-3 text-lg rounded-md"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Confirm Password"
                className="border-2 border-gray-300 p-2 mb-3 text-lg rounded-md"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => {
                  router.push('./login');
                }}
                className="text-md ml-1 text-purple-600 underline justify-start flex"
              >
                Already have an account
              </button>
              <button
                type="submit"
                className="bg-blue-500 text-white p-2 text-lg rounded-md hover:bg-blue-600 mt-2"
              >
                Register
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default RegisterPage;
