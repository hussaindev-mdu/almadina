import { createContext, useContext } from 'react'
import type { PageId } from '../config/routes'

export const PageContext = createContext<PageId>('home')
export const usePage = () => useContext(PageContext)
