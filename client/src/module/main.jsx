import useUsers from "../hooks/useUsers";
import useTranslation from "../hooks/useTranslation";

const Main = () => {
  const { users, loading, error, fetchUsers } = useUsers();
  const { t } = useTranslation("users");

  const handleFetchUsers = async () => {
    try{
      await fetchUsers();
    } catch {
      // The hook stores the request error for display.
    }
  }

  return (
    <div>
      <h1>{t("page.title")}</h1>
      <button onClick={handleFetchUsers} disabled={loading}>
        {loading ? t("list.loading") : t("list.fetch")}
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