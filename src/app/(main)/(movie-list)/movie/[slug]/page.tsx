import { notFound } from "next/navigation"
import { MovieListType } from "~/types"
import { movieListPageColor } from "~/data/page-colors"
import { movieListPagesInfo } from "~/data/movie-list-pages-info"
import { getMovieListPageInfo } from "~/helpers/get-movie-list-page-info"
import { getMovieList } from "~/actions/movies-actions"
import { PageGradient } from "~/components/PageGradient"
import { InfiniteMovieList } from "~/components/InfiniteMovies"

// The only valid lists: prerendered at build time, anything else is a 404
export const dynamicParams = false

export const generateStaticParams = () =>
	movieListPagesInfo.map(({ slug }) => ({ slug }))

interface Props {
	params: Promise<{ slug: string }>
}

export async function generateMetadata(props: Props) {
	const params = await props.params
	const movieListPageInfo = getMovieListPageInfo(params.slug)
	return {
		title: movieListPageInfo?.SEOTitle,
	}
}

export default async function MovieListPage(props: Props) {
	const params = await props.params
	const movieListType = params.slug as MovieListType
	const movieListPageInfo = getMovieListPageInfo(movieListType)

	if (!movieListPageInfo) notFound()

	const movieListResult = await getMovieList({ movieListType })

	const { title } = movieListPageInfo
	const { results, total_pages } = movieListResult

	return (
		<>
			<PageGradient gradientColor={movieListPageColor} />
			<h1>{title}</h1>
			<InfiniteMovieList
				initMovies={results}
				totalPages={total_pages}
				movieListType={movieListType}
			/>
		</>
	)
}
