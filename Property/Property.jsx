import React, { useState, useEffect, useContext } from 'react';
import { useMutation, useQuery } from "react-query";
import { useLocation } from "react-router-dom";
import { getProperty, removeBooking } from '../../utils/api';
import { PuffLoader } from "react-spinners";
import { AiFillHeart } from 'react-icons/ai';
import './Property.css';
import { FaShower } from "react-icons/fa";
import { AiTwotoneCar } from "react-icons/ai";
import { MdLocationPin, MdMeetingRoom } from "react-icons/md";
import Map from '../../components/Map/Map';
import useAuthCheck from '../../hooks/useAuthCheck';
import { useAuth0 } from '@auth0/auth0-react';
import BookingModal from '../../components/BookingModal/BookingModal';
import UserDetailContext from "../../context/UserDetailContext.js";
import { Button } from "@mantine/core";
import { toast } from 'react-toastify';
import Heart from '../../components/Heart/Heart.jsx';

const Property = () => {
    const { pathname } = useLocation();
    const id = pathname.split("/").slice(-1)[0];

    // Fetch dữ liệu từ API
    const { data, isLoading, isError, error } = useQuery(["resd", id], () => getProperty(id), {
        retry: 1,
        onError: (err) => console.error("❌ API error:", err)
    });
    console.log(data);
    const [modalOpened, setModalOpened] = useState(false);
    const { validateLogin } = useAuthCheck();
    const { user } = useAuth0();

    const { userDetails: { token, bookings }, setUserDetails } = useContext(UserDetailContext);

    const { mutate: cancelBooking, isLoading: cancelling } = useMutation({
        mutationFn: () => removeBooking(id, user?.email, token),
        onSuccess: () => {
            setUserDetails((prev) => ({
                ...prev,
                bookings: prev.bookings.filter((booking) => booking?.id !== id),
            }));

            toast.success("Đặt phòng đã hủy", { position: "bottom-right" });
        },
    });

    // Xử lý lỗi hoặc trạng thái loading
    if (isLoading) {
        return (
            <div className="wrapper">
                <div className="flexCenter paddings">
                    <PuffLoader />
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="wrapper">
                <div className="flexCenter paddings">
                    <span>❌ Error fetching property details: {error?.message || "Unknown error"}</span>
                </div>
            </div>
        );
    }

    // Kiểm tra dữ liệu facilities trước khi truy cập
    const { bathrooms = 0, parkings = 0, bedrooms = 0 } = data?.facilities || {};

    // Hàm mở modal đặt lịch
    const handleBookingClick = () => {
        if (validateLogin()) {
            setModalOpened(true);
        } else {
            console.warn("⚠ User not logged in!");
        }
    };

    return (
        <div className="wrapper">
            <div className="flexColStart paddings innerWidth property-container">
                {/* Like button */}
                <div className="like">
                    <Heart id={id} />
                </div>

                {/* Image */}
                <img src={data?.image[0]} alt="Property" />

                <div className="flexCenter property-details">
                    {/* Left */}
                    <div className="flexColStart left">
                        {/* Head */}
                        <div className="flexStart head">
                            <span className="primaryText">{data?.title}</span>
                            <span className="orangeText" style={{ fontSize: "1.5rem" }}>
                                {Number(data?.price).toLocaleString('vi-VN')}$
                            </span>
                        </div>

                        {/* Facilities */}
                        <div className="flexStart facilities">
                            <div className="flexStart facility">
                                <FaShower size={20} color="#1F3E72" />
                                <span>{bathrooms} Phòng tắm </span>
                            </div>
                            <div className="flexStart facility">
                                <AiTwotoneCar size={20} color="#1F3E72" />
                                <span>{parkings} Bãi đậu xe</span>
                            </div>
                            <div className="flexStart facility">
                                <MdMeetingRoom size={20} color="#1F3E72" />
                                <span>{bedrooms} Phòng/các phòng</span>
                            </div>
                        </div>

                        {/* Description */}
                        <span className="secondaryText" style={{ textAlign: "justify" }}>
                            {data?.description}
                        </span>

                        {/* Address */}
                        <div className="flexStart" style={{ gap: "1rem" }}>
                            <MdLocationPin size={25} />
                            <span className="secondaryText">
                                {data?.address}{" "}
                                {data?.city}{" "}
                                {data?.country}
                            </span>
                        </div>
                        <div className="flexStart" style={{ gap: "1rem", marginTop: '10px' }}>
                            <span className="secondaryText">Email của người bán: </span>
                            <a href={`mailto:${data?.userEmail}`} className="secondaryText" style={{ color: "#1F3E72" }}>
                                {data?.userEmail}
                            </a>
                        </div>
                        {/* Property Images */}
                        {data?.image && data.image.length > 0 && (
                            <div style={{ marginTop: '20px' }}>
                                <h3 style={{ marginBottom: '10px' }}>MÔ TẢ CĂN Nhà:</h3>
                                <div
                                    style={{
                                        display: 'flex',
                                        flexWrap: 'wrap',
                                        gap: '15px',
                                        justifyContent: 'flex-start',
                                    }}
                                >
                                    {data.image.map((img, index) => (
                                        <div
                                            key={index}
                                            style={{
                                                width: 'calc(33.33% - 10px)', // Three images per row with gap
                                                height: '200px', // Set a fixed height for each image
                                                overflow: 'hidden', // Ensure images do not overflow their container
                                                borderRadius: '8px', // Rounded corners for image container
                                            }}
                                        >
                                            <img
                                                src={img}
                                                alt={`Property Image ${index + 1}`}
                                                style={{
                                                    width: '100%', // Ensures the image takes full width of the container
                                                    height: '100%', // Ensures the image fills the container height
                                                    objectFit: 'cover', // Maintains aspect ratio while cropping the image to fit the container
                                                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', // Adding shadow for a better look
                                                }}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Booking button */}
                        {bookings?.map((booking) => booking.id).includes(id) ? (
                            <>
                                <Button
                                    variant="outline"
                                    w={"100%"}
                                    color="red"
                                    onClick={() => cancelBooking()}
                                    disabled={cancelling}
                                >
                                    <span>Hủy lịch hẹn</span>
                                </Button>
                                <span>
                                    Bạn đã đặt lịch hẹn vào ngày: {" "}
                                    {bookings?.filter((booking) => booking?.id === id)[0].date}
                                </span>
                                <span>
                                    Hãy liên hệ và trao đổi thông tin với chủ bất động sản vào bên dưới!!!
                                </span>
                            </>
                        ) : (
                            <button className="button" onClick={handleBookingClick}>
                                Đặt lịch hẹn
                            </button>
                        )}

                        {/* Contact Button */}
                        <Button
                            variant="outline"
                            w={"100%"}
                            color="blue"
                            onClick={() => {
                                const email = data?.userEmail; // Seller's email
                                const subject = "Inquiry about Property"; // Default subject (can be dynamic)
                                const body = "Hello, I am interested in your property..."; // Default body (can be dynamic)

                                // Open Gmail compose with pre-filled information
                                window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${email}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank');
                            }}
                            style={{
                                marginTop: "20px", // Space between buttons
                                padding: "10px", // Padding inside the button
                                borderRadius: "5px", // Rounded corners
                                fontWeight: "bold", // Bold text
                            }}
                        >
                            Liên hệ với chủ Bất động sản
                        </Button>


                        {/* Booking Modal */}
                        <BookingModal
                            opened={modalOpened}
                            setOpened={setModalOpened}
                            propertyId={id}
                            email={user?.email || ""}
                        />
                    </div>

                    {/* Right side */}
                    <div className="right">
                        <Map
                            address={data?.address}
                            city={data?.city}
                            country={data?.country}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Property;
