import { PageContainer } from "@/components/shared/page-container"
import { AuthForm } from "@/components/auth/auth-form"

export default function ForgotPasswordPage() {
  return <PageContainer className="flex flex-1 items-center justify-center py-12"><AuthForm mode="forgot" /></PageContainer>
}
