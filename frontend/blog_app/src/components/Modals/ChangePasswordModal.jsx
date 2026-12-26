import { Button, Input, Label, Modal, Surface, toast } from "@heroui/react";
import { useState } from "react";

import { changePasswordSchema } from "../../schemas/changePasswordSchema";
import { useAuthStore } from "../../store/useAuthStore";

const ChangePasswordModal = ({
  icon,
  headerTitle,
  user,
  isOpen,
  onOpenChange,
}) => {
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { changePassword, loadUser } = useAuthStore();
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleOpenChange = (open) => {
    if (!open) {
      setPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setErrors({});
    }
    onOpenChange(open);
  };

  const handleSubmit = async (e, close) => {
    e?.preventDefault?.();

    const datos = {
      password,
      newPassword,
      confirmPassword,
    };
    if (user?.hasPassword && !password.trim()) {
      setErrors({ password: ["La contraseña actual es obligatoria"] });
      return;
    }
    const result = changePasswordSchema.safeParse(datos);
    if (!result.success) {
      setErrors(result.error.flatten().fieldErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const promise = changePassword(password, newPassword, confirmPassword);
      toast.promise(promise, {
        loading: user?.hasPassword
          ? "Changing password..."
          : "Creating Password",
        success: user?.hasPassword
          ? "Password changed successfully!"
          : "Password created successfully!",
        error: (err) => err.message,
      });
      await promise;
      await loadUser();
      close();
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
    <Modal.Backdrop isOpen={isOpen} onOpenChange={handleOpenChange}>
      <Modal.Container placement="auto">
        <Modal.Dialog className="max-w-md sm:max-w-xl">
          {({ close }) => (
            <>
              <Modal.CloseTrigger />
              <Modal.Header>
                <div className="flex gap-4 items-center">
                  <Modal.Icon className="bg-accent-soft text-accent-soft-foreground">
                    {icon}
                  </Modal.Icon>
                  <Modal.Heading className="text-xl">
                    {headerTitle}
                  </Modal.Heading>
                </div>
                <p className="mt-1.5 text-sm leading-5 text-muted text-justify">
                  {user?.hasPassword
                    ? "Por favor, introduzca la contraseña anterior y luego la nueva y confirmela"
                    : "Introduzca la nueva contraseña y luego confirmela"}
                </p>
              </Modal.Header>
              <Modal.Body>
                <Surface variant="default">
                  <form
                    onSubmit={(e) => handleSubmit(e, close)}
                    noValidate
                    className="flex flex-col gap-4"
                  >
                    {/* Last Password */}
                    {user?.hasPassword && (
                      <div className="flex items-center gap-2">
                        <Label className="gap-2 w-40 shrink-0 flex">
                          Last Password
                        </Label>
                        <Input
                          type="password"
                          value={password}
                          autoComplete="current-password"
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          placeholder="Enter the last password"
                          className="inputs-rounded min-w-0 flex-1 button-without-border"
                        />
                        {errors.password?.[0] && (
                          <p className="text-sm text-red-500">
                            {errors.password[0]}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <Label className="w-40 shrink-0 gap-2 flex">
                        New Password <span className="text-red-500">*</span>
                      </Label>
                      <div className="w-full flex flex-col gap-y-2">
                        <Input
                          type="password"
                          value={newPassword}
                          autoComplete="new-password"
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                          placeholder="Enter the new password"
                          className="inputs-rounded min-w-0 flex-1 button-without-border"
                        />
                        {newPasswordTooShort && (
                          <p className="text-sm text-red-500">
                            La contraseña debe tener al menos 6 caracteres
                          </p>
                        )}
                        
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Label className="flex w-40 shrink-0 gap-2">
                        Confirm Password{" "}
                        <span className=" text-red-500">*</span>
                      </Label>
                      <div className="w-full flex flex-col gap-y-2">
                        <Input
                          type="password"
                          autoComplete="confirm-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                          placeholder="Confirm the password"
                          className="inputs-rounded min-w-0 flex-1 button-without-border"
                        />
                        {passwordsMismatch && (
                          <p className="text-sm text-red-500">
                            Las contraseñas no coinciden
                          </p>
                        )}
                        
                      </div>
                    </div>
                  </form>
                </Surface>
              </Modal.Body>
              <Modal.Footer className="flex justify-center">
                <div className="flex w-full max-w-sm gap-4">
                  <Button
                    slot="close"
                    variant="secondary"
                    className="flex-1"
                    isDisabled={loading}
                  >
                    Cancel
                  </Button>

                  <Button
                    onPress={() => handleSubmit(null, close)}
                    isDisabled={loading || passwordsMismatch || newPasswordTooShort || !confirmPassword || !newPassword}
                    className="flex-1"
                  >
                    <span>
                      {user?.hasPassword
                        ? "Change Password"
                        : "Create Password"}
                    </span>
                  </Button>
                </div>
              </Modal.Footer>
            </>
          )}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
};

export default ChangePasswordModal;
