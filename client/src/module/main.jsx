import { useState } from "react";
import axios from "axios"

const Main = () => {

  const [users,setUsers] = useState([])

  const fetchUsers = async() =>{
    try{
      const response = await axios.get("http://localhost:7000/api/users")
      setUsers(response.data)
    }catch(error){
      console.log(error)
    }
  }


  return (
    <div>
      <h1>HI Ayush</h1>
      <button onClick={fetchUsers}>
        Get Users List
      </button>

      {users?.map((user)=>(
        <div key={user?.id}>
          <p>{user?.name}</p>
          </div>
      ))}

    </div>
  );
}

export default Main;