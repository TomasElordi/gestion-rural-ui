import { Suspense } from "react"
import { LoginPage, LoginLoading } from "@/features/authentication"

export default function Page() {
  return (
    <Suspense fallback={<LoginLoading />}>
      <LoginPage />
    </Suspense>
  )
}
