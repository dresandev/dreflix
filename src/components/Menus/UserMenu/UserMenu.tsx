"use client"

import Link from "next/link"
import { isMobile } from "~/utils/is-mobile"
import { useSession } from "~/components/Providers/SessionProvider"
import { Avatar } from "~/components/Ui/Avatar"
import { Button } from "~/components/Ui/Button"
import { Skeleton } from "~/components/Ui/Skeleton"
import { CaretDown, Heart } from "~/components/Svg"
import { LoginLink } from "./LoginLink"
import { MenuWrapper } from "../MenuWrapper"
import { LogoutButton } from "./LogoutButton"
import styles from "./UserMenu.module.css"

export const UserMenu = () => {
  const { status, user } = useSession()

  if (status === "loading") {
    return <Skeleton className={styles.placeholder} aria-hidden />
  }

  if (!user) return <LoginLink />

  const avatarAlt = "User Avatar"

  return (
    <MenuWrapper
      trigger={(
        <Button
          className={styles.menuTrigger}
          variant="square"
          size="header"
        >
          <Avatar src={user.avatarUrl} alt={avatarAlt} />
          <CaretDown />
        </Button>
      )}
      disableToggleBodyOverflow={!isMobile(navigator.userAgent)}
      label="User"
      classNames={{
        wrapper: styles.wrapper,
        content: styles.content,
      }}
    >
      <div className={styles.header}>
        <Avatar
          src={user.avatarUrl}
          alt={avatarAlt}
          size={54}
        />
        <span className={styles.name}>{user.name}</span>
      </div>

      <div className={styles.mainOptions}>
        <Button
          className={styles.optionBtn}
          variant="square"
          hoverVariant="secondary"
          asChild
        >
          <Link href="/favorites">
            <Heart filled /> Favorites
          </Link>
        </Button>
      </div>

      <LogoutButton className={styles.optionBtn} />
    </MenuWrapper>
  )
}
