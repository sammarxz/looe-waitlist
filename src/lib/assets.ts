/** Caminho de um arquivo de `public/`, respeitando o `base` do Vite. */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`
