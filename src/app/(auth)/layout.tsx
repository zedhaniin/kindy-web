import { AuthSplitShell } from "@/components/auth/AuthSplitShell";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthSplitShell>{children}</AuthSplitShell>;
}
