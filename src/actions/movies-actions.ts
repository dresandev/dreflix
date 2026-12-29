"use server"

import type {
	MovieListResponse,
	MovieVideosResponse,
	MovieCreditsResponse,
	Cast,
	GenresResponse,
	MovieDetails,
	MovieTitle,
	Video,
} from "~/interfaces"
import type { MovieListType } from "~/types"
import { API_LANGUAGE } from "~/constants"
import { asyncWrapper } from "~/utils/async-wrapper"
import { api } from "~/api/api-methods"
import { getSessionId } from "~/helpers/session-id"

// Public TMDB data changes rarely: caching it in the Data Cache avoids
// re-fetching and re-parsing it on every dynamic render (Fluid Active CPU).
const ONE_DAY = 60 * 60 * 24
const LONG_CACHE = { next: { revalidate: ONE_DAY * 30 } }
const DAILY_CACHE = { next: { revalidate: ONE_DAY } }

export const getMovieList = async ({
	movieListType,
	page = "1"
}: {
	movieListType: MovieListType
	page?: string
}) => {
	const REVALIDATE_TIME = 60 * 60 * 24 * 7
	const searchParams = new URLSearchParams({
		page: page,
		language: API_LANGUAGE
	})

	const movieListResponse = await api.get<MovieListResponse>(
		`/movie/${movieListType}?${searchParams}`,
		{ next: { revalidate: REVALIDATE_TIME } }
	)

	return movieListResponse
}

type MovieDetailsWithExtras = MovieDetails & {
	videos?: MovieVideosResponse
	credits?: MovieCreditsResponse
	similar?: MovieListResponse
}

/**
 * Everything the detail page needs (details, trailer, cast and similar movies)
 * in a single TMDB request via `append_to_response`.
 *
 * Not stored in the Data Cache: the detail page is ISR and already keeps the
 * rendered result, so caching the raw response (~115 KB) only doubled ISR writes.
 */
export const getMovieDetails = async ({
	movieId,
}: {
	movieId: number,
}) => {
	const searchParams = new URLSearchParams({
		language: API_LANGUAGE,
		append_to_response: "videos,credits,similar",
	})

	const { data, status } = await asyncWrapper<MovieDetailsWithExtras>(
		api.get(`/movie/${movieId}?${searchParams}`, { cache: "no-store" })
	)

	if (status === "error") {
		return null
	}

	const { videos, credits, similar, ...details } = data

	return {
		...details,
		trailerKey: findTrailerKey(videos?.results ?? []),
		mainCast: getMainCast(credits?.cast ?? []),
		similarMovies: similar?.results ?? [],
	}
}

const getMainCast = (cast: Cast[]) => {
	const CAST_DEPARTMENT = "Acting"

	return cast
		.filter((actor) => actor.known_for_department === CAST_DEPARTMENT)
		.sort((a, b) => a.order - b.order)
		.slice(0, 20)
}

const findTrailerKey = (videos: Video[]) => {
	const VIDEO_TYPE = "Trailer"
	const VIDEO_SITE = "YouTube"

	const trailer = videos.find(
		({ site, type }) => type === VIDEO_TYPE && site === VIDEO_SITE
	)

	return trailer?.key
}

export const getTrailerKey = async (movieId: string) => {
	const searchParams = new URLSearchParams({
		language: API_LANGUAGE
	})

	const { results: videos } = await api.get<MovieVideosResponse>(
		`/movie/${movieId}/videos?${searchParams}`,
		LONG_CACHE
	)

	return findTrailerKey(videos)
}

export const getMovieListGenres = async () => {
	const searchParams = new URLSearchParams({
		language: API_LANGUAGE
	})

	const { genres } = await api.get<GenresResponse>(
		`/genre/movie/list?${searchParams}`,
		LONG_CACHE
	)

	return genres
}

export const getMovieListGenreByName = async (name: string) => {
	const genres = await getMovieListGenres()
	const genre = genres.find((genre) => genre.name.toLowerCase() === name)

	return genre
}

export const getMoviesByGenre = async ({
	genreId,
	page = "1",
}: {
	genreId: string,
	page?: string,
}) => {
	const searchParams = new URLSearchParams({
		language: API_LANGUAGE,
		page: page,
		include_adult: "false",
		include_video: "false",
		sort_by: "popularity.desc",
		with_genres: genreId,
	})

	const movieListResponse = await api.get<MovieListResponse>(
		`/discover/movie?${searchParams}`,
		DAILY_CACHE
	)

	return movieListResponse
}

export const getMoviesByTitle = async ({
	page = "1",
	title
}: {
	title: string
	page?: string
}) => {
	const searchParams = new URLSearchParams({
		language: API_LANGUAGE,
		page: page,
		include_adult: "false",
		query: title
	})

	const movieListResponse = await api.get<MovieListResponse>(
		`/search/movie?${searchParams}`
	)
	return movieListResponse
}

export const getMovieTitles = async (title: string) => {
	const searchParams = new URLSearchParams({
		language: API_LANGUAGE,
		page: "1",
		include_adult: "false",
		query: title,
	})

	const { results: movies } = await api.get<MovieListResponse>(
		`/search/movie?${searchParams}`
	)

	const uniqueMovieTitles: MovieTitle[] = []
	const uniqueNames = new Set<string>()

	for (const { id, title } of movies) {
		const lowerCaseTitle = title.toLowerCase()
		if (uniqueNames.has(lowerCaseTitle)) continue

		uniqueNames.add(lowerCaseTitle)
		uniqueMovieTitles.push({ id, title: lowerCaseTitle })
	}

	return uniqueMovieTitles.slice(0, 10)
}

/** Favorites of the user in the session cookie (read on the server, never sent by the client). */
export const getFavoriteMovies = async ({ page = "1" }: { page?: string } = {}) => {
	const sessionId = await getSessionId()

	if (!sessionId) {
		throw new Error("Unauthorized")
	}

	const searchParams = new URLSearchParams({
		language: API_LANGUAGE,
		page,
		session_id: sessionId
	})

	return api.get<MovieListResponse>(
		`/account/null/favorite/movies?${searchParams}`
	)
}
