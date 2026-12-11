"use client"

import { useState } from "react"
import { getTrailerKey } from "~/actions/movies-actions"
import { asyncWrapper } from "~/utils/async-wrapper"
import { RingLoader } from "~/components/Loaders/RingLoader"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "~/components/Ui/Dialog"
import styles from "./TrailerModal.module.css"

type TrailerState =
	| { status: "idle" | "loading" }
	| { status: "available", key: string }
	| { status: "unavailable" }

interface Props {
	trigger: React.ReactNode
	movieId: number
	/** Known trailer key. If omitted, it's fetched the first time the modal opens. */
	trailerKey?: string
}

export const TrailerModal: React.FC<Props> = ({ trigger, movieId, trailerKey }) => {
	const [trailer, setTrailer] = useState<TrailerState>(
		trailerKey ? { status: "available", key: trailerKey } : { status: "idle" }
	)

	const loadTrailer = async () => {
		setTrailer({ status: "loading" })

		const { data: key, status } = await asyncWrapper(getTrailerKey(movieId.toString()))

		setTrailer(status === "success" && key
			? { status: "available", key }
			: { status: "unavailable" }
		)
	}

	const handleOpenChange = (open: boolean) => {
		// Fetch only once; retry on a later open if the previous attempt failed or found nothing
		if (open && (trailer.status === "idle" || trailer.status === "unavailable")) {
			loadTrailer()
		}
	}

	return (
		<Dialog modal onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>{trigger}</DialogTrigger>
			<DialogContent className={styles.modal}>
				<DialogTitle></DialogTitle>
				<DialogDescription></DialogDescription>
				{trailer.status === "available" ? (
					<iframe
						className={styles.trailerFrame}
						src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&si=F2Vt2iqn8TdSBHMP&amp;controls=1`}
						title="YouTube video player"
						allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
						allowFullScreen
					></iframe>
				) : (
					<div className={`${styles.trailerFrame} ${styles.placeholder}`}>
						{trailer.status === "unavailable"
							? <p className={styles.message}>Trailer not available</p>
							: <RingLoader />}
					</div>
				)}
			</DialogContent>
		</Dialog>
	)
}
