import React, { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { getAllBookings, removeBooking } from "../../utils/api.js"; // Import the getAllBookings and removeBooking functions
import { FaCalendarAlt, FaTimes } from "react-icons/fa"; // Icons for calendar and cancel
import { useNavigate } from "react-router-dom";

const Bookings = () => {
    const { user } = useAuth0();
    const [apiBookings, setApiBookings] = useState([]); // To store bookings fetched from API
    const [isLoading, setIsLoading] = useState(true); // To manage loading state
    const [isError, setIsError] = useState(false); // To manage error state
    const [showConfirmModal, setShowConfirmModal] = useState(false); // To manage confirmation modal state
    const [bookingToRemove, setBookingToRemove] = useState(null); // To store the booking that will be removed
    const email = user?.name?.includes('@gmail') ? user?.name : user?.email;
    const navigate = useNavigate(); // Khởi tạo

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const bookingsData = await getAllBookings(email); // Call the API function with email
                setApiBookings(bookingsData); // Set the fetched bookings in state
                setIsLoading(false); // Set loading to false
            } catch (error) {
                setIsError(true); // Handle error state
                setIsLoading(false); // Set loading to false
            }
        };

        if (email) {
            fetchBookings(); // Fetch bookings when email is available
        }
    }, [email]); // Dependency array ensures it runs when email changes

    if (isError) {
        return (
            <div className="wrapper">
                <span>Error while fetching data</span>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="wrapper flexCenter" style={{ height: "60vh" }}>
                <div
                    style={{
                        height: "80px",
                        width: "80px",
                        borderRadius: "50%",
                        border: "8px solid #4066ff",
                        borderTopColor: "transparent",
                        animation: "spin 1s linear infinite",
                    }}
                />
            </div>
        );
    }

    // Fixing invalid date format (dd/mm/yyyy to yyyy-mm-dd)
    const renderBookingDate = (date) => {
        const [day, month, year] = date.split('/');
        const formattedDate = new Date(`${year}-${month}-${day}`);
        return formattedDate.toLocaleDateString("en-GB");
    };

    // Remove booking handler
    const handleRemoveBooking = async () => {
        const token = user?.token; // Assuming you have the token stored or accessible
        try {
            if (bookingToRemove) {
                await removeBooking(bookingToRemove, email, token); // Call the removeBooking API function
                setApiBookings(apiBookings.filter((booking) => booking.id !== bookingToRemove)); // Remove the booking from the state after success
                setShowConfirmModal(false); // Close the modal
            }
        } catch (error) {
            console.error("Failed to remove booking:", error);
        }
    };

    return (
        <div className="wrapper">
            <div className="flexColCenter paddings innerWidth properties-container">
                <div
                    className="paddings flexCenter properties"
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(7, 1fr)", // Calendar grid
                        gap: "20px",
                        textAlign: "center",
                        paddingTop: "20px",
                    }}
                >
                    {/* Display bookings in a calendar format */}
                    {apiBookings?.length === 0 ? (
                        <p>No bookings found.</p>
                    ) : (
                        apiBookings.map((booking, i) => (
                            <div
                                key={i}
                                style={{
                                    background: "#f0f0f0",
                                    padding: "20px",
                                    borderRadius: "10px",
                                    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
                                    textAlign: "center",
                                    position: "relative", // To position the cancel button
                                    cursor: "pointer",
                                    transition: "all 0.3s ease",
                                }}
                                onClick={() => navigate(`/properties/${booking.id}`)}
                                onMouseEnter={(e) => (e.target.style.transform = "scale(1.05)")}
                                onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
                            >
                                <FaCalendarAlt style={{ fontSize: "30px", color: "#4066ff" }} />
                                <span
                                    style={{
                                        fontWeight: "bold",
                                        fontSize: "16px",
                                        color: "#333",
                                        display: "block",
                                        marginTop: "10px",
                                    }}
                                >
                                    {renderBookingDate(booking.date)}
                                </span>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation(); // Prevent triggering card click
                                        setBookingToRemove(booking.id);
                                        setShowConfirmModal(true); // Show confirmation modal
                                    }}
                                    style={{
                                        position: "absolute",
                                        top: "10px",
                                        right: "10px",
                                        backgroundColor: "transparent",
                                        border: "none",
                                        cursor: "pointer",
                                    }}
                                >
                                    <FaTimes style={{ fontSize: "20px", color: "red" }} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Confirmation Modal */}
            {showConfirmModal && (
                <div
                    style={{
                        position: "fixed",
                        top: "0",
                        left: "0",
                        width: "100%",
                        height: "100%",
                        backgroundColor: "rgba(0, 0, 0, 0.5)",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                    onClick={() => setShowConfirmModal(false)} // Close modal on click outside
                >
                    <div
                        style={{
                            backgroundColor: "#fff",
                            padding: "20px",
                            borderRadius: "8px",
                            width: "300px",
                            textAlign: "center",
                            position: "relative",
                        }}
                        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the modal
                    >
                        <h3>Xác nhận hủy bỏ</h3>
                        <p>Bạn có chắc chắn muốn hủy đặt phòng này không? Hành động này không thể hoàn tác!!!</p>
                        <div style={{ marginTop: "20px" }}>
                            <button
                                onClick={() => setShowConfirmModal(false)}
                                style={{
                                    padding: "8px 16px",
                                    backgroundColor: "#ccc",
                                    border: "none",
                                    borderRadius: "5px",
                                    cursor: "pointer",
                                    marginRight: "10px",
                                }}
                            >
                                Thoát
                            </button>
                            <button
                                onClick={handleRemoveBooking}
                                style={{
                                    padding: "8px 16px",
                                    backgroundColor: "red",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: "5px",
                                    cursor: "pointer",
                                }}
                            >
                                Xác Nhận
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Bookings;
