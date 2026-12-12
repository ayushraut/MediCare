import useUsers from "../hooks/useUsers";

const Main = () => {
  const { users, loading, error, fetchUsers } = useUsers();

  const handleFetchUsers = async () => {
    try{
      await fetchUsers();
    } catch {
      // The hook stores the request error for display.
    }
  }

  return (
    <div>
      <h1>HI Ayush</h1>
      <button onClick={handleFetchUsers} disabled={loading}>
        {loading ? "Loading..." : "Get Users List"}
      </button>
      {error && <p role="alert">{error}</p>}

      {users.map((user)=>(
        <div key={user?.id}>
          <p>{user?.name}</p>
          </div>
      ))}

    </div>
  );
}

export default Main;