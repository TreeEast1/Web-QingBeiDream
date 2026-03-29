"use server";

import { isRedirectError } from "next/dist/client/components/redirect-error";

import { signIn, signOut } from "@/lib/auth";

export type AuthActionState = {
  success: boolean;
  message: string;
};

export async function authenticate(_: AuthActionState, formData: FormData): Promise<AuthActionState> {
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirectTo: "/dashboard",
    });

    return { success: true, message: "登录成功，正在跳转。" };
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    return { success: false, message: "账号或密码错误，请重新输入。" };
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/login" });
}
