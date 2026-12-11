"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { getSessionData, type SessionData } from "~/actions/user-actions"
import { getClientSessionId } from "~/helpers/client-session-id"

type SessionStatus = "loading" | "anonymous" | "authenticated"

interface SessionContextValue {
	status: SessionStatus
	user: SessionData["user"] | null
	isFavorite: (movieId: number) => boolean
	setFavorite: (movieId: number, favorite: boolean) => void
	clearSession: () => void
}

const SessionContext = createContext<SessionContextValue | null>(null)

interface Props {
	children: React.ReactNode
}

/**
 * Loads the user's data on the client so pages can be served statically.
 * Visitors without a session cookie never hit the server here.
 */
export const SessionProvider = ({ children }: Props) => {
	const [status, setStatus] = useState<SessionStatus>("loading")
	const [user, setUser] = useState<SessionData["user"] | null>(null)
	const [favoriteIds, setFavoriteIds] = useState<ReadonlySet<number>>(new Set())

	useEffect(() => {
		if (!getClientSessionId()) {
			setStatus("anonymous")
			return
		}

		let ignore = false

		getSessionData()
			.catch(() => null)
			.then((data) => {
				if (ignore) return

				if (!data) {
					setStatus("anonymous")
					return
				}

				setUser(data.user)
				setFavoriteIds(new Set(data.favoriteIds))
				setStatus("authenticated")
			})

		return () => { ignore = true }
	}, [])

	const isFavorite = useCallback(
		(movieId: number) => favoriteIds.has(movieId),
		[favoriteIds]
	)

	const setFavorite = useCallback((movieId: number, favorite: boolean) => {
		setFavoriteIds((prev) => {
			if (prev.has(movieId) === favorite) return prev

			const next = new Set(prev)
			if (favorite) next.add(movieId)
			else next.delete(movieId)
			return next
		})
	}, [])

	const clearSession = useCallback(() => {
		setUser(null)
		setFavoriteIds(new Set())
		setStatus("anonymous")
	}, [])

	const value = useMemo(
		() => ({ status, user, isFavorite, setFavorite, clearSession }),
		[status, user, isFavorite, setFavorite, clearSession]
	)

	return (
		<SessionContext.Provider value={value}>
			{children}
		</SessionContext.Provider>
	)
}

export const useSession = () => {
	const context = useContext(SessionContext)

	if (!context) {
		throw new Error("useSession must be used within a SessionProvider")
	}

	return context
}
