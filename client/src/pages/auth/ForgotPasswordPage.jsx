import { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { KeyRound } from "lucide-react";
import { forgotPassword } from "../../store/slices/authSlice.js"
import { Loader } from "lucide-react";


const ForgotPasswordPage = () => {
  
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");
  const {isRequestingForToken} = useSelector((state) => state.auth);

  const dispatch = useDispatch()
  const handleSubmit = async (e) => {
      e.preventDefault();
    if(!email){
      setError("Email is required");
      return; 
    }

     if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Email is Invalid")
      return;
    }
  
     setError("");
 
      try {
        await dispatch(forgotPassword({email})).unwrap();
        setIsSubmitted(true);
      } catch (error) {
        setError(error || "Failed ti send reset link. Please try again.")
      }
  }

 if (isSubmitted) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white shadow-lg rounded-lg p-8 text-center w-[400px]">
        <h2 className="text-2xl font-bold mb-4 text-green-600">
          Email Sent ✅
        </h2>
        <p className="text-gray-600 mb-6">
          We’ve sent a password reset link to:
        </p>
        <p className="font-semibold mb-6">{email}</p>

        <Link
          to="/login"
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Back to Login
        </Link>
      </div>
    </div>
  );
}


  return <>
  
  <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* //Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-8 bg-blue-500 rounded-full mb-4">
            <KeyRound className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">Forgot Password?</h1>
          <p className="text-slate-600 mt-2">
            Enter your email address and we'll send you a link to reset your password
          </p>
        </div>

        {/* Login Form */}

        <div>
          <form onSubmit={handleSubmit} className="space-y-6 bg-white p-10">
            {
              error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )
            }


            <div>
              <label className="label">Email Address</label>
              <input type="email" name="email" value={email} onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("")
              }}
                className={`input ${error ? "input-error" : ""}`}
                placeholder="Enter your email"
                disabled={isRequestingForToken}
              />
              {
                error && (
                  <p className="text-sm text-red-600 mt-1">{error}</p>
                )
              }
            </div>


            {/* Submit Button */}

            <button type="submit" disabled={isRequestingForToken}
              className="w-full btn-primary disabled:opacity-50
    disabled:cursor-not-allowed"
            >
              {
                isRequestingForToken ? (
                  <div className="flex justify-center items-center">
                    <Loader className="animate-spin -ml-1 mr-3 w-5 text-white" />
                    Sending....
                  </div>)
                  : (
                    "Send Reset Link"
                  )
              }
            </button>

          </form>

         <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
                Remember your password? <Link to={"/login"} 
                className="text-blue-600 hover:text-blue-500 font-medium"
                >Sign in</Link>
            </p>
         </div>

        </div>

      </div>
    </div>
  </>;
};

export default ForgotPasswordPage;
