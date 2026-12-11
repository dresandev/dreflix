"use server"

import type { MovieListResponse } from "~/interfaces"
import type { UserDetailsResponse } from "~/interfaces/UserDetailsResponse"
import { API_LANGUAGE } from "~/constants"
import { api } from "~/api/api-methods"
import { asyncWrapper } from "~/utils/async-wrapper"
import { deleteSessionId, getSessionId } from "~/helpers/session-id"

export interface SessionData {
  user: {
    name: string
    avatarUrl: string
  }
  favoriteIds: number[]
}

const getUserDetails = (sessionId: string) => {
  const searchParams = new URLSearchParams({ session_id: sessionId })

  return api.get<UserDetailsResponse>(`/account/null?${searchParams}`)
}

// TMDB returns 20 favorites per page. Safety cap: 25 pages = 500 favorites
const MAX_FAVORITE_PAGES = 25

const getFavoritesPage = (sessionId: string, page: number) => {
  const searchParams = new URLSearchParams({
    language: API_LANGUAGE,
    page: page.toString(),
    session_id: sessionId
  })

  return api.get<MovieListResponse>(
    `/account/null/favorite/movies?${searchParams}`
  )
}

/** Ids of all the user's favorites: first page, then the rest in parallel. */
const getFavoriteMovieIds = async (sessionId: string) => {
  const firstPage = await getFavoritesPage(sessionId, 1)
  const lastPage = Math.min(firstPage.total_pages, MAX_FAVORITE_PAGES)

  const otherPages = await Promise.all(
    Array.from({ length: lastPage - 1 }, (_, i) => getFavoritesPage(sessionId, i + 2))
  )

  return [firstPage, ...otherPages].flatMap(({ results }) =>
    results.map((movie) => movie.id)
  )
}

/**
 * Everything the client needs about the logged-in user, in one call.
 * Pages are static, so this is the only per-user work the server does on a page view.
 */
export const getSessionData = async (): Promise<SessionData | null> => {
  const sessionId = await getSessionId()

  if (!sessionId) return null

  const { data, status } = await asyncWrapper(Promise.all([
    getUserDetails(sessionId),
    getFavoriteMovieIds(sessionId),
  ]))

  if (status === "error") return null

  const [{ name, username, avatar }, favoriteIds] = data

  return {
    user: {
      name: name || username,
      avatarUrl: `https://gravatar.com/avatar/${avatar.gravatar.hash}?s=170`,
    },
    favoriteIds,
  }
}

export const deleteUserSession = async () => {
  const sessionId = await getSessionId()

  if (sessionId) {
    const { data } = await asyncWrapper(
      api.delete<{ session_id: string }, { success: boolean }>(
        "/authentication/session", { session_id: sessionId }
      )
    )

    if (!data?.success) {
      return { error: "An error occurred while destroying the session ID" }
    }
  }

  await deleteSessionId()
}

export const setFavoriteMovie = async ({
  movieId,
  favorite = true,
}: {
  favorite?: boolean,
  movieId: number
}) => {
  const sessionId = await getSessionId()

  if (!sessionId) {
    return {
      error: { message: "Unauthorized to add to favorites" },
      data: undefined,
    }
  }

  const searchParams = new URLSearchParams({
    session_id: sessionId
  })

  const { data: response } = await asyncWrapper(api.post<{
    media_type: string,
    media_id: number,
    favorite: boolean
  }, {
    success: boolean
    status_code: number
    status_message: string
  }>(`/account/null/favorite?${searchParams}`, {
    media_type: "movie",
    media_id: movieId,
    favorite,
  }))

  if (!response?.success) {
    return {
      error: { message: "An error occurred while setting favorite" },
      data: undefined,
    }
  }

  return {
    error: undefined,
    data: response,
  }
}
