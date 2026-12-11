"use client"

import { useCallback } from "react"
import { Movie } from "~/interfaces/Movie"
import { getFavoriteMovies } from "~/actions/movies-actions"
import { useFetchMovies } from "~/hooks/use-fetch-movies"
import { InfiniteMovieGrid } from "~/components/InfiniteMovieGrid"
import { useSession } from "~/components/Providers/SessionProvider"

interface Props {
  initMovies: Movie[]
  totalPages: number
}

export const InfiniteFavoriteMovies: React.FC<Props> = ({
  initMovies,
  totalPages,
}) => {
  const { setFavorite } = useSession()

  // The session preloads up to 500 favorite ids: mark any beyond that as their pages arrive
  const fetchMovies = useCallback(async (page: string) => {
    const response = await getFavoriteMovies({ page })
    response.results.forEach(({ id }) => setFavorite(id, true))
    return response
  }, [setFavorite])

  const {
    observerTargetRef,
    movies,
    isLoading,
    hasError,
  } = useFetchMovies({
    initMovies,
    totalPages,
    fetchMovies,
  })

  return (
    <InfiniteMovieGrid
      idAsKey
      observerTargetRef={observerTargetRef}
      movies={movies}
      isLoading={isLoading}
      hasError={hasError}
    />
  )
}
