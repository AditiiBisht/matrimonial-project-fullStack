import axios from "axios";
export const fetchUsers = async (page, limit) => {
    try {
      const response = await axios.get(`http://localhost:7777/search/explore`, {
        params: { page, limit },
        withCredentials: true
      });
      return {
        users: response.data.users,
        hasMore: response.data.hasMore
      };
    } catch (error) {
      throw error;
    }
  };