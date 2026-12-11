import { notFound } from "next/navigation"
import { IMAGES_BASE_URL } from "~/constants"
import { getMovieDetails } from "~/actions/movies-actions"
import { HeroImage } from "./_components/HeroImage"
import { MovieDetails } from "./_components/MovieDetails"
import { MainCast } from "./_components/MainCast"
import { SimilarMovies } from "./_components/SimilarMovies"

// Rendered on first visit and cached (ISR); TMDB data is revalidated daily
export const generateStaticParams = async () => []

interface Props {
	params: Promise<{ slug: string }>
}

export async function generateMetadata(props: Props) {
	const params = await props.params
	const movie = await getMovieDetails({ movieId: params.slug })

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
	const movie = await getMovieDetails({ movieId: params.slug })

	if (!movie) notFound()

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
