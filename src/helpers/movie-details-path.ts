/** URL-safe slug: "Spider-Man: No Way Home" -> "spider-man-no-way-home" */
const slugifyTitle = (title: string) => title
	.normalize("NFKD")
	.replace(/[\u0300-\u036f]/g, "")
	.toLowerCase()
	.replace(/[^a-z0-9]+/g, "-")
	.replace(/^-+|-+$/g, "")

/** Canonical slug of a movie detail page: "<id>-<title>" (or "<id>" for non-latin titles). */
export const getMovieDetailsSlug = (id: number, title: string) => {
	const titleSlug = slugifyTitle(title)
	return titleSlug ? `${id}-${titleSlug}` : `${id}`
}

export const getMovieDetailsPath = (id: number, title: string) =>
	`/detail/${getMovieDetailsSlug(id, title)}`
