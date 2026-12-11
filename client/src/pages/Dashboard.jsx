import { Navigate, useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  if (!localStorage.getItem('token')) return <Navigate to="/login" replace />;
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  function logout() {
    localStorage.clear();
    navigate('/login');
  }

  return (
    <>
      <h1>Dashboard</h1>
      <p>Signed in as {user.name} ({user.role}).</p>
      <button onClick={logout}>Log out</button>
    </>
  );
}
