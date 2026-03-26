import { createBrowserRouter } from 'react-router-dom'
import { Home } from '../pages/Home'
import { Game } from '../pages/Game'
import { Result } from '../pages/Result'
import { NotFound } from '../pages/NotFound'

export const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/game/:id', element: <Game /> },
  { path: '/result/:storyId', element: <Result /> },
  { path: '*', element: <NotFound /> },
])

