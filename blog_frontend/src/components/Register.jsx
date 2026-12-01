import { Avatar, TextField } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";

import { logIn } from "../redux/authActions";
import { useRegisterUserMutation } from "../services/authApi";
import { useReturnAfterAuth } from "./Login";
import PasswordToggle from "./PasswordToggle";

const MAX_AVATAR_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGES = "image/jpeg,image/png,image/gif,image/webp";

const Register = ({ setFormType }) => {
  const [registerUser, { isLoading }] = useRegisterUserMutation();
  const dispatch = useDispatch();
  const returnAfterAuth = useReturnAfterAuth();
  const fileInputRef = useRef(null);

  const [showPassword, setShowPassword] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm({ mode: "onTouched" });

  const avatar = watch("avatar");
  const avatarField = register("avatar", {
    validate: (files) =>
      !files?.[0] ||
      files[0].size <= MAX_AVATAR_SIZE ||
      "Avatar must be smaller than 5 MB",
  });

  useEffect(() => {
    const file = avatar?.[0];
    if (!file) {
      setAvatarPreview(null);
      return undefined;
    }
    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [avatar]);

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) setValue("avatar", [file], { shouldValidate: true });
  };

  const removeAvatar = () => {
    setValue("avatar", null);
    setAvatarPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const openFilePicker = () => fileInputRef.current?.click();

  const onSubmit = async (vals) => {
    const formData = new FormData();
    formData.append("fullName", vals.fullName);
    formData.append("email", vals.email);
    formData.append("password", vals.password);
    if (vals.avatar?.[0]) formData.append("avatar", vals.avatar[0]);

    try {
      const response = await registerUser(formData).unwrap();
      dispatch(logIn(response));
      returnAfterAuth();
    } catch (err) {
      setError("root.serverError", {
        type: "server",
        message:
          err?.data?.message ||
          err?.data?.errors?.[0]?.msg ||
          "Registration failed. Please try again.",
      });
    }
  };

  return (
    <>
      <h1 id="register-title">Create an account</h1>
      <form
        aria-labelledby="register-title"
        className="register-form form-col"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div
          role="button"
          tabIndex={0}
          aria-label={
            avatarPreview ? "Change avatar" : "Upload avatar (optional)"
          }
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openFilePicker();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          onClick={openFilePicker}
          style={{
            border: `2px dashed ${isDragging ? "var(--accent)" : "var(--grey-60)"}`,
            padding: 12,
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            gap: 12,
            cursor: "pointer",
            width: "100%",
          }}
        >
          <Avatar
            src={avatarPreview || ""}
            alt=""
            sx={{ width: 64, height: 64 }}
          />

          <div>
            <p style={{ margin: 0, color: "var(--text-color)" }}>
              {avatarPreview
                ? "Click or drag to change avatar"
                : "Click or drag image here"}
            </p>

            {avatarPreview && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeAvatar();
                }}
                className="btn-primary"
              >
                Remove avatar
              </button>
            )}
          </div>

          <input
            type="file"
            accept={ACCEPTED_IMAGES}
            hidden
            {...avatarField}
            ref={(e) => {
              avatarField.ref(e);
              fileInputRef.current = e;
            }}
          />
        </div>
        {errors.avatar && (
          <p className="login-error-message" role="alert">
            {errors.avatar.message}
          </p>
        )}

        <TextField
          label="Full Name"
          className="field"
          autoComplete="name"
          error={Boolean(errors.fullName)}
          helperText={errors.fullName?.message}
          {...register("fullName", {
            required: "Enter your name",
            minLength: { value: 3, message: "At least 3 characters" },
            maxLength: { value: 60, message: "At most 60 characters" },
          })}
        />

        <TextField
          label="E-Mail"
          className="field"
          type="email"
          autoComplete="email"
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
          {...register("email", {
            required: "Enter your e-mail",
            pattern: {
              value: /^\S+@\S+\.\S+$/,
              message: "Enter a valid e-mail",
            },
          })}
        />

        <TextField
          label="Password"
          className="field"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          error={Boolean(errors.password)}
          helperText={errors.password?.message || "At least 8 characters"}
          {...register("password", {
            required: "Enter a password",
            minLength: { value: 8, message: "At least 8 characters" },
            maxLength: { value: 128, message: "At most 128 characters" },
          })}
          InputProps={{
            endAdornment: (
              <PasswordToggle
                visible={showPassword}
                onToggle={() => setShowPassword((prev) => !prev)}
              />
            ),
          }}
        />

        {errors.root?.serverError && (
          <div className="login-error-message" role="alert">
            {errors.root.serverError.message}
          </div>
        )}

        <button
          className="action-btn-yellow"
          type="submit"
          disabled={isLoading}
        >
          {isLoading ? "Creating account..." : "Sign Up"}
        </button>
      </form>

      <p className="sign-up-button">
        Have an account?
        <button
          type="button"
          className="switch-form"
          onClick={() => setFormType("login")}
        >
          Login
        </button>
      </p>
    </>
  );
};

export default Register;
