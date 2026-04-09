import axios from 'axios';
import { toast } from 'react-toastify';
import dayjs from "dayjs";

export const api = axios.create({
    baseURL: "http://localhost:8000/api",
});

// Lấy danh sách tất cả bất động sản (residencies)
export const getAllProperties = async () => {
    try {
        const response = await api.get("/residency/allresd", {
            timeout: 10 * 1000,
        });

        // Kiểm tra response status
        if (response.status === 400 || response.status === 5500) {
            throw response.data;
        }

        return response.data;
    } catch (error) {
        toast.error("Something went wrong while fetching properties");
        throw error;
    }
};
export const getProperty = async (id) => {
    try {
        const response = await api.get(`/residency/${id}`, {
            timeout: 10 * 1000,
        });

        if (response.status === 400 || response.status === 500) {
            throw response.data;
        }
        return response.data;
    } catch (error) {
        toast.error("Something went wrong");
        throw error;
    }
};

export const createUser = async (email, token, name = null, image = null) => {
    console.log("Sending request with token:", token); // Kiểm tra token có giá trị không
    try {
        await api.post(
            `/user/register`,
            { email, name, image },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                },
            }
        );
    } catch (error) {
        console.error("Error response:", error.response); // Xem lỗi trả về từ server
        toast.error("Something went wrong, Please try again");
        throw error;
    }
};
export const bookVisit = async (date, propertyId, email, token) => {
    try {
        await api.post(
            `/user/bookVisit/${propertyId}`,
            {
                email,
                id: propertyId,
                date: dayjs(date).format("DD/MM/YYYY"),
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
    } catch (error) {
        toast.error("Something went wrong, Please try again");
        throw error;
    }
};
export const removeBooking = async (id, email, token) => {
    try {
        await api.post(
            `/user/removeBooking/${id}`,
            {
                email,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
    } catch (error) {
        toast.error("Something went wrong, Please try again");

        throw error;
    }
};
export const toFav = async (id, email, token) => {
    try {
        await api.post(
            `/user/toFav/${id}`,
            {
                email,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
    } catch (e) {
        throw e;
    }
};

export const getAllFav = async (email, token) => {
    if (!token) return
    try {

        const res = await api.post(
            `/user/allFav`,
            {
                email,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        return res.data["favResidenciesID"]

    } catch (e) {
        // toast.error("Something went wrong while fetching favs");
        throw e
    }
}

export const getAllBookings = async (email, token) => {
    try {
        const res = await api.post(
            `/user/allBookings`,
            {
                email,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        return res.data["bookedVisits"];


    } catch (error) {
        // toast.error("Something went wrong while fetching bookings");
        throw error
    }
}

export const createResidency = async (data, token) => {
    // console.log(data)
    try {
        const res = await api.post(
            `/residency/create`,
            {
                data
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        )
    } catch (error) {
        throw error
    }
}

export const updateResidency = async (id, data, token) => {
    try {
        const res = await api.put(
            `/residency/${id}`,
            {
                data
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        )
        return res.data;
    } catch (error) {
        throw error
    }
}

export const deleteResidency = async (id, userEmail, token) => {
    try {
        // Sử dụng POST với action delete vì một số server không hỗ trợ body trong DELETE
        const res = await api.post(
            `/residency/${id}/delete`,
            { userEmail },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        )
        return res.data;
    } catch (error) {
        throw error
    }
}