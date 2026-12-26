import { Card, Button, Spinner, toast } from "@heroui/react";
import Logo from "../../assets/logo.png";
import LogoDark from "../../assets/logo_oscuro.png";
import { useState } from "react";
import { Key, PaperPlane, ShieldKeyhole } from "@gravity-ui/icons";
import { useTheme } from "../../store/useThemeStore";
import Image from "../../components/Image";
import Input from "../../components/Inputs/Input";
import { useAuthStore } from "../../store/useAuthStore";
import { Link, useNavigate, useParams } from "react-router-dom";

const ResetPassword = () => {
  const [loading, setLoading] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const { theme } = useTheme();
  const { resetPassword } = useAuthStore();

  const { token } = useParams();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    try {
      const promise = resetPassword(token, newPassword, confirmPassword);
      toast.promise(promise, {
        loading: "Restableciendo contraseña...",
        success: "Contraseña restablecida satisfactoriamente",
        error: (err) => err.message,
      });
      await promise;
      navigate("/login");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const passwordsMismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;

  const newPasswordTooShort = newPassword.length > 0 && newPassword.length < 6;

  return (
    <>
      <div className="flex min-h-screen items-center justify-center bg-[#faf7f4] dark:bg-zinc-900">
        <Card
          variant="transparent"
          className="relative flex w-full max-w-md bg-transparent shadow-none"
        >
          <div>
            <Image
              src={theme === "light" ? Logo : LogoDark}
              alt="Logo"
              className="my-4 h-37.5 w-[37.5] mx-auto"
            />
            <Card.Header className="flex gap-y-3 mb-2">
              <Card.Title className="text-2xl text-gray-600 font-semibold dark:text-gray-200">
                Create a new password
              </Card.Title>

              <p className="text-md flex text-justify text-gray-500">
                Enter a new password and confirm it again, the password should
                be at least 6 characters.
              </p>
            </Card.Header>
            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
              {/* New Password */}
              <label className="flex flex-col gap-2 text-sm font-medium text-gray-600">
                <div className="flex gap-1 dark:text-gray-200">
                  New Password
                  <span className="text-red-500">*</span>
                </div>
                <div>
                  <div className="relative">
                    <Key className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                      }}
                      required
                      placeholder="Type a new password"
                      className={`w-full rounded-full py-3.5 pl-11 pr-4 text-md outline-none placeholder:text-gray-400 focus:ring-0
                    ${theme === "light" ? "bg-white border border-gray-200 text-gray-700" : "bg-zinc-900 border border-zinc-700 text-gray-100"}`}
                    />
                  </div>
                </div>
                <div className="h-5">
                  {newPasswordTooShort && (
                    <p className="text-sm text-red-500">
                      La contraseña debe tener al menos 6 caracteres
                    </p>
                  )}
                </div>
              </label>
              {/* Confirm Password */}
              <label className="flex flex-col gap-2 text-sm font-medium text-gray-600">
                <div className="flex gap-1 dark:text-gray-200">
                  Confirm Password
                  <span className="text-red-500">*</span>
                </div>
                <div>
                  <div className="relative">
                    <ShieldKeyhole className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                      }}
                      required
                      placeholder="Type the confirmation"
                      className={`w-full rounded-full py-3.5 pl-11 pr-4 text-md outline-none placeholder:text-gray-400 focus:ring-0
                    ${theme === "light" ? "bg-white border border-gray-200 text-gray-700" : "bg-zinc-900 border border-zinc-700 text-gray-100"}`}
                    />
                  </div>
                </div>
                <div className="h-5">
                  {passwordsMismatch && (
                    <p className="text-sm text-red-500">
                      Las contraseñas no coinciden
                    </p>
                  )}
                </div>
              </label>
              <Card.Footer className="mt-1 flex flex-col gap-2">
                <Button
                  className="w-full h-12 mt-4"
                  isDisabled={
                    loading ||
                    passwordsMismatch ||
                    newPasswordTooShort ||
                    !confirmPassword ||
                    !newPassword
                  }
                  type="submit"
                >
                  {loading ? (
                    <>
                      <Spinner color="current" size="sm" />
                      <span>Changing...</span>
                    </>
                  ) : (
                    <div className="flex gap-2">
                      <PaperPlane />
                      <span>Change</span>
                    </div>
                  )}
                </Button>
                <Link to="/forgot-password">
                  <p className="text-md text-gray-300 cursor-pointer">
                    Forgot your password?
                  </p>
                </Link>
              </Card.Footer>
            </form>
          </div>
        </Card>
      </div>
    </>
  );
};

export default ResetPassword;
