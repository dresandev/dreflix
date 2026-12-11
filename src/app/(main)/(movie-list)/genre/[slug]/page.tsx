import { notFound } from "next/navigation"
import { removeHyphen } from "~/utils/remove-hyphen"
import { simpleSlugify } from "~/utils/simple-slugify"
import { getRandomNumber } from "~/utils/get-random-number"
import { genrePageColors } from "~/data/page-colors"
import { getMovieListGenreByName, getMovieListGenres, getMoviesByGenre } from "~/actions/movies-actions"
import { PageGradient } from "~/components/PageGradient"
import { InfiniteMoviesByGenre } from "~/components/InfiniteMovies"

// Every genre is prerendered at build time and revalidated with its data (ISR)
export const generateStaticParams = async () => {
	const genres = await getMovieListGenres()
	return genres.map(({ name }) => ({ slug: simpleSlugify(name) }))
}

interface Props {
	params: Promise<{ slug: string }>
}

const getGenreFromSlug = async (slug: string) => {
	const slugGenre = removeHyphen(slug)
	const genre = await getMovieListGenreByName(slugGenre)
	return genre
}

export async function generateMetadata(props: Props) {
	const params = await props.params
	const genre = await getGenreFromSlug(params.slug)

	return {
		title: `Enjoy movies of the genre ${genre?.name} on Dreflix`,
		description: `Explore movies in the ${genre?.name} genre and much more on Dreflix.`,
	}
}

export default async function MoviesByGenrePage(props: Props) {
	const params = await props.params
	const genre = await getGenreFromSlug(params.slug)

	if (!genre) notFound()

	const { id, name } = genre

	const genreId = id.toString()

	const movieListResult = await getMoviesByGenre({ genreId })
	const randomIndex = getRandomNumber(0, genrePageColors.length - 1)
	const randomColor = genrePageColors[randomIndex]

	const { results, total_pages } = movieListResult

	return (
		<>
			<PageGradient gradientColor={randomColor} />
			<h1>{name}</h1>
			<InfiniteMoviesByGenre
				initMovies={results}
				totalPages={total_pages}
				genreId={genreId}
			/>
		</>
	)
}
