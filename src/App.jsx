// App.jsx
// Point d'entrée : selon que l'utilisateur est connecté ou non,
// on affiche Login ou TodoList.

import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./components/Login";
import TodoList from "./components/TodoList";

function Contenu() {
  const { user } = useAuth();
  return user ? <TodoList /> : <Login />;
}

export default function App() {
  return (
    <AuthProvider>
      <Contenu />
    </AuthProvider>
  );
}
