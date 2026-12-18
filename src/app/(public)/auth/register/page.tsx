import { PageContainer } from "@/components/shared/page-container"
import { AuthForm } from "@/components/auth/auth-form"

export default function RegisterPage() {
  return <PageContainer className="flex flex-1 items-center justify-center py-12"><AuthForm mode="register" /></PageContainer>
}
