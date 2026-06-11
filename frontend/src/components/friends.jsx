import React , {useState , useEffect} from "react";
import axios from "axios";


const api = "http://localhost:7777";

const FriendBox = () =>{

    const [friends , setFriends] = useState([]);

    async function fetchFriends(){
        const response = await axios.get(`${api}/request/getAllFriends` , {withCredentials : true});
        setFriends(response.data.allFriends);
        console.log(response);
    }

    useEffect(()=>{
        fetchFriends();
    } , []);


    return (
        <div>
            {friends.map((friend) => {
                return (
                    <div key={friend._id} className="inline-block text-center min-w-[80px]">
                    <img
                      src={friend.profile}
                      alt="Profile"
                      className="w-12 h-12 rounded-full mx-auto"
                    />
                    <p className="text-xs mt-1">{friend.name}</p>
                    <button
                      className="bg-blue-500 text-white px-2 py-1 rounded text-xs mt-1 hover:bg-blue-700"
                      onClick={() => acceptRequest(friend._id)} // FIXED HERE
                    >
                      Accept
                    </button>
                  </div>
                )
            })}
        </div>
    )

}

export default FriendBox;