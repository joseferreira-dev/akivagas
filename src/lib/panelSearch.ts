import { createContext, useContext } from 'react'

export interface PanelSearchApi {
  /** Limpa a busca atual e foca a caixa de busca do painel. */
  focusSearch: () => void
}

export const PanelSearchContext = createContext<PanelSearchApi>({
  focusSearch: () => {},
})

/** Usado pelas páginas do painel para levar o usuário à busca interna. */
export function usePanelSearch() {
  return useContext(PanelSearchContext)
}
