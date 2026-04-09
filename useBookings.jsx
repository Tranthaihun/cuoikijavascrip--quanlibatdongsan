import React, { useContext, useEffect, useRef } from 'react';
import UserDetailContext from '../context/UserDetailContext';
import { useQuery } from 'react-query';
import { useAuth0 } from '@auth0/auth0-react';
import { getAllBookings } from '../utils/api';

const useBookings = () => {
    const { userDetails, setUserDetails } = useContext(UserDetailContext);
    const queryRef = useRef();
    const { user } = useAuth0();

    const email = user?.name?.includes('@gmail') ? user?.name : user?.email;

    console.log("User Email:", email); // Kiểm tra email

    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ["allBookings", email], // Thêm email vào queryKey để tránh cache sai dữ liệu
        queryFn: () => getAllBookings(email, userDetails?.token),
        onSuccess: (data) =>
            setUserDetails((prev) => ({ ...prev, bookings: data })),
        enabled: !!email && !!userDetails?.token, // Chặn gọi API nếu email hoặc token chưa có
        staleTime: 30000,
    });

    queryRef.current = refetch;

    useEffect(() => {
        if (queryRef.current) queryRef.current();
    }, [userDetails?.token]);

    return { data, isError, isLoading, refetch };
}

export default useBookings;
