// Entrada estática do simulador: mesmas rotas do app, sem servidor,
// com histórico em memória para funcionar dentro de um iframe.
import { createRoot } from 'react-dom/client';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { routeTree } from '../src/routeTree.gen';
import '../src/styles.css';

// O shell do TanStack Start desenha <html>/<body>; aqui a página já existe.
(routeTree as unknown as { update: (o: object) => void }).update({ shellComponent: undefined });

const router = createRouter({
  routeTree,
  history: createMemoryHistory({ initialEntries: ['/a-sala'] }),
});

createRoot(document.getElementById('app')!).render(<RouterProvider router={router} />);
