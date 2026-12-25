import { Card, Button, Spinner, toast } from "@heroui/react";
import Logo from "./../assets/logo.png";
import LogoDark from "./../assets/logo_oscuro.png";
import { useState } from "react";
import { CircleCheckFill, Envelope, PaperPlane } from "@gravity-ui/icons";
import { useTheme } from "../store/useThemeStore";
import Image from "../components/Image";
import Input from "./Inputs/Input";
import { Link } from "react-router-dom";
import { validateField } from "../utils";
import { useAuthStore } from "../store/useAuthStore";
//import { useAuthStore } from "../store/useAuthStore";
//import { toast } from "@heroui/react";

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [sent, setSent] = useState(false);

  //const navigate = useNavigate();

  const { theme } = useTheme();
  const { forgotPassword } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {
      email: validateField("email", email),
    };
    setErrors(newErrors);
    setTouched({ email: true });
    if (Object.values(newErrors).some(Boolean)) return;

    setLoading(true);
    try {
      const promise = forgotPassword(email);
      toast.promise(promise, {
        loading: "Enviando mensaje...",
        success: "Mensaje enviado satisfactoriamente",
        error: (err) => err.message,
      });
      await promise;
      setSent(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex min-h-screen items-center justify-center bg-[#faf7f4] dark:bg-zinc-900">
        <Card
          variant="transparent"
          className="relative flex w-full max-w-md bg-transparent shadow-none"
        >
          {sent ? (
            <div className="text-center flex flex-col items-center gap-y-5">
              <CircleCheckFill className="w-40 h-40 mx-auto bg-amber-400 rounded-full"/>
              <h1 className="text-4xl text-amber-300 font-bold">Check your inbox!!</h1>
              <p className="text-lg text-muted">If an account exists with that email, we sent you a link to reset your password. It may take a few minutes; check your spam folder too.</p>
              <p className="text-xl">Click 
                <Link to="/login"><span className="text-amber-300 cursor-pointer ml-1">here</span> </Link>               
                to go back to Login
              </p>
            </div>
          ) : (
            <div>
              <Image
                src={theme === "light" ? Logo : LogoDark}
                alt="Logo"
                className="my-4 h-37.5 w-[37.5] mx-auto"
              />
              <Card.Header className="flex gap-y-3 mb-2">
                <Card.Title className="text-2xl text-gray-600 font-semibold dark:text-gray-200">
                  Enter your email
                </Card.Title>

                <p className="text-md flex text-justify text-gray-500">
                  Enter the email you used to create your account. If an account
                  exists with that email, we'll send you a link to reset your
                  password.
                </p>
              </Card.Header>
              <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                {/* Email */}
                <label className="flex flex-col gap-2 text-sm font-medium text-gray-600">
                  <div className="flex gap-1 dark:text-gray-200">
                    Email
                    <span className="text-red-500">*</span>
                  </div>
                  <div>
                    <div className="relative">
                      <Envelope className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
                      <Input
                        type="email"
                        value={email}
                        onBlur={() => {
                          setTouched((t) => ({ ...t, email: true }));
                          setErrors((er) => ({
                            ...er,
                            email: validateField("email", email),
                          }));
                        }}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (touched.email)
                            setErrors((er) => ({
                              ...er,
                              email: validateField("email", e.target.value),
                            }));
                        }}
                        required
                        placeholder="Your email"
                        className={`w-full rounded-full py-3.5 pl-11 pr-4 text-md outline-none placeholder:text-gray-400 focus:ring-0
                    ${theme === "light" ? "bg-white border border-gray-200 text-gray-700" : "bg-zinc-900 border border-zinc-700 text-gray-100"}`}
                      />
                    </div>
                  </div>
                  {touched.email && errors.email && (
                    <p className="text-md ml-3 text-red-500">{errors.email}</p>
                  )}
                </label>
                <Card.Footer className="mt-1 flex flex-col gap-2">
                  <Button
                    className="w-full h-12 mt-4"
                    isDisabled={loading || !email || errors.email}
                    type="submit"
                  >
                    {loading ? (
                      <>
                        <Spinner color="current" size="sm" />
                        <PaperPlane />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <div className="flex gap-2">
                        <PaperPlane />
                        <span>Send</span>
                      </div>
                    )}
                  </Button>
                </Card.Footer>
              </form>
            </div>
          )}
        </Card>
      </div>
    </>
  );
};

export default ForgotPassword;
