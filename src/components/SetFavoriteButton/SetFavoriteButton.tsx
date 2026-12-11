"use client"

import { useTransition } from "react"
import type { Size } from "~/types"
import { setFavoriteMovie } from "~/actions/user-actions"
import { getAuthUrl } from "~/helpers/get-redirect-to"
import { useSession } from "~/components/Providers/SessionProvider"
import { IconButton } from "~/components/IconButton"
import { Heart } from "~/components/Svg"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "~/components/Ui/Tooltip"

interface Props {
  movieId: number
  size?: Size
}

export const SetFavoriteButton: React.FC<Props> = ({
  movieId,
  size = "default",
}) => {
  const { status, isFavorite, setFavorite } = useSession()
  const [isPending, startTransition] = useTransition()
  const favorite = isFavorite(movieId)

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()

    if (isPending || status === "loading") return

    if (status === "anonymous") {
      const { pathname, search } = window.location

      window.location.href = getAuthUrl({
        pathname,
        searchParams: search.slice(1)
      })
      return
    }

    // Optimistic update, shared by every card that shows this movie
    setFavorite(movieId, !favorite)

    startTransition(async () => {
      const { error } = await setFavoriteMovie({
        movieId,
        favorite: !favorite,
      })

      if (error) {
        setFavorite(movieId, favorite)
        console.error(error.message)
      }
    })
  }

  const label = "Mark as favorite"

  return (
    <TooltipProvider>
      <Tooltip delayDuration={100} disableHoverableContent>
        <TooltipTrigger asChild>
          <IconButton
            ariaLabel={label}
            size={size}
            onClick={handleClick}
          >
            <Heart filled={favorite} />
          </IconButton>
        </TooltipTrigger>

        <TooltipContent
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <label>{label}</label>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
