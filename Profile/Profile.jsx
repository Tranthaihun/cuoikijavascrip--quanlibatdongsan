import { useAuth0 } from "@auth0/auth0-react";
import React, { useState, useEffect, useContext } from "react";
import useProperties from "../../hooks/useProperties";
import PropertyCard from "../../components/PropertyCard/PropertyCard";
import EditPropertyModal from "../../components/EditPropertyModal/EditPropertyModal";
import UserDetailContext from "../../context/UserDetailContext";
import { deleteResidency } from "../../utils/api";
import { useMutation } from "react-query";
import { toast } from "react-toastify";

const Profile = () => {
    const { user } = useAuth0();
    const { data, isError, isLoading, refetch } = useProperties();
    const [userProperties, setUserProperties] = useState([]);
    const [editModalOpened, setEditModalOpened] = useState(false);
    const [selectedProperty, setSelectedProperty] = useState(null);
    const {
        userDetails: { token },
    } = useContext(UserDetailContext);

    // Lọc sản phẩm theo email người dùng
    useEffect(() => {
        if (data && user?.email) {
            const filteredProperties = data.filter(
                (property) => property.userEmail === user?.email
            );
            setUserProperties(filteredProperties);
        }
    }, [data, user]);

    // Hàm xử lý xóa
    const deleteMutation = useMutation({
        mutationFn: (id) => deleteResidency(id, user?.email, token),
        onSuccess: () => {
            toast.success("Xóa thành công", { position: "bottom-right" });
            refetch();
        },
        onError: (error) => {
            toast.error(error?.response?.data?.error || "Có lỗi xảy ra khi xóa", { position: "bottom-right" });
        },
    });

    const handleDelete = (id) => {
        const confirmed = window.confirm("Bạn có chắc chắn muốn xóa?");
        if (!confirmed) return;
        deleteMutation.mutate(id);
    };

    // Hàm xử lý sửa
    const handleEdit = (property) => {
        setSelectedProperty(property);
        setEditModalOpened(true);
    };

    return (
        <div
            style={{
                backgroundColor: '#f7f7f7',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flexDirection: 'column',
                padding: '20px',
                minHeight: '100vh',
            }}
        >
            {user ? (
                <div
                    style={{
                        backgroundColor: 'white',
                        borderRadius: '10px',
                        padding: '30px',
                        boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
                        width: '100%',
                        maxWidth: '900px',
                        textAlign: 'center',
                    }}
                >
                    <img
                        src={user?.picture || user?.image || "https://via.placeholder.com/120"}
                        alt="User Avatar"
                        style={{
                            borderRadius: '50%',
                            width: '120px',
                            height: '120px',
                            objectFit: 'cover',
                            marginBottom: '20px',
                        }}
                    />
                    <h2
                        style={{
                            fontSize: '28px',
                            fontWeight: '700',
                            color: '#333',
                            marginBottom: '10px',
                        }}
                    >
                        {user?.nickname || "No Name Provided"}
                    </h2>
                    <p
                        style={{
                            fontSize: '16px',
                            color: '#777',
                            marginBottom: '20px',
                        }}
                    >
                        {user?.name || "No description available"}
                    </p>
                    <p
                        style={{
                            fontSize: '14px',
                            color: '#888',
                            marginBottom: '10px',
                        }}
                    >
                        <strong>Last updated:</strong>{" "}
                        {new Date(user?.updated_at).toLocaleString()}
                    </p>

                    {/* Properties Section */}
                    <div style={{ width: '100%', marginTop: '30px' }}>
                        <h3
                            style={{
                                fontSize: '24px',
                                fontWeight: '600',
                                marginBottom: '20px',
                                color: '#333',
                            }}
                        >
                            Bất động sản bạn đã niêm yết
                        </h3>
                        {isLoading ? (
                            <p>Loading properties...</p>
                        ) : isError ? (
                            <p>Error loading properties</p>
                        ) : (
                            <div
                                style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    justifyContent: 'space-between',
                                    gap: '20px',
                                }}
                            >
                                {userProperties.length > 0 ? (
                                    userProperties.map((property, i) => (
                                        <div
                                            key={i}
                                            style={{
                                                width: 'calc(33% - 20px)',
                                                marginBottom: '20px',
                                            }}
                                        >
                                            <PropertyCard
                                                card={property}
                                                onDelete={handleDelete}
                                                onEdit={handleEdit}
                                            />
                                        </div>
                                    ))
                                ) : (
                                    <p>Chưa có bất động sản nào được niêm yết.</p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <p>Loading user data...</p>
            )}
            
            {/* Edit Property Modal */}
            <EditPropertyModal
                opened={editModalOpened}
                setOpened={setEditModalOpened}
                property={selectedProperty}
            />
        </div>
    );
};

export default Profile;
