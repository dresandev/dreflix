import { notFound, permanentRedirect } from "next/navigation"
import { IMAGES_BASE_URL } from "~/constants"
import { getMovieDetails } from "~/actions/movies-actions"
import { getMovieDetailsPath, getMovieDetailsSlug } from "~/helpers/movie-details-path"
import { HeroImage } from "./_components/HeroImage"
import { MovieDetails } from "./_components/MovieDetails"
import { MainCast } from "./_components/MainCast"
import { SimilarMovies } from "./_components/SimilarMovies"

// Rendered on first visit and kept for 30 days (ISR). Each new page costs
// ISR writes, so the TMDB fetch is not cached separately (see getMovieDetails).
export const generateStaticParams = async () => []
export const dynamic = "force-static"
export const revalidate = 2592000

/** "550-fight-club" -> 550 */
const getMovieIdFromSlug = (slug: string) => {
	const id = Number.parseInt(slug, 10)
	if (!Number.isSafeInteger(id) || id <= 0) notFound()
	return id
}

interface Props {
	params: Promise<{ slug: string }>
}

export async function generateMetadata(props: Props) {
	const params = await props.params
	const movie = await getMovieDetails({ movieId: getMovieIdFromSlug(params.slug) })

	if (!movie) notFound()

	return {
		metadataBase: new URL(`${IMAGES_BASE_URL}/w780`),
		title: `Dreflix: ${movie?.title}`,
		description: movie?.overview,
		openGraph: {
			images: `${movie?.backdrop_path}`,
		},
	}
}

export default async function DetailPage(props: Props) {
	const params = await props.params
	const movie = await getMovieDetails({ movieId: getMovieIdFromSlug(params.slug) })

	if (!movie) notFound()

	// One cached page per movie: any other slug ("550", "550-foo") redirects to the canonical one
	if (decodeURIComponent(params.slug) !== getMovieDetailsSlug(movie.id, movie.title)) {
		permanentRedirect(getMovieDetailsPath(movie.id, movie.title))
	}

	const {
		id,
		title,
		overview,
		backdrop_path,
		genres,
		release_date,
		runtime,
		imdb_id,
		homepage,
		tagline,
		trailerKey,
		mainCast,
		similarMovies,
	} = movie

	return (
		<>
			<HeroImage backdropPath={backdrop_path} />

			<MovieDetails
				movieId={id}
				title={title}
				overview={overview}
				releaseDate={release_date}
				genres={genres}
				runtime={runtime}
				imdbId={imdb_id}
				homepage={homepage}
				tagline={tagline}
				trailerKey={trailerKey}
			/>

			<MainCast cast={mainCast} />

			<SimilarMovies movies={similarMovies} />
		</>
	)
}
