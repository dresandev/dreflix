"use client"

import { useTransition } from "react"
import { usePathname, useRouter } from "next/navigation"
import { toast } from "sonner"
import { privateRoutes } from "~/routes"
import { deleteUserSession } from "~/actions/user-actions"
import { useSession } from "~/components/Providers/SessionProvider"
import { DoorExit } from "~/components/Svg"
import { Button } from "~/components/Ui/Button"

interface Props {
  className?: string
}

export const LogoutButton: React.FC<Props> = ({ className }) => {
  const [isPending, startTransition] = useTransition()
  const { clearSession } = useSession()
  const pathname = usePathname()
  const router = useRouter()

  const handleLogOut = () => {
    startTransition(async () => {
      const data = await deleteUserSession()

      if (data?.error) {
        toast.error("Could not sign out, please try again")
        return
      }

      clearSession()

      if (privateRoutes.includes(pathname)) {
        router.replace("/")
      }
    })
  }

  return (
    <Button
      className={className}
      variant="square"
      hoverVariant="secondary"
      disabled={isPending}
      onClick={handleLogOut}
    >
      <DoorExit /> Sign out
    </Button>
  )
}
