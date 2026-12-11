import { heroMovies } from "~/data/hero-movies"
import { Carousel } from "~/components/Carousel"
import { HeroMovieCard } from "~/components/Cards/HeroMovieCard"

export const HeroCarousel = () => {
	return (
		<Carousel
			showPagination
			autoPlay
			itemScrollSnapStopAlways
			itemsGap="clamp(12px, 9.09px + 0.777vw, 24px)"
			btnHoverVariant="scaleHover"
			hideOverflowItems
		>
			{heroMovies.map((movie, i) => (
				<HeroMovieCard
					key={movie.movieId}
					{...movie}
					// Static page: no user-agent to tell mobile apart, so all slides load eagerly
					// (as mobile did before) and the non-visible ones with low priority
					imageLoading="eager"
					imageFetchPriority={i < 2 ? "high" : "low"}
				/>
			))}
		</Carousel>
	)
}
