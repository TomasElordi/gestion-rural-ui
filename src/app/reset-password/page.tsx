import { Suspense } from "react"
import { ResetPasswordPage } from "@/features/authentication/presentation/pages/reset-password-page"

export const metadata = {
  title: "Restablecer contraseña | Gestión Rural",
  description: "Restablece tu contraseña de Gestión Rural",
}

export default function Page() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <ResetPasswordPage />
    </Suspense>
  )
}
